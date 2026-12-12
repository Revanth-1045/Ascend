import User from '../models/User.js';
import Company from '../models/Company.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import ActivityLog from '../models/ActivityLog.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createNotification } from '../services/notificationService.js';
import { logActivity } from '../services/activityService.js';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const getAdminDashboard = asyncHandler(async (_req, res) => {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [
    totalStudents,
    totalRecruiters,
    pendingRecruiters,
    totalJobs,
    activeJobs,
    totalApplications,
    selectedStudentIds,
    monthlyAgg,
    branchStudentsAgg,
    branchSelectedAgg,
    recentActivity,
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'recruiter' }),
    User.countDocuments({ role: 'recruiter', accountStatus: 'pending' }),
    Job.countDocuments(),
    Job.countDocuments({ status: 'active' }),
    Application.countDocuments(),
    Application.distinct('student', { status: 'Selected' }),
    Application.aggregate([
      { $match: { appliedAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$appliedAt' }, month: { $month: '$appliedAt' } },
          applications: { $sum: 1 },
          selected: {
            $sum: { $cond: [{ $eq: ['$status', 'Selected'] }, 1, 0] },
          },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    User.aggregate([
      { $match: { role: 'student' } },
      {
        $group: {
          _id: { $ifNull: ['$branch', 'Unspecified'] },
          totalStudents: { $sum: 1 },
        },
      },
    ]),
    Application.aggregate([
      { $match: { status: 'Selected' } },
      {
        $group: {
          _id: '$student',
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'student',
        },
      },
      { $unwind: '$student' },
      {
        $group: {
          _id: { $ifNull: ['$student.branch', 'Unspecified'] },
          placedStudents: { $sum: 1 },
        },
      },
    ]),
    ActivityLog.find()
      .sort({ createdAt: -1 })
      .limit(12)
      .populate('actor', 'name role email'),
  ]);

  const totalSelectedStudents = selectedStudentIds.length;
  const placementSuccessRate =
    totalStudents > 0
      ? Number(((totalSelectedStudents / totalStudents) * 100).toFixed(1))
      : 0;

  // Build continuous 6-month series
  const monthlyMap = new Map(
    monthlyAgg.map((m) => [`${m._id.year}-${m._id.month}`, m])
  );
  const monthlyStats = [];
  const cursor = new Date(sixMonthsAgo);
  for (let i = 0; i < 6; i++) {
    const year = cursor.getFullYear();
    const monthNum = cursor.getMonth() + 1;
    const match = monthlyMap.get(`${year}-${monthNum}`);
    monthlyStats.push({
      month: `${MONTH_NAMES[monthNum - 1]} ${String(year).slice(2)}`,
      applications: match?.applications || 0,
      selected: match?.selected || 0,
    });
    cursor.setMonth(cursor.getMonth() + 1);
  }

  const placedMap = new Map(
    branchSelectedAgg.map((b) => [b._id || 'Unspecified', b.placedStudents])
  );
  const branchStats = branchStudentsAgg
    .filter((b) => b._id && b._id.trim() !== '')
    .map((b) => {
      const placed = placedMap.get(b._id) || 0;
      return {
        branch: b._id,
        totalStudents: b.totalStudents,
        placedStudents: placed,
        placementRate:
          b.totalStudents > 0
            ? Number(((placed / b.totalStudents) * 100).toFixed(1))
            : 0,
      };
    })
    .sort((a, b) => b.totalStudents - a.totalStudents);

  res.status(200).json({
    success: true,
    stats: {
      totalStudents,
      totalRecruiters,
      pendingRecruiters,
      totalJobs,
      activeJobs,
      totalApplications,
      totalSelectedStudents,
      placementSuccessRate,
    },
    monthlyStats,
    branchStats,
    recentActivity,
  });
});

export const getAdminUsers = asyncHandler(async (req, res) => {
  const { role, accountStatus, search, page = 1, limit = 15 } = req.query;

  const filter = {};
  if (role && role !== 'all') filter.role = role;
  if (accountStatus && accountStatus !== 'all') filter.accountStatus = accountStatus;
  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { branch: regex }, { college: regex }];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 15));
  const skip = (pageNum - 1) * limitNum;

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    User.countDocuments(filter),
  ]);

  const recruiterIds = users.filter((u) => u.role === 'recruiter').map((u) => u._id);
  const companies = recruiterIds.length
    ? await Company.find({ recruiter: { $in: recruiterIds } })
    : [];
  const companyMap = new Map(companies.map((c) => [c.recruiter.toString(), c]));

  const enrichedUsers = users.map((u) => {
    const obj = u.toObject();
    if (u.role === 'recruiter') {
      obj.company = companyMap.get(u._id.toString()) || null;
    }
    return obj;
  });

  res.status(200).json({
    success: true,
    users: enrichedUsers,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum) || 1,
    },
  });
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { accountStatus } = req.body;

  const allowedStatuses = ['active', 'pending', 'rejected', 'blocked'];
  if (!allowedStatuses.includes(accountStatus)) {
    throw new ApiError(400, `Invalid status. Allowed: ${allowedStatuses.join(', ')}`);
  }

  if (id === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot change your own administrator status');
  }

  const user = await User.findById(id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  user.accountStatus = accountStatus;
  if (accountStatus === 'blocked' || accountStatus === 'rejected') {
    user.refreshToken = undefined;
  }
  await user.save({ validateBeforeSave: false });

  await createNotification({
    recipientId: user._id,
    recipientEmail: user.email,
    title: 'Account Status Updated',
    message:
      accountStatus === 'active'
        ? 'Your HireTrack account has been approved and is now active.'
        : `Your HireTrack account status has been updated to "${accountStatus}".`,
    type: 'account',
    link: '/login',
    sendEmailAlert: user.role === 'recruiter',
  });

  await logActivity({
    actorId: req.user._id,
    action: 'USER_STATUS_UPDATED',
    entityType: 'User',
    entityId: user._id,
    description: `Admin updated ${user.name} (${user.role}) account status to ${accountStatus}`,
  });

  res.status(200).json({
    success: true,
    message: `User account status updated to ${accountStatus}`,
    user,
  });
});

