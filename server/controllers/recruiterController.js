import mongoose from 'mongoose';
import Job from '../models/Job.js';
import Company from '../models/Company.js';
import Application, { APPLICATION_STATUSES } from '../models/Application.js';
import Interview from '../models/Interview.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { uploadLogoFile, removeStoredFile } from '../services/uploadService.js';
import { logActivity } from '../services/activityService.js';

export const getRecruiterDashboard = asyncHandler(async (req, res) => {
  const recruiterId = new mongoose.Types.ObjectId(req.user._id);

  const recruiterJobs = await Job.find({ recruiter: recruiterId }).select('_id title status');
  const jobIds = recruiterJobs.map((j) => j._id);

  const [statusAgg, jobApplicantAgg, recentApplications, upcomingInterviews] = await Promise.all([
    Application.aggregate([
      { $match: { job: { $in: jobIds } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Application.aggregate([
      { $match: { job: { $in: jobIds } } },
      { $group: { _id: '$job', count: { $sum: 1 } } },
    ]),
    Application.find({ job: { $in: jobIds } })
      .sort({ appliedAt: -1 })
      .limit(6)
      .populate('student', 'name email branch cgpa graduationYear skills resume')
      .populate('job', 'title location jobType'),
    Interview.find({ scheduledBy: recruiterId, status: { $in: ['Scheduled', 'Rescheduled'] } })
      .sort({ date: 1 })
      .limit(5)
      .populate('student', 'name email')
      .populate('job', 'title'),
  ]);

  const statusMap = {};
  for (const s of APPLICATION_STATUSES) statusMap[s] = 0;
  let totalApplicants = 0;
  for (const row of statusAgg) {
    statusMap[row._id] = row.count;
    totalApplicants += row.count;
  }

  const jobCountMap = new Map(jobApplicantAgg.map((r) => [r._id.toString(), r.count]));
  const jobApplicantChart = recruiterJobs.slice(0, 6).map((j) => ({
    jobTitle: j.title.length > 22 ? `${j.title.slice(0, 20)}...` : j.title,
    applicants: jobCountMap.get(j._id.toString()) || 0,
  }));

  const statusChart = APPLICATION_STATUSES.map((status) => ({
    status,
    count: statusMap[status] || 0,
  }));

  res.status(200).json({
    success: true,
    stats: {
      totalJobs: recruiterJobs.length,
      activeJobs: recruiterJobs.filter((j) => j.status === 'active').length,
      totalApplicants,
      shortlisted: statusMap['Shortlisted'] || 0,
      interviewScheduled: statusMap['Interview Scheduled'] || 0,
      selected: statusMap['Selected'] || 0,
    },
    statusChart,
    jobApplicantChart,
    recentApplications,
    upcomingInterviews,
  });
});

export const getRecruiterJobs = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const filter = { recruiter: req.user._id };
  if (status && status !== 'all') {
    filter.status = status;
  }
  if (search) {
    filter.title = { $regex: search, $options: 'i' };
  }

  const jobs = await Job.find(filter)
    .sort({ createdAt: -1 })
    .populate('company', 'name logo location');

  const counts = await Application.aggregate([
    { $match: { job: { $in: jobs.map((j) => j._id) } } },
    { $group: { _id: '$job', total: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [c._id.toString(), c.total]));

  const enriched = jobs.map((j) => ({
    ...j.toObject(),
    applicantCount: countMap.get(j._id.toString()) || 0,
  }));

  res.status(200).json({
    success: true,
    jobs: enriched,
  });
});

export const getRecruiterApplicants = asyncHandler(async (req, res) => {
  const { jobId, status, minCGPA, skills, search } = req.query;

  const jobFilter = { recruiter: req.user._id };
  if (jobId && jobId !== 'all') {
    jobFilter._id = jobId;
  }
  const jobs = await Job.find(jobFilter).select('_id title');
  const jobIds = jobs.map((j) => j._id);

  const appFilter = { job: { $in: jobIds } };
  if (status && status !== 'all') {
    appFilter.status = status;
  }

  let applications = await Application.find(appFilter)
    .sort({ appliedAt: -1 })
    .populate(
      'student',
      'name email phone college degree branch graduationYear cgpa skills linkedin github resume'
    )
    .populate({
      path: 'job',
      select: 'title location jobType salary minimumCGPA',
      populate: { path: 'company', select: 'name' },
    });

  if (minCGPA !== undefined && minCGPA !== '') {
    const min = Number(minCGPA);
    applications = applications.filter((a) => (a.student?.cgpa || 0) >= min);
  }

  if (skills) {
    const terms = String(skills)
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (terms.length > 0) {
      applications = applications.filter((a) => {
        const stuSkills = (a.student?.skills || []).map((s) => s.toLowerCase());
        return terms.every((t) => stuSkills.some((s) => s.includes(t)));
      });
    }
  }

  if (search) {
    const q = search.toLowerCase();
    applications = applications.filter(
      (a) =>
        a.student?.name?.toLowerCase().includes(q) ||
        a.student?.email?.toLowerCase().includes(q) ||
        a.student?.branch?.toLowerCase().includes(q) ||
        a.job?.title?.toLowerCase().includes(q)
    );
  }

  res.status(200).json({
    success: true,
    applicants: applications,
  });
});

export const getApplicantDetail = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.applicationId)
    .populate(
      'student',
      'name email phone college degree branch graduationYear cgpa skills linkedin github bio resume'
    )
    .populate({
      path: 'job',
      select: 'title location jobType salary minimumCGPA requiredSkills recruiter company',
      populate: { path: 'company', select: 'name logo' },
    });

  if (!application) {
    throw new ApiError(404, 'Application record not found');
  }

  if (
    req.user.role !== 'admin' &&
    application.job.recruiter.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, 'You are not authorized to view this applicant');
  }

  const interviews = await Interview.find({ application: application._id }).sort({ date: -1 });

  res.status(200).json({
    success: true,
    application,
    interviews,
  });
});

export const getCompanyProfile = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ recruiter: req.user._id });
  res.status(200).json({
    success: true,
    company,
  });
});

export const updateCompanyProfile = asyncHandler(async (req, res) => {
  const { name, description, website, industry, location } = req.body;
  let company = await Company.findOne({ recruiter: req.user._id });

  if (!company) {
    company = await Company.create({
      name: name || `${req.user.name}'s Company`,
      description: description || '',
      website: website || '',
      industry: industry || '',
      location: location || '',
      recruiter: req.user._id,
    });
  } else {
    if (name !== undefined) company.name = name;
    if (description !== undefined) company.description = description;
    if (website !== undefined) company.website = website;
    if (industry !== undefined) company.industry = industry;
    if (location !== undefined) company.location = location;
    await company.save();
  }

  await logActivity({
    actorId: req.user._id,
    action: 'COMPANY_UPDATED',
    entityType: 'Company',
    entityId: company._id,
    description: `${req.user.name} updated company profile for ${company.name}`,
  });

  res.status(200).json({
    success: true,
    message: 'Company profile updated successfully',
    company,
  });
});

export const uploadCompanyLogo = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please select a company logo image');
  }
  const company = await Company.findOne({ recruiter: req.user._id });
  if (!company) {
    throw new ApiError(404, 'Company profile not found');
  }

  const oldPublicId = company.logo?.publicId;
  const uploaded = await uploadLogoFile(req.file, req.user._id.toString());
  company.logo = uploaded;
  await company.save();

  if (oldPublicId) {
    await removeStoredFile(oldPublicId, 'image');
  }

  res.status(200).json({
    success: true,
    message: 'Company logo updated successfully',
    company,
  });
});
