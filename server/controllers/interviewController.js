import Interview from '../models/Interview.js';
import Application from '../models/Application.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createNotification } from '../services/notificationService.js';
import { logActivity } from '../services/activityService.js';

export const scheduleInterview = asyncHandler(async (req, res) => {
  const { applicationId, date, durationMinutes, mode, meetingLink, location, notes } =
    req.body;

  const application = await Application.findById(applicationId)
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
    throw new ApiError(403, 'Not authorized to schedule an interview for this application');
  }

  const interview = await Interview.create({
    application: application._id,
    job: application.job._id,
    student: application.student._id,
    scheduledBy: req.user._id,
    date: new Date(date),
    durationMinutes: durationMinutes ? Number(durationMinutes) : 45,
    mode: mode || 'Online',
    meetingLink: meetingLink || '',
    location: location || '',
    notes: notes || '',
    status: 'Scheduled',
  });

  if (!['Selected', 'Rejected'].includes(application.status)) {
    application.status = 'Interview Scheduled';
    application.statusHistory.push({
      status: 'Interview Scheduled',
      note: `Interview scheduled for ${new Date(date).toLocaleString()}`,
      updatedBy: req.user._id,
      updatedAt: new Date(),
    });
    await application.save();
  }

  await createNotification({
    recipientId: application.student._id,
    recipientEmail: application.student.email,
    title: `Interview Scheduled: ${application.job.title}`,
    message: `Your interview for ${application.job.title} at ${
      application.job.company?.name || 'Company'
    } is scheduled for ${new Date(date).toLocaleString()} (${mode || 'Online'}).`,
    type: 'interview',
    link: '/student/applications',
    sendEmailAlert: true,
  });

  await logActivity({
    actorId: req.user._id,
    action: 'INTERVIEW_SCHEDULED',
    entityType: 'Interview',
    entityId: interview._id,
    description: `${req.user.name} scheduled an interview with ${application.student.name} for "${application.job.title}"`,
  });

  const populated = await Interview.findById(interview._id)
    .populate('student', 'name email branch cgpa')
    .populate({
      path: 'job',
      select: 'title company',
      populate: { path: 'company', select: 'name' },
    });

  res.status(201).json({
    success: true,
    message: 'Interview scheduled successfully',
    interview: populated,
  });
});

export const getInterviews = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role === 'student') {
    filter.student = req.user._id;
  } else if (req.user.role === 'recruiter') {
    filter.scheduledBy = req.user._id;
  }

  if (req.query.status && req.query.status !== 'all') {
    filter.status = req.query.status;
  }

  const interviews = await Interview.find(filter)
    .sort({ date: 1 })
    .populate('student', 'name email branch cgpa phone')
    .populate({
      path: 'job',
      select: 'title location jobType company',
      populate: { path: 'company', select: 'name logo' },
    })
    .populate('application', 'status');

  res.status(200).json({
    success: true,
    interviews,
  });
});

export const updateInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findById(req.params.id)
    .populate('student', 'name email')
    .populate('job', 'title');

  if (!interview) {
    throw new ApiError(404, 'Interview not found');
  }

  if (
    req.user.role !== 'admin' &&
    interview.scheduledBy.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, 'Not authorized to update this interview');
  }

  const updatable = ['durationMinutes', 'mode', 'meetingLink', 'location', 'notes', 'status'];
  for (const field of updatable) {
    if (req.body[field] !== undefined) {
      interview[field] = req.body[field];
    }
  }
  if (req.body.date !== undefined) {
    interview.date = new Date(req.body.date);
  }

  await interview.save();

  await createNotification({
    recipientId: interview.student._id,
    recipientEmail: interview.student.email,
    title: `Interview Updated: ${interview.job?.title || 'Job'}`,
    message: `Your interview status is now "${interview.status}" (${new Date(
      interview.date
    ).toLocaleString()}).`,
    type: 'interview',
    link: '/student/applications',
    sendEmailAlert: true,
  });

  res.status(200).json({
    success: true,
    message: 'Interview updated successfully',
    interview,
  });
});
