import mongoose from 'mongoose';
import User from '../models/User.js';
import Application, { APPLICATION_STATUSES } from '../models/Application.js';
import Job from '../models/Job.js';
import Interview from '../models/Interview.js';
import ActivityLog from '../models/ActivityLog.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { uploadResumeFile, removeStoredFile } from '../services/uploadService.js';
import { checkJobEligibility } from '../utils/eligibility.js';
import { logActivity } from '../services/activityService.js';

export const getStudentProfile = asyncHandler(async (req, res) => {
  const student = await User.findById(req.user._id);
  res.status(200).json({
    success: true,
    profile: student,
  });
});

export const updateStudentProfile = asyncHandler(async (req, res) => {
  const {
    name,
    phone,
    college,
    degree,
    branch,
    graduationYear,
    cgpa,
    skills,
    linkedin,
    github,
    bio,
  } = req.body;

  const updates = {};
  if (name !== undefined) updates.name = name;
  if (phone !== undefined) updates.phone = phone;
  if (college !== undefined) updates.college = college;
  if (degree !== undefined) updates.degree = degree;
  if (branch !== undefined) updates.branch = branch;
  if (graduationYear !== undefined && graduationYear !== '') {
    updates.graduationYear = Number(graduationYear);
  }
  if (cgpa !== undefined && cgpa !== '') {
    updates.cgpa = Number(cgpa);
  }
  if (skills !== undefined) {
    updates.skills = Array.isArray(skills)
      ? skills.map((s) => s.trim()).filter(Boolean)
      : String(skills)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
  }
  if (linkedin !== undefined) updates.linkedin = linkedin;
  if (github !== undefined) updates.github = github;
  if (bio !== undefined) updates.bio = bio;

  const student = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  await logActivity({
    actorId: req.user._id,
    action: 'PROFILE_UPDATED',
    entityType: 'User',
    entityId: req.user._id,
    description: `${student.name} updated their student profile`,
  });

  res.status(200).json({
    success: true,
    message: 'Student profile updated successfully',
    profile: student,
    user: student,
  });
});

export const uploadStudentResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please select a resume file (PDF, DOC, or DOCX)');
  }

  const student = await User.findById(req.user._id);
  const oldPublicId = student.resume?.publicId;

  const uploaded = await uploadResumeFile(req.file, req.user._id.toString());
  student.resume = uploaded;
  await student.save({ validateBeforeSave: false });

  if (oldPublicId) {
    await removeStoredFile(oldPublicId, 'raw');
  }

  await logActivity({
    actorId: req.user._id,
    action: 'RESUME_UPLOADED',
    entityType: 'User',
    entityId: req.user._id,
    description: `${student.name} uploaded a new resume (${uploaded.originalName})`,
  });

  res.status(200).json({
    success: true,
    message: 'Resume uploaded successfully',
    resume: student.resume,
    user: student,
  });
});

export const getStudentDashboard = asyncHandler(async (req, res) => {
  const studentId = new mongoose.Types.ObjectId(req.user._id);

  const [statusCounts, recentApplications, recentJobsRaw, upcomingInterviews, recentActivity] =
    await Promise.all([
      Application.aggregate([
        { $match: { student: studentId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Application.find({ student: studentId })
        .sort({ appliedAt: -1 })
        .limit(5)
        .populate({
          path: 'job',
          select: 'title location jobType salary deadline company status',
          populate: { path: 'company', select: 'name logo location' },
        }),
      Job.find({ status: 'active', deadline: { $gte: new Date() } })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('company', 'name logo location industry'),
      Interview.find({ student: studentId, status: { $in: ['Scheduled', 'Rescheduled'] } })
        .sort({ date: 1 })
        .limit(4)
        .populate({
          path: 'job',
          select: 'title company',
          populate: { path: 'company', select: 'name' },
        }),
      ActivityLog.find({ actor: studentId }).sort({ createdAt: -1 }).limit(8),
    ]);

  const countMap = {};
  for (const status of APPLICATION_STATUSES) {
    countMap[status] = 0;
  }
  let totalApplications = 0;
  for (const row of statusCounts) {
    countMap[row._id] = row.count;
    totalApplications += row.count;
  }

  const appliedJobIds = new Set(
    (await Application.find({ student: studentId }).select('job')).map((a) =>
      a.job.toString()
    )
  );

  const recentJobs = recentJobsRaw.map((job) => ({
    ...job.toObject(),
    eligibility: checkJobEligibility(req.user, job),
    hasApplied: appliedJobIds.has(job._id.toString()),
  }));

  const statusChart = APPLICATION_STATUSES.map((status) => ({
    status,
    count: countMap[status] || 0,
  }));

  res.status(200).json({
    success: true,
    stats: {
      totalApplications,
      underReview: countMap['Under Review'] || 0,
      shortlisted: countMap['Shortlisted'] || 0,
      interviewScheduled: countMap['Interview Scheduled'] || 0,
      selected: countMap['Selected'] || 0,
      rejected: countMap['Rejected'] || 0,
    },
    statusChart,
    recentApplications,
    recentJobs,
    upcomingInterviews,
    recentActivity,
  });
});
