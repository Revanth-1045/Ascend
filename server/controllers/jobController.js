import Job from '../models/Job.js';
import Company from '../models/Company.js';
import Application from '../models/Application.js';
import Interview from '../models/Interview.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { checkJobEligibility } from '../utils/eligibility.js';
import { logActivity } from '../services/activityService.js';

const parseList = (val) => {
  if (Array.isArray(val)) return val.map((s) => String(s).trim()).filter(Boolean);
  if (typeof val === 'string') {
    return val
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
};

export const getJobs = asyncHandler(async (req, res) => {
  const {
    search,
    location,
    skills,
    minCGPA,
    jobType,
    status = 'active',
    branch,
    graduationYear,
    sort = 'newest',
    page = 1,
    limit = 10,
  } = req.query;

  const filter = {};
  if (status && status !== 'all') {
    filter.status = status;
  }
  if (location) {
    filter.location = { $regex: location, $options: 'i' };
  }
  if (jobType && jobType !== 'all') {
    filter.jobType = jobType;
  }
  if (minCGPA !== undefined && minCGPA !== '') {
    // Filter jobs whose minimum CGPA requirement is <= the selected max threshold
    filter.minimumCGPA = { $lte: Number(minCGPA) };
  }
  if (graduationYear) {
    filter.graduationYear = Number(graduationYear);
  }
  if (branch) {
    filter.$or = [
      { eligibleBranches: { $size: 0 } },
      { eligibleBranches: { $regex: `^${branch}$`, $options: 'i' } },
    ];
  }
  if (skills) {
    const skillList = parseList(skills);
    if (skillList.length > 0) {
      filter.requiredSkills = {
        $in: skillList.map((s) => new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')),
      };
    }
  }

  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const matchingCompanies = await Company.find({ name: regex }).select('_id');
    const companyIds = matchingCompanies.map((c) => c._id);

    const searchOr = [
      { title: regex },
      { description: regex },
      { location: regex },
      { company: { $in: companyIds } },
    ];
    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, { $or: searchOr }];
      delete filter.$or;
    } else {
      filter.$or = searchOr;
    }
  }

  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    deadline: { deadline: 1 },
    cgpa_asc: { minimumCGPA: 1 },
    cgpa_desc: { minimumCGPA: -1 },
  };
  const sortOrder = sortMap[sort] || sortMap.newest;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));
  const skip = (pageNum - 1) * limitNum;

  const [jobs, total] = await Promise.all([
    Job.find(filter)
      .sort(sortOrder)
      .skip(skip)
      .limit(limitNum)
      .populate('company', 'name logo industry location website')
      .populate('recruiter', 'name email'),
    Job.countDocuments(filter),
  ]);

  let appliedJobIds = new Set();
  if (req.user?.role === 'student') {
    const myApps = await Application.find({
      student: req.user._id,
      job: { $in: jobs.map((j) => j._id) },
    }).select('job');
    appliedJobIds = new Set(myApps.map((a) => a.job.toString()));
  }

  const enrichedJobs = jobs.map((job) => {
    const jobObj = job.toObject();
    if (req.user?.role === 'student') {
      jobObj.eligibility = checkJobEligibility(req.user, job);
      jobObj.hasApplied = appliedJobIds.has(job._id.toString());
    }
    return jobObj;
  });

  res.status(200).json({
    success: true,
    jobs: enrichedJobs,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum) || 1,
    },
  });
});

export const getJobById = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id)
    .populate('company', 'name logo description website industry location')
    .populate('recruiter', 'name email');

  if (!job) {
    throw new ApiError(404, 'Job posting not found');
  }

  const jobObj = job.toObject();
  if (req.user?.role === 'student') {
    jobObj.eligibility = checkJobEligibility(req.user, job);
    const existingApp = await Application.findOne({
      student: req.user._id,
      job: job._id,
    });
    jobObj.hasApplied = Boolean(existingApp);
    jobObj.myApplication = existingApp || null;
  }

  res.status(200).json({
    success: true,
    job: jobObj,
  });
});

export const createJob = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ recruiter: req.user._id });
  if (!company) {
    throw new ApiError(400, 'Please complete your company profile before posting a job');
  }

  const {
    title,
    description,
    requiredSkills,
    minimumCGPA,
    eligibleBranches,
    graduationYear,
    location,
    jobType,
    salary,
    deadline,
    openings,
  } = req.body;

  const job = await Job.create({
    title,
    description,
    company: company._id,
    recruiter: req.user._id,
    requiredSkills: parseList(requiredSkills),
    minimumCGPA: minimumCGPA ? Number(minimumCGPA) : 0,
    eligibleBranches: parseList(eligibleBranches),
    graduationYear: Number(graduationYear),
    location,
    jobType: jobType || 'Full-Time',
    salary,
    deadline: new Date(deadline),
    openings: openings ? Number(openings) : 1,
  });

  const populated = await Job.findById(job._id).populate(
    'company',
    'name logo industry location'
  );

  await logActivity({
    actorId: req.user._id,
    action: 'JOB_CREATED',
    entityType: 'Job',
    entityId: job._id,
    description: `${req.user.name} posted job "${job.title}" at ${company.name}`,
  });

  res.status(201).json({
    success: true,
    message: 'Job posted successfully',
    job: populated,
  });
});

export const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Job posting not found');
  }

  if (
    req.user.role !== 'admin' &&
    job.recruiter.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, 'You are not authorized to modify this job posting');
  }

  const updatable = [
    'title',
    'description',
    'location',
    'jobType',
    'salary',
    'status',
  ];
  for (const field of updatable) {
    if (req.body[field] !== undefined) {
      job[field] = req.body[field];
    }
  }
  if (req.body.requiredSkills !== undefined) {
    job.requiredSkills = parseList(req.body.requiredSkills);
  }
  if (req.body.eligibleBranches !== undefined) {
    job.eligibleBranches = parseList(req.body.eligibleBranches);
  }
  if (req.body.minimumCGPA !== undefined) {
    job.minimumCGPA = Number(req.body.minimumCGPA);
  }
  if (req.body.graduationYear !== undefined) {
    job.graduationYear = Number(req.body.graduationYear);
  }
  if (req.body.openings !== undefined) {
    job.openings = Number(req.body.openings);
  }
  if (req.body.deadline !== undefined) {
    job.deadline = new Date(req.body.deadline);
  }

  await job.save();
  const populated = await Job.findById(job._id).populate(
    'company',
    'name logo industry location'
  );

  await logActivity({
    actorId: req.user._id,
    action: 'JOB_UPDATED',
    entityType: 'Job',
    entityId: job._id,
    description: `Job "${job.title}" was updated`,
  });

  res.status(200).json({
    success: true,
    message: 'Job updated successfully',
    job: populated,
  });
});

export const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Job posting not found');
  }

  if (
    req.user.role !== 'admin' &&
    job.recruiter.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, 'You are not authorized to delete this job posting');
  }

  await Promise.all([
    Application.deleteMany({ job: job._id }),
    Interview.deleteMany({ job: job._id }),
    Job.deleteOne({ _id: job._id }),
  ]);

  await logActivity({
    actorId: req.user._id,
    action: 'JOB_DELETED',
    entityType: 'Job',
    entityId: job._id,
    description: `Job "${job.title}" was deleted`,
  });

  res.status(200).json({
    success: true,
    message: 'Job posting deleted successfully',
  });
});