export const getAdminJobs = asyncHandler(async (req, res) => {
  const { status, search, page = 1, limit = 15 } = req.query;
  const filter = {};
  if (status && status !== 'all') filter.status = status;
  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { location: regex }];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 15));
  const skip = (pageNum - 1) * limitNum;

  const [jobs, total] = await Promise.all([
    Job.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate('company', 'name logo location')
      .populate('recruiter', 'name email'),
    Job.countDocuments(filter),
  ]);

  const counts = await Application.aggregate([
    { $match: { job: { $in: jobs.map((j) => j._id) } } },
    { $group: { _id: '$job', total: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [c._id.toString(), c.total]));

  res.status(200).json({
    success: true,
    jobs: jobs.map((j) => ({
      ...j.toObject(),
      applicantCount: countMap.get(j._id.toString()) || 0,
    })),
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum) || 1,
    },
  });
});

export const getAdminApplications = asyncHandler(async (req, res) => {
  const { status, search, page = 1, limit = 15 } = req.query;
  const filter = {};
  if (status && status !== 'all') filter.status = status;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 15));
  const skip = (pageNum - 1) * limitNum;

  let applications = await Application.find(filter)
    .sort({ appliedAt: -1 })
    .populate('student', 'name email branch cgpa graduationYear')
    .populate({
      path: 'job',
      select: 'title location jobType company',
      populate: { path: 'company', select: 'name' },
    });

  if (search) {
    const q = search.toLowerCase();
    applications = applications.filter(
      (a) =>
        a.student?.name?.toLowerCase().includes(q) ||
        a.student?.email?.toLowerCase().includes(q) ||
        a.job?.title?.toLowerCase().includes(q) ||
        a.job?.company?.name?.toLowerCase().includes(q)
    );
  }

  const total = applications.length;
  const paginated = applications.slice(skip, skip + limitNum);

  res.status(200).json({
    success: true,
    applications: paginated,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum) || 1,
    },
  });
});
