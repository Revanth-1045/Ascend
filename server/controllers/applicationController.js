import Application, { APPLICATION_STATUSES } from '../models/Application.js';
import Job from '../models/Job.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { checkJobEligibility } from '../utils/eligibility.js';
import { createNotification } from '../services/notificationService.js';
import { logActivity } from '../services/activityService.js';

export const applyForJob = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const { coverLetter } = req.body;

  const job = await Job.findById(jobId).populate('company', 'name');
  if (!job) {
    throw new ApiError(404, 'Job posting not found');
  }

  if (job.status !== 'active') {
    throw new ApiError(400, 'This job posting is closed and no longer accepting applications');
  }

  if (new Date(job.deadline) < new Date()) {
    throw new ApiError(400, 'The application deadline for this job has passed');
  }

  const existing = await Application.findOne({
    student: req.user._id,
    job: job._id,
  });
  if (existing) {
    throw new ApiError(409, 'You have already applied for this job');
  }

  // Verify eligibility strictly on the backend
  const eligibility = checkJobEligibility(req.user, job);
  if (!eligibility.isEligible) {
    throw new ApiError(
      400,
      `You are not eligible for this role: ${eligibility.reasons.join('; ')}`,
      eligibility.reasons.map((r) => ({ message: r }))
    );
  }

  if (!req.user.resume?.url) {
    throw new ApiError(
      400,
      'Please upload your resume in your profile before applying for jobs'
    );
  }

  const application = await Application.create({
    student: req.user._id,
    job: job._id,
    resume: {
      url: req.user.resume.url,
      originalName: req.user.resume.originalName || 'resume.pdf',
    },
    coverLetter: coverLetter || '',
    status: 'Applied',
    statusHistory: [
      {
        status: 'Applied',
        note: 'Application submitted',
        updatedBy: req.user._id,
        updatedAt: new Date(),
      },
    ],
  });

  const recruiter = await User.findById(job.recruiter).select('email name');
  if (recruiter) {
    await createNotification({
      recipientId: recruiter._id,
      recipientEmail: recruiter.email,
      title: `New Application: ${job.title}`,
      message: `${req.user.name} (${req.user.branch || 'Student'}, CGPA ${
        req.user.cgpa || 0
      }) applied for ${job.title}.`,
      type: 'application',
      link: `/recruiter/applicants`,
      sendEmailAlert: false,
    });
  }

  await logActivity({
    actorId: req.user._id,
    action: 'APPLICATION_SUBMITTED',
    entityType: 'Application',
    entityId: application._id,
    description: `${req.user.name} applied to "${job.title}" at ${job.company?.name || 'Company'}`,
  });

  res.status(201).json({
    success: true,
    message: 'Application submitted successfully',
    application,
  });
});

export const getMyApplications = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const filter = { student: req.user._id };
  if (status && status !== 'all' && APPLICATION_STATUSES.includes(status)) {
    filter.status = status;
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));
  const skip = (pageNum - 1) * limitNum;

  const [applications, total] = await Promise.all([
    Application.find(filter)
      .sort({ appliedAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate({
        path: 'job',
        select: 'title location jobType salary deadline status company',
        populate: { path: 'company', select: 'name logo location' },
      }),
    Application.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    applications,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum) || 1,
    },
  });
});

export const getApplicationsForJob = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const { status, minCGPA, skills, search } = req.query;

  const job = await Job.findById(jobId);
  if (!job) {
    throw new ApiError(404, 'Job posting not found');
  }

  if (
    req.user.role !== 'admin' &&
    job.recruiter.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, 'You are not authorized to view applicants for this job');
  }

  const filter = { job: job._id };
  if (status && status !== 'all') {
    filter.status = status;
  }

  let applications = await Application.find(filter)
    .sort({ appliedAt: -1 })
    .populate(
      'student',
      'name email phone college degree branch graduationYear cgpa skills linkedin github resume'
    )
    .populate({
      path: 'job',
      select: 'title location jobType salary company',
      populate: { path: 'company', select: 'name' },
    });

  if (minCGPA !== undefined && minCGPA !== '') {
    const min = Number(minCGPA);
    applications = applications.filter((a) => (a.student?.cgpa || 0) >= min);
  }
  if (skills) {
    const skillTerms = String(skills)
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (skillTerms.length > 0) {
      applications = applications.filter((a) => {
        const stuSkills = (a.student?.skills || []).map((s) => s.toLowerCase());
        return skillTerms.every((term) => stuSkills.some((s) => s.includes(term)));
      });
    }
  }
  if (search) {
    const q = search.toLowerCase();
    applications = applications.filter(
      (a) =>
        a.student?.name?.toLowerCase().includes(q) ||
        a.student?.email?.toLowerCase().includes(q) ||
        a.student?.branch?.toLowerCase().includes(q)
    );
  }

  res.status(200).json({
    success: true,
    job,
    applications,
  });
});

export const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, note } = req.body;

  const application = await Application.findById(id)
    .populate('student', 'name email')
    .populate({
      path: 'job',
      select: 'title recruiter company',
      populate: { path: 'company', select: 'name' },
    });

  if (!application) {
    throw new ApiError(404, 'Application not found');
  }

  if (
    req.user.role !== 'admin' &&
    application.job.recruiter.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, 'You are not authorized to update this application');
  }

  application.status = status;
  application.statusHistory.push({
    status,
    note: note || `Status updated to ${status}`,
    updatedBy: req.user._id,
    updatedAt: new Date(),
  });
  await application.save();

  await createNotification({
    recipientId: application.student._id,
    recipientEmail: application.student.email,
    title: `Application Update: ${application.job.title}`,
    message: `Your application for ${application.job.title} at ${
      application.job.company?.name || 'Company'
    } is now "${status}".${note ? ` Note: ${note}` : ''}`,
    type: 'status_update',
    link: `/student/applications`,
    sendEmailAlert: true,
  });

  await logActivity({
    actorId: req.user._id,
    action: 'APPLICATION_STATUS_UPDATED',
    entityType: 'Application',
    entityId: application._id,
    description: `${req.user.name} updated ${application.student.name}'s application for "${application.job.title}" to ${status}`,
  });

  res.status(200).json({
    success: true,
    message: `Application status updated to ${status}`,
    application,
  });
});
