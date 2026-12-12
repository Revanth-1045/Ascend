import crypto from 'crypto';
import User from '../models/User.js';
import Company from '../models/Company.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  getCookieOptions,
} from '../utils/jwt.js';
import { sendEmail } from '../services/emailService.js';
import { logActivity } from '../services/activityService.js';

const sanitizeUser = (user) => {
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.password;
  delete obj.refreshToken;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpire;
  return obj;
};

const issueAuthSession = async (user, res) => {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  user.refreshToken = crypto.createHash('sha256').update(refreshToken).digest('hex');
  await user.save({ validateBeforeSave: false });

  res.cookie('accessToken', accessToken, getCookieOptions(15 * 60 * 1000));
  res.cookie('refreshToken', refreshToken, getCookieOptions(7 * 24 * 60 * 60 * 1000));

  return { accessToken, refreshToken };
};

export const register = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    password,
    role = 'student',
    phone,
    college,
    degree,
    branch,
    graduationYear,
    cgpa,
    skills,
    companyName,
    industry,
    companyLocation,
    website,
    description,
  } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const normalizedRole = role === 'recruiter' ? 'recruiter' : 'student';
  const accountStatus = normalizedRole === 'recruiter' ? 'pending' : 'active';

  const parsedSkills = Array.isArray(skills)
    ? skills
    : typeof skills === 'string'
    ? skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const user = await User.create({
    name,
    email,
    password,
    role: normalizedRole,
    phone: phone || '',
    college: college || '',
    degree: degree || '',
    branch: branch || '',
    graduationYear: graduationYear ? Number(graduationYear) : undefined,
    cgpa: cgpa ? Number(cgpa) : 0,
    skills: parsedSkills,
    accountStatus,
  });

  if (normalizedRole === 'recruiter') {
    await Company.create({
      name: companyName,
      industry: industry || '',
      location: companyLocation || '',
      website: website || '',
      description: description || '',
      recruiter: user._id,
    });

    await logActivity({
      actorId: user._id,
      action: 'RECRUITER_REGISTERED',
      entityType: 'User',
      entityId: user._id,
      description: `Recruiter ${user.name} (${companyName}) registered and is pending approval`,
    });

    return res.status(201).json({
      success: true,
      pendingApproval: true,
      message:
        'Recruiter registration submitted. An administrator must approve your account before you can sign in.',
      user: sanitizeUser(user),
    });
  }

  await logActivity({
    actorId: user._id,
    action: 'STUDENT_REGISTERED',
    entityType: 'User',
    entityId: user._id,
    description: `Student ${user.name} registered`,
  });

  const { accessToken } = await issueAuthSession(user, res);

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    accessToken,
    user: sanitizeUser(user),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password +refreshToken');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (user.accountStatus === 'pending') {
    throw new ApiError(
      403,
      'Your recruiter account is still pending administrator approval'
    );
  }
  if (user.accountStatus === 'rejected') {
    throw new ApiError(403, 'Your recruiter registration was rejected by an administrator');
  }
  if (user.accountStatus === 'blocked') {
    throw new ApiError(403, 'Your account has been deactivated. Contact support.');
  }

  const { accessToken } = await issueAuthSession(user, res);

  let company = null;
  if (user.role === 'recruiter') {
    company = await Company.findOne({ recruiter: user._id });
  }

  res.status(200).json({
    success: true,
    message: 'Signed in successfully',
    accessToken,
    user: sanitizeUser(user),
    ...(company && { company }),
  });
});

export const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  if (refreshToken) {
    try {
      const decoded = verifyRefreshToken(refreshToken);
      await User.findByIdAndUpdate(decoded.id, { $unset: { refreshToken: 1 } });
    } catch {
      // Ignore invalid token on logout
    }
  }

  const clearOpts = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  };

  res.clearCookie('accessToken', clearOpts);
  res.clearCookie('refreshToken', clearOpts);

  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
});

export const refreshAccessToken = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  if (!token) {
    throw new ApiError(401, 'Refresh token missing');
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findById(decoded.id).select('+refreshToken');

  if (!user || user.refreshToken !== hashedToken) {
    throw new ApiError(401, 'Refresh token is no longer valid');
  }

  if (user.accountStatus !== 'active') {
    throw new ApiError(403, 'Account is not active');
  }

  const { accessToken } = await issueAuthSession(user, res);

  res.status(200).json({
    success: true,
    accessToken,
    user: sanitizeUser(user),
  });
});

export const getMe = asyncHandler(async (req, res) => {
  let company = null;
  if (req.user.role === 'recruiter') {
    company = await Company.findOne({ recruiter: req.user._id });
  }

  res.status(200).json({
    success: true,
    user: sanitizeUser(req.user),
    ...(company && { company }),
  });
});

export const updateBasicProfile = asyncHandler(async (req, res) => {
  const allowedFields = ['name', 'phone', 'bio'];
  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    user: sanitizeUser(user),
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!user || !(await user.comparePassword(currentPassword))) {
    throw new ApiError(400, 'Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();

  const { accessToken } = await issueAuthSession(user, res);

  res.status(200).json({
    success: true,
    message: 'Password updated successfully',
    accessToken,
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    // Do not leak user existence
    return res.status(200).json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent.',
    });
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  user.resetPasswordExpire = new Date(Date.now() + 30 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const resetUrl = `${clientUrl}/reset-password/${rawToken}`;

  const emailResult = await sendEmail({
    to: user.email,
    subject: 'HireTrack Password Reset Request',
    text: `Reset your HireTrack password using this link (valid for 30 minutes): ${resetUrl}`,
    html: `<p>You requested a password reset for your HireTrack account.</p><p><a href="${resetUrl}">Reset Password</a> (valid for 30 minutes)</p>`,
  });

  res.status(200).json({
    success: true,
    message: 'If an account with that email exists, a password reset link has been sent.',
    ...(emailResult.simulated && process.env.NODE_ENV !== 'production' && { devResetToken: rawToken }),
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const hashedToken = crypto
    .createHash('sha256')
    .update(req.params.token)
    .digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() },
  }).select('+password +resetPasswordToken +resetPasswordExpire');

  if (!user) {
    throw new ApiError(400, 'Password reset token is invalid or has expired');
  }

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  user.refreshToken = undefined;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password has been reset successfully. You can now sign in.',
  });
});
