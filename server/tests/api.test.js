import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../app.js';
import User from '../models/User.js';

let mongoServer;

describe('HireTrack API Integration Tests', () => {
  let adminToken;
  let studentToken;
  let student2Token;
  let recruiter1Token;
  let recruiter2Token;
  let pendingRecruiterId;
  let jobId;
  let applicationId;
  let interviewId;

  before(async () => {
    process.env.NODE_ENV = 'test';
    process.env.JWT_ACCESS_SECRET = 'test_access_secret';
    process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';

    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());

    await User.create({
      name: 'Test Admin',
      email: 'admin@test.io',
      password: 'Password@123',
      role: 'admin',
      accountStatus: 'active',
    });
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('GET /api/health returns 200 OK', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  it('registers and logs in a student with JWT and HTTP-only cookies', async () => {
    const missingFields = await request(app).post('/api/auth/register').send({
      name: 'Incomplete',
      email: 'inc@student.edu',
      password: 'Password@123',
      role: 'student',
    });
    assert.equal(missingFields.status, 400);

    const reg = await request(app).post('/api/auth/register').send({
      name: 'Alice Student',
      email: 'alice@student.edu',
      password: 'Password@123',
      role: 'student',
      phone: '+91-9876543210',
      college: 'NIT Test',
      degree: 'B.Tech',
      branch: 'CSE',
      graduationYear: 2026,
      cgpa: 8.8,
      skills: ['React', 'Node.js', 'MongoDB'],
    });
    assert.equal(reg.status, 201);
    assert.equal(reg.body.user.role, 'student');
    assert.ok(reg.body.accessToken);
    assert.ok(reg.headers['set-cookie']);

    studentToken = reg.body.accessToken;

    // Register a second student who will be ineligible
    const reg2 = await request(app).post('/api/auth/register').send({
      name: 'Bob Student',
      email: 'bob@student.edu',
      password: 'Password@123',
      role: 'student',
      phone: '+91-9876543211',
      college: 'NIT Test',
      degree: 'B.Tech',
      branch: 'Mechanical',
      graduationYear: 2027,
      cgpa: 6.2,
      skills: ['AutoCAD'],
    });
    assert.equal(reg2.status, 201);
    student2Token = reg2.body.accessToken;

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(me.status, 200);
    assert.equal(me.body.user.email, 'alice@student.edu');
  });

  it('registers recruiter as pending and blocks login until admin approves', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Recruiter One',
      email: 'r1@company.com',
      password: 'Password@123',
      role: 'recruiter',
      phone: '+91-9876543212',
      companyName: 'CloudNine Tech',
      industry: 'SaaS',
      companyLocation: 'Bengaluru',
    });
    assert.equal(reg.status, 201);
    assert.equal(reg.body.pendingApproval, true);
    pendingRecruiterId = reg.body.user._id;

    // Pending login should fail with 403
    const pendingLogin = await request(app).post('/api/auth/login').send({
      email: 'r1@company.com',
      password: 'Password@123',
    });
    assert.equal(pendingLogin.status, 403);

    // Admin login
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@test.io',
      password: 'Password@123',
    });
    assert.equal(adminLogin.status, 200);
    adminToken = adminLogin.body.accessToken;

    // Student cannot access admin endpoint
    const forbidden = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(forbidden.status, 403);

    // Admin approves recruiter
    const approve = await request(app)
      .patch(`/api/admin/users/${pendingRecruiterId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ accountStatus: 'active' });
    assert.equal(approve.status, 200);

    // Now recruiter can log in
    const r1Login = await request(app).post('/api/auth/login').send({
      email: 'r1@company.com',
      password: 'Password@123',
    });
    assert.equal(r1Login.status, 200);
    recruiter1Token = r1Login.body.accessToken;

    // Register & approve second recruiter to test isolation
    const reg2 = await request(app).post('/api/auth/register').send({
      name: 'Recruiter Two',
      email: 'r2@other.com',
      password: 'Password@123',
      role: 'recruiter',
      phone: '+91-9876543213',
      companyName: 'OtherCorp',
      industry: 'Fintech',
      companyLocation: 'Mumbai',
    });
    await request(app)
      .patch(`/api/admin/users/${reg2.body.user._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ accountStatus: 'active' });
    const r2Login = await request(app).post('/api/auth/login').send({
      email: 'r2@other.com',
      password: 'Password@123',
    });
    recruiter2Token = r2Login.body.accessToken;
  });

  it('rejects invalid resume file types and uploads valid PDF resume', async () => {
    const badUpload = await request(app)
      .post('/api/students/resume')
      .set('Authorization', `Bearer ${studentToken}`)
      .attach('resume', Buffer.from('not a pdf'), {
        filename: 'script.exe',
        contentType: 'application/x-msdownload',
      });
    assert.equal(badUpload.status, 400);

    const pdfBuffer = Buffer.from('%PDF-1.4\n%test resume');
    const goodUpload = await request(app)
      .post('/api/students/resume')
      .set('Authorization', `Bearer ${studentToken}`)
      .attach('resume', pdfBuffer, {
        filename: 'alice_resume.pdf',
        contentType: 'application/pdf',
      });
    assert.equal(goodUpload.status, 200);
    assert.ok(goodUpload.body.resume.url);

    // Upload resume for student2 as well so only eligibility blocks them
    await request(app)
      .post('/api/students/resume')
      .set('Authorization', `Bearer ${student2Token}`)
      .attach('resume', pdfBuffer, {
        filename: 'bob_resume.pdf',
        contentType: 'application/pdf',
      });
  });

  it('recruiter creates job, enforces ownership, and checks student eligibility', async () => {
    // Student cannot create job
    const studentJob = await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ title: 'Hack' });
    assert.equal(studentJob.status, 403);

    const createRes = await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${recruiter1Token}`)
      .send({
        title: 'Full Stack Developer',
        description: 'Build MERN applications.',
        requiredSkills: ['React', 'Node.js'],
        minimumCGPA: 7.5,
        eligibleBranches: ['CSE', 'IT'],
        graduationYear: 2026,
        location: 'Bengaluru',
        jobType: 'Full-Time',
        salary: '12 LPA',
        deadline: new Date(Date.now() + 7 * 86400000).toISOString(),
        openings: 3,
      });
    assert.equal(createRes.status, 201);
    jobId = createRes.body.job._id;

    // Recruiter 2 cannot edit Recruiter 1's job
    const unauthorizedEdit = await request(app)
      .put(`/api/jobs/${jobId}`)
      .set('Authorization', `Bearer ${recruiter2Token}`)
      .send({ title: 'Hijacked Title' });
    assert.equal(unauthorizedEdit.status, 403);

    // Eligible student sees isEligible: true
    const detailEligible = await request(app)
      .get(`/api/jobs/${jobId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(detailEligible.status, 200);
    assert.equal(detailEligible.body.job.eligibility.isEligible, true);

    // Ineligible student sees isEligible: false with reasons
    const detailIneligible = await request(app)
      .get(`/api/jobs/${jobId}`)
      .set('Authorization', `Bearer ${student2Token}`);
    assert.equal(detailIneligible.status, 200);
    assert.equal(detailIneligible.body.job.eligibility.isEligible, false);
    assert.ok(detailIneligible.body.job.eligibility.reasons.length >= 3);
  });

  it('validates eligibility on backend, prevents duplicates, updates status, and schedules interviews', async () => {
    // Ineligible student blocked on backend
    const ineligibleApply = await request(app)
      .post(`/api/applications/${jobId}`)
      .set('Authorization', `Bearer ${student2Token}`)
      .send({});
    assert.equal(ineligibleApply.status, 400);

    // Eligible student applies successfully
    const applyRes = await request(app)
      .post(`/api/applications/${jobId}`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ coverLetter: 'Excited to contribute!' });
    assert.equal(applyRes.status, 201);
    applicationId = applyRes.body.application._id;

    // Duplicate application prevented
    const dupRes = await request(app)
      .post(`/api/applications/${jobId}`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({});
    assert.equal(dupRes.status, 409);

    // Student cannot update application status
    const studentPatch = await request(app)
      .patch(`/api/applications/${applicationId}/status`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ status: 'Selected' });
    assert.equal(studentPatch.status, 403);

    // Recruiter 2 cannot view Recruiter 1's job applicants
    const otherRecruiterView = await request(app)
      .get(`/api/applications/job/${jobId}`)
      .set('Authorization', `Bearer ${recruiter2Token}`);
    assert.equal(otherRecruiterView.status, 403);

    // Recruiter 1 shortlists candidate
    const shortlistRes = await request(app)
      .patch(`/api/applications/${applicationId}/status`)
      .set('Authorization', `Bearer ${recruiter1Token}`)
      .send({ status: 'Shortlisted', note: 'Strong profile' });
    assert.equal(shortlistRes.status, 200);
    assert.equal(shortlistRes.body.application.status, 'Shortlisted');

    // Recruiter 1 schedules interview
    const interviewRes = await request(app)
      .post('/api/interviews')
      .set('Authorization', `Bearer ${recruiter1Token}`)
      .send({
        applicationId,
        date: new Date(Date.now() + 2 * 86400000).toISOString(),
        mode: 'Online',
        meetingLink: 'https://meet.example.com/abc',
      });
    assert.equal(interviewRes.status, 201);
    interviewId = interviewRes.body.interview._id;

    // Student receives notifications
    const notifRes = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(notifRes.status, 200);
    assert.ok(notifRes.body.notifications.length >= 2);
  });

  it('returns aggregated analytics for student, recruiter, and admin dashboards', async () => {
    const stuDash = await request(app)
      .get('/api/students/dashboard')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(stuDash.status, 200);
    assert.equal(stuDash.body.stats.totalApplications, 1);

    const recDash = await request(app)
      .get('/api/recruiters/dashboard')
      .set('Authorization', `Bearer ${recruiter1Token}`);
    assert.equal(recDash.status, 200);
    assert.equal(recDash.body.stats.totalJobs, 1);
    assert.equal(recDash.body.stats.totalApplicants, 1);

    const adminDash = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminDash.status, 200);
    assert.equal(adminDash.body.stats.totalStudents, 2);
    assert.equal(adminDash.body.stats.totalApplications, 1);
    assert.ok(Array.isArray(adminDash.body.monthlyStats));
    assert.ok(Array.isArray(adminDash.body.branchStats));
  });
});
