import 'dotenv/config';
import fs from 'fs/promises';
import path from 'path';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';
import Company from '../models/Company.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import Interview from '../models/Interview.js';
import Notification from '../models/Notification.js';
import ActivityLog from '../models/ActivityLog.js';

const ensureSampleResume = async () => {
  const dir = path.resolve(process.cwd(), 'uploads', 'resumes');
  await fs.mkdir(dir, { recursive: true });
  const filePath = path.join(dir, 'sample-resume.pdf');
  const minimalPdf = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length 55 >> stream
BT /F1 18 Tf 72 720 Td (HireTrack Sample Student Resume) Tj ET
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000241 00000 n 
0000000346 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
414
%%EOF`;
  await fs.writeFile(filePath, minimalPdf);
  return '/uploads/resumes/sample-resume.pdf';
};

export const seedDatabase = async () => {
  const sampleResumeUrl = await ensureSampleResume();

  await Promise.all([
    ActivityLog.deleteMany({}),
    Notification.deleteMany({}),
    Interview.deleteMany({}),
    Application.deleteMany({}),
    Job.deleteMany({}),
    Company.deleteMany({}),
    User.deleteMany({}),
  ]);

  const admin = await User.create({
    name: 'Dr. Kavita Sharma',
    email: 'admin@hiretrack.io',
    password: 'Password@123',
    role: 'admin',
    phone: '+91-9810011223',
    bio: 'Placement Cell Director',
    accountStatus: 'active',
  });

  const recruiter1 = await User.create({
    name: 'Arjun Mehta',
    email: 'recruiter@apexcloud.io',
    password: 'Password@123',
    role: 'recruiter',
    phone: '+91-9820033445',
    accountStatus: 'active',
  });

  const recruiter2 = await User.create({
    name: 'Neha Verma',
    email: 'talent@finpulse.io',
    password: 'Password@123',
    role: 'recruiter',
    phone: '+91-9830044556',
    accountStatus: 'active',
  });

  const recruiter3 = await User.create({
    name: 'Vikramaditya Rao',
    email: 'careers@novagrid.io',
    password: 'Password@123',
    role: 'recruiter',
    phone: '+91-9850066778',
    accountStatus: 'active',
  });

  const recruiter4 = await User.create({
    name: 'Sneha Nair',
    email: 'hiring@veridian.io',
    password: 'Password@123',
    role: 'recruiter',
    phone: '+91-9860077889',
    accountStatus: 'active',
  });

  const recruiterPending = await User.create({
    name: 'Rohan Kulkarni',
    email: 'hr@quantumedge.ai',
    password: 'Password@123',
    role: 'recruiter',
    phone: '+91-9840055667',
    accountStatus: 'pending',
  });

  const company1 = await Company.create({
    name: 'Apex Cloud Systems',
    description:
      'Enterprise cloud infrastructure and developer tooling company building distributed systems at scale.',
    website: 'https://apexcloud.example.com',
    industry: 'Cloud Infrastructure & SaaS',
    location: 'Bengaluru, India',
    recruiter: recruiter1._id,
  });

  const company2 = await Company.create({
    name: 'FinPulse Labs',
    description:
      'Modern fintech platform delivering real-time payment APIs and automated treasury analytics.',
    website: 'https://finpulse.example.com',
    industry: 'Financial Technology',
    location: 'Hyderabad, India',
    recruiter: recruiter2._id,
  });

  const company3 = await Company.create({
    name: 'NovaGrid Robotics',
    description:
      'Autonomous warehouse robotics, embedded fleet telemetry, and real-time control dashboards.',
    website: 'https://novagrid.example.com',
    industry: 'Robotics & Automation',
    location: 'Pune, India',
    recruiter: recruiter3._id,
  });

  const company4 = await Company.create({
    name: 'Veridian Commerce',
    description:
      'High-scale omnichannel retail technology powering inventory, checkout, and analytics for global brands.',
    website: 'https://veridian.example.com',
    industry: 'E-Commerce & Retail Tech',
    location: 'Mumbai, India',
    recruiter: recruiter4._id,
  });

  await Company.create({
    name: 'Quantum Edge AI',
    description: 'Applied machine learning and edge inference solutions for industrial IoT.',
    website: 'https://quantumedge.example.com',
    industry: 'Artificial Intelligence',
    location: 'Pune, India',
    recruiter: recruiterPending._id,
  });

  const students = await User.create([
    {
      name: 'Aarav Patel',
      email: 'student@hiretrack.io',
      password: 'Password@123',
      role: 'student',
      phone: '+91-9900112233',
      college: 'National Institute of Technology',
      degree: 'B.Tech',
      branch: 'CSE',
      graduationYear: 2026,
      cgpa: 8.9,
      skills: ['React', 'Node.js', 'MongoDB', 'JavaScript', 'SQL', 'Docker'],
      linkedin: 'https://linkedin.com/in/aarav-patel',
      github: 'https://github.com/aarav-patel',
      bio: 'Final-year CSE undergraduate focused on full-stack web engineering and distributed systems.',
      resume: {
        url: sampleResumeUrl,
        publicId: 'local:resumes/sample-resume.pdf',
        originalName: 'Aarav_Patel_Resume.pdf',
        uploadedAt: new Date(),
      },
      accountStatus: 'active',
    },
    {
      name: 'Priya Nair',
      email: 'priya.nair@college.edu',
      password: 'Password@123',
      role: 'student',
      phone: '+91-9900223344',
      college: 'National Institute of Technology',
      degree: 'B.Tech',
      branch: 'IT',
      graduationYear: 2026,
      cgpa: 9.2,
      skills: ['Java', 'Spring Boot', 'React', 'PostgreSQL', 'AWS', 'JavaScript'],
      linkedin: 'https://linkedin.com/in/priya-nair',
      github: 'https://github.com/priya-nair',
      resume: {
        url: sampleResumeUrl,
        publicId: 'local:resumes/sample-resume.pdf',
        originalName: 'Priya_Nair_Resume.pdf',
        uploadedAt: new Date(),
      },
      accountStatus: 'active',
    },
    {
      name: 'Siddharth Rao',
      email: 'siddharth.rao@college.edu',
      password: 'Password@123',
      role: 'student',
      phone: '+91-9900334455',
      college: 'National Institute of Technology',
      degree: 'B.Tech',
      branch: 'ECE',
      graduationYear: 2026,
      cgpa: 8.1,
      skills: ['Python', 'C++', 'SQL', 'Linux', 'JavaScript', 'React'],
      resume: {
        url: sampleResumeUrl,
        publicId: 'local:resumes/sample-resume.pdf',
        originalName: 'Siddharth_Rao_Resume.pdf',
        uploadedAt: new Date(),
      },
      accountStatus: 'active',
    },
    {
      name: 'Ananya Iyer',
      email: 'ananya.iyer@college.edu',
      password: 'Password@123',
      role: 'student',
      phone: '+91-9900445566',
      college: 'National Institute of Technology',
      degree: 'B.Tech',
      branch: 'CSE',
      graduationYear: 2026,
      cgpa: 8.5,
      skills: ['Python', 'Data Structures', 'Node.js', 'MongoDB', 'React', 'Express'],
      resume: {
        url: sampleResumeUrl,
        publicId: 'local:resumes/sample-resume.pdf',
        originalName: 'Ananya_Iyer_Resume.pdf',
        uploadedAt: new Date(),
      },
      accountStatus: 'active',
    },
    {
      name: 'Vikram Singh',
      email: 'vikram.singh@college.edu',
      password: 'Password@123',
      role: 'student',
      phone: '+91-9900556677',
      college: 'National Institute of Technology',
      degree: 'B.Tech',
      branch: 'Mechanical',
      graduationYear: 2026,
      cgpa: 7.4,
      skills: ['Python', 'SQL', 'AutoCAD', 'Data Analysis'],
      resume: {
        url: sampleResumeUrl,
        publicId: 'local:resumes/sample-resume.pdf',
        originalName: 'Vikram_Singh_Resume.pdf',
        uploadedAt: new Date(),
      },
      accountStatus: 'active',
    },
    {
      name: 'Meera Krishnan',
      email: 'meera.k@college.edu',
      password: 'Password@123',
      role: 'student',
      phone: '+91-9900667788',
      college: 'National Institute of Technology',
      degree: 'B.Tech',
      branch: 'CSE',
      graduationYear: 2027,
      cgpa: 8.7,
      skills: ['React', 'JavaScript', 'Node.js', 'Tailwind CSS', 'MongoDB'],
      resume: {
        url: sampleResumeUrl,
        publicId: 'local:resumes/sample-resume.pdf',
        originalName: 'Meera_Krishnan_Resume.pdf',
        uploadedAt: new Date(),
      },
      accountStatus: 'active',
    },
  ]);

  const futureDate = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  const pastMonths = (monthsAgo) => {
    const d = new Date();
    d.setMonth(d.getMonth() - monthsAgo);
    return d;
  };

  const jobs = await Job.create([
    {
      title: 'Software Development Engineer - I',
      description:
        'Join our core platform engineering team to design scalable APIs, microservices, and resilient frontend dashboards. You will work directly with senior architects on high-throughput cloud workloads.',
      company: company1._id,
      recruiter: recruiter1._id,
      requiredSkills: ['JavaScript', 'React', 'Node.js', 'MongoDB'],
      minimumCGPA: 7.5,
      eligibleBranches: ['CSE', 'IT', 'ECE'],
      graduationYear: 2026,
      location: 'Bengaluru',
      jobType: 'Full-Time',
      salary: '14 LPA',
      deadline: futureDate(30),
      openings: 5,
      status: 'active',
    },
    {
      title: 'Backend Platform Engineer',
      description:
        'Build fault-tolerant payment orchestration services, webhook pipelines, and ledger reconciliation systems with strict latency SLAs.',
      company: company2._id,
      recruiter: recruiter2._id,
      requiredSkills: ['Node.js', 'SQL', 'JavaScript'],
      minimumCGPA: 8.0,
      eligibleBranches: ['CSE', 'IT'],
      graduationYear: 2026,
      location: 'Hyderabad',
      jobType: 'Full-Time',
      salary: '16 LPA',
      deadline: futureDate(25),
      openings: 3,
      status: 'active',
    },
    {
      title: 'Frontend Engineering Intern',
      description:
        'Work on our merchant analytics portal using React, Tailwind CSS, and modern state management patterns with mentorship from staff engineers.',
      company: company2._id,
      recruiter: recruiter2._id,
      requiredSkills: ['React', 'JavaScript'],
      minimumCGPA: 7.0,
      eligibleBranches: ['CSE', 'IT', 'ECE'],
      graduationYear: 2027,
      location: 'Remote',
      jobType: 'Internship',
      salary: '₹45,000 / month',
      deadline: futureDate(20),
      openings: 4,
      status: 'active',
    },
    {
      title: 'Cloud Operations Associate',
      description:
        'Monitor Kubernetes clusters, automate CI/CD pipelines, and improve observability across multi-region deployments.',
      company: company1._id,
      recruiter: recruiter1._id,
      requiredSkills: ['Linux', 'Python'],
      minimumCGPA: 7.0,
      eligibleBranches: [],
      graduationYear: 2026,
      location: 'Pune',
      jobType: 'Full-Time',
      salary: '10.5 LPA',
      deadline: futureDate(35),
      openings: 4,
      status: 'active',
    },
    {
      title: 'Data & Risk Analyst',
      description:
        'Analyze transaction telemetry, build SQL reporting models, and collaborate with product teams on fraud detection.',
      company: company2._id,
      recruiter: recruiter2._id,
      requiredSkills: ['Python', 'SQL'],
      minimumCGPA: 6.5,
      eligibleBranches: [],
      graduationYear: 2026,
      location: 'Hyderabad',
      jobType: 'Full-Time',
      salary: '9 LPA',
      deadline: futureDate(18),
      openings: 2,
      status: 'active',
    },
    {
      title: 'Full Stack MERN Developer',
      description:
        'Build internal operations portals, role-based dashboards, and customer-facing storefronts using React, Node.js, Express, and MongoDB.',
      company: company4._id,
      recruiter: recruiter4._id,
      requiredSkills: ['React', 'Node.js', 'MongoDB', 'JavaScript'],
      minimumCGPA: 7.5,
      eligibleBranches: ['CSE', 'IT'],
      graduationYear: 2026,
      location: 'Mumbai',
      jobType: 'Full-Time',
      salary: '13.5 LPA',
      deadline: futureDate(28),
      openings: 4,
      status: 'active',
    },
    {
      title: 'DevOps & Container Engineer',
      description:
        'Design containerized CI/CD workflows with Docker, manage zero-downtime releases, and optimize SQL & NoSQL database backups.',
      company: company1._id,
      recruiter: recruiter1._id,
      requiredSkills: ['Docker', 'SQL', 'Node.js'],
      minimumCGPA: 7.2,
      eligibleBranches: ['CSE', 'IT', 'ECE'],
      graduationYear: 2026,
      location: 'Bengaluru',
      jobType: 'Full-Time',
      salary: '12.5 LPA',
      deadline: futureDate(22),
      openings: 3,
      status: 'active',
    },
    {
      title: 'Frontend React Engineer',
      description:
        'Craft responsive, accessible SaaS interfaces, interactive data visualizations, and design-system components in React and JavaScript.',
      company: company3._id,
      recruiter: recruiter3._id,
      requiredSkills: ['React', 'JavaScript'],
      minimumCGPA: 7.0,
      eligibleBranches: ['CSE', 'IT', 'ECE'],
      graduationYear: 2026,
      location: 'Pune',
      jobType: 'Full-Time',
      salary: '11.5 LPA',
      deadline: futureDate(24),
      openings: 5,
      status: 'active',
    },
    {
      title: 'Database & API Reliability Engineer',
      description:
        'Optimize MongoDB aggregation pipelines and SQL queries, implement API rate limiting, and monitor service health.',
      company: company2._id,
      recruiter: recruiter2._id,
      requiredSkills: ['MongoDB', 'SQL', 'Node.js'],
      minimumCGPA: 7.8,
      eligibleBranches: ['CSE', 'IT'],
      graduationYear: 2026,
      location: 'Remote',
      jobType: 'Full-Time',
      salary: '15 LPA',
      deadline: futureDate(27),
      openings: 2,
      status: 'active',
    },
    {
      title: 'Product Engineering Intern (MERN)',
      description:
        'Collaborate with product managers and senior engineers over a 6-month internship to ship new merchant checkout features.',
      company: company4._id,
      recruiter: recruiter4._id,
      requiredSkills: ['React', 'JavaScript', 'Node.js'],
      minimumCGPA: 7.0,
      eligibleBranches: [],
      graduationYear: 2026,
      location: 'Mumbai',
      jobType: 'Internship',
      salary: '₹50,000 / month',
      deadline: futureDate(16),
      openings: 6,
      status: 'active',
    },
    {
      title: 'Embedded Systems Engineer',
      description:
        'Develop real-time firmware in C++ and telemetry drivers for autonomous warehouse navigation robots.',
      company: company3._id,
      recruiter: recruiter3._id,
      requiredSkills: ['C++', 'Linux'],
      minimumCGPA: 7.5,
      eligibleBranches: ['ECE', 'CSE'],
      graduationYear: 2026,
      location: 'Pune',
      jobType: 'Full-Time',
      salary: '13 LPA',
      deadline: futureDate(29),
      openings: 3,
      status: 'active',
    },
    {
      title: 'Java Cloud Microservices Developer',
      description:
        'Architect Spring Boot microservices deployed on AWS EKS handling high-volume order fulfillment.',
      company: company4._id,
      recruiter: recruiter4._id,
      requiredSkills: ['Java', 'Spring Boot', 'AWS'],
      minimumCGPA: 8.0,
      eligibleBranches: ['CSE', 'IT'],
      graduationYear: 2026,
      location: 'Chennai',
      jobType: 'Full-Time',
      salary: '15.5 LPA',
      deadline: futureDate(32),
      openings: 4,
      status: 'active',
    },
    {
      title: 'QA Automation Engineer',
      description:
        'Build end-to-end API and UI regression suites using JavaScript, Playwright, and CI pipelines.',
      company: company1._id,
      recruiter: recruiter1._id,
      requiredSkills: ['JavaScript', 'SQL'],
      minimumCGPA: 6.5,
      eligibleBranches: [],
      graduationYear: 2026,
      location: 'Remote',
      jobType: 'Contract',
      salary: '8.5 LPA',
      deadline: futureDate(21),
      openings: 3,
      status: 'active',
    },
    {
      title: 'Mechanical CAD & Simulation Engineer',
      description:
        'Design robotic chassis assemblies, run thermal and structural simulations, and partner with manufacturing.',
      company: company3._id,
      recruiter: recruiter3._id,
      requiredSkills: ['AutoCAD', 'Python'],
      minimumCGPA: 7.0,
      eligibleBranches: ['Mechanical'],
      graduationYear: 2026,
      location: 'Pune',
      jobType: 'Full-Time',
      salary: '9.5 LPA',
      deadline: futureDate(26),
      openings: 2,
      status: 'active',
    },
  ]);

  const applications = await Application.create([
    {
      student: students[0]._id, // Aarav
      job: jobs[0]._id,
      resume: { url: sampleResumeUrl, originalName: 'Aarav_Patel_Resume.pdf' },
      status: 'Interview Scheduled',
      appliedAt: pastMonths(0),
      statusHistory: [
        { status: 'Applied', note: 'Application submitted', updatedBy: students[0]._id, updatedAt: pastMonths(0) },
        { status: 'Shortlisted', note: 'Strong MERN portfolio', updatedBy: recruiter1._id, updatedAt: new Date() },
        { status: 'Interview Scheduled', note: 'Technical round 1 scheduled', updatedBy: recruiter1._id, updatedAt: new Date() },
      ],
    },
    {
      student: students[0]._id,
      job: jobs[1]._id,
      resume: { url: sampleResumeUrl, originalName: 'Aarav_Patel_Resume.pdf' },
      status: 'Under Review',
      appliedAt: pastMonths(1),
      statusHistory: [
        { status: 'Applied', note: 'Application submitted', updatedBy: students[0]._id, updatedAt: pastMonths(1) },
        { status: 'Under Review', note: 'Screening in progress', updatedBy: recruiter2._id, updatedAt: new Date() },
      ],
    },
    {
      student: students[1]._id, // Priya (IT)
      job: jobs[0]._id,
      resume: { url: sampleResumeUrl, originalName: 'Priya_Nair_Resume.pdf' },
      status: 'Selected',
      appliedAt: pastMonths(2),
      statusHistory: [
        { status: 'Applied', note: 'Application submitted', updatedBy: students[1]._id, updatedAt: pastMonths(2) },
        { status: 'Selected', note: 'Offer extended after final round', updatedBy: recruiter1._id, updatedAt: new Date() },
      ],
    },
    {
      student: students[3]._id, // Ananya (CSE)
      job: jobs[0]._id,
      resume: { url: sampleResumeUrl, originalName: 'Ananya_Iyer_Resume.pdf' },
      status: 'Selected',
      appliedAt: pastMonths(1),
      statusHistory: [
        { status: 'Applied', note: 'Application submitted', updatedBy: students[3]._id, updatedAt: pastMonths(1) },
        { status: 'Selected', note: 'Selected for SDE-I cohort', updatedBy: recruiter1._id, updatedAt: new Date() },
      ],
    },
    {
      student: students[2]._id, // Siddharth (ECE)
      job: jobs[3]._id,
      resume: { url: sampleResumeUrl, originalName: 'Siddharth_Rao_Resume.pdf' },
      status: 'Shortlisted',
      appliedAt: pastMonths(2),
      statusHistory: [
        { status: 'Applied', note: 'Application submitted', updatedBy: students[2]._id, updatedAt: pastMonths(2) },
        { status: 'Shortlisted', note: 'Shortlisted for technical evaluation', updatedBy: recruiter1._id, updatedAt: new Date() },
      ],
    },
    {
      student: students[4]._id, // Vikram (Mech)
      job: jobs[4]._id,
      resume: { url: sampleResumeUrl, originalName: 'Vikram_Singh_Resume.pdf' },
      status: 'Applied',
      appliedAt: pastMonths(3),
      statusHistory: [
        { status: 'Applied', note: 'Application submitted', updatedBy: students[4]._id, updatedAt: pastMonths(3) },
      ],
    },
    {
      student: students[5]._id, // Meera (2027)
      job: jobs[2]._id,
      resume: { url: sampleResumeUrl, originalName: 'Meera_Krishnan_Resume.pdf' },
      status: 'Shortlisted',
      appliedAt: pastMonths(0),
      statusHistory: [
        { status: 'Applied', note: 'Application submitted', updatedBy: students[5]._id, updatedAt: pastMonths(0) },
        { status: 'Shortlisted', note: 'Great frontend projects', updatedBy: recruiter2._id, updatedAt: new Date() },
      ],
    },
  ]);

  await Interview.create({
    application: applications[0]._id,
    job: jobs[0]._id,
    student: students[0]._id,
    scheduledBy: recruiter1._id,
    date: futureDate(3),
    durationMinutes: 60,
    mode: 'Online',
    meetingLink: 'https://meet.google.com/hiretrack-sde-round1',
    notes: 'DSA problem solving + MERN architecture discussion',
    status: 'Scheduled',
  });

  await Notification.create([
    {
      recipient: students[0]._id,
      title: 'Interview Scheduled: Software Development Engineer - I',
      message: 'Your technical interview with Apex Cloud Systems is scheduled.',
      type: 'interview',
      link: '/student/applications',
      read: false,
    },
    {
      recipient: students[0]._id,
      title: 'Application Update: Backend Platform Engineer',
      message: 'Your application at FinPulse Labs is now Under Review.',
      type: 'status_update',
      link: '/student/applications',
      read: false,
    },
    {
      recipient: recruiter1._id,
      title: 'New Application Received',
      message: 'Aarav Patel applied for Software Development Engineer - I.',
      type: 'application',
      link: '/recruiter/applicants',
      read: false,
    },
  ]);

  await ActivityLog.create([
    {
      actor: admin._id,
      action: 'PLATFORM_SEEDED',
      entityType: 'User',
      description: 'Placement cell initialized academic placement cycle',
    },
    {
      actor: recruiter1._id,
      action: 'JOB_CREATED',
      entityType: 'Job',
      entityId: jobs[0]._id,
      description: 'Arjun Mehta posted "Software Development Engineer - I" at Apex Cloud Systems',
    },
    {
      actor: recruiter1._id,
      action: 'APPLICATION_STATUS_UPDATED',
      entityType: 'Application',
      entityId: applications[2]._id,
      description: 'Priya Nair selected for Software Development Engineer - I',
    },
    {
      actor: recruiter1._id,
      action: 'INTERVIEW_SCHEDULED',
      entityType: 'Interview',
      description: 'Technical interview scheduled for Aarav Patel (Apex Cloud Systems)',
    },
    {
      actor: recruiterPending._id,
      action: 'RECRUITER_REGISTERED',
      entityType: 'User',
      entityId: recruiterPending._id,
      description: 'Rohan Kulkarni (Quantum Edge AI) registered and awaits admin approval',
    },
  ]);

  console.log('Seed completed successfully:');
  console.log('  Admin:     admin@hiretrack.io / Password@123');
  console.log('  Student:   student@hiretrack.io / Password@123');
  console.log('  Recruiter: recruiter@apexcloud.io / Password@123');
  console.log('  Pending:   hr@quantumedge.ai / Password@123');
};

// Run standalone when invoked directly (`node utils/seed.js`)
const isDirectRun =
  process.argv[1] && process.argv[1].endsWith('seed.js');

if (isDirectRun) {
  connectDB()
    .then(seedDatabase)
    .then(() => disconnectDB())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
