import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../app.js';
import { seedDatabase } from '../utils/seed.js';

let mongoServer;

describe('Seed Script & Demo Account End-to-End Verification', () => {
  before(async () => {
    process.env.NODE_ENV = 'test';
    process.env.JWT_ACCESS_SECRET = 'test_access_secret';
    process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';

    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
    await seedDatabase();
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('logs in seeded student, recruiter, and admin accounts and loads real dashboards', async () => {
    // Student
    const stuLogin = await request(app).post('/api/auth/login').send({
      email: 'student@hiretrack.io',
      password: 'Password@123',
    });
    assert.equal(stuLogin.status, 200);
    const stuDash = await request(app)
      .get('/api/students/dashboard')
      .set('Authorization', `Bearer ${stuLogin.body.accessToken}`);
    assert.equal(stuDash.status, 200);
    assert.equal(stuDash.body.stats.totalApplications, 2);
    assert.ok(stuDash.body.recentJobs.length >= 1);

    // Recruiter
    const recLogin = await request(app).post('/api/auth/login').send({
      email: 'recruiter@apexcloud.io',
      password: 'Password@123',
    });
    assert.equal(recLogin.status, 200);
    const recDash = await request(app)
      .get('/api/recruiters/dashboard')
      .set('Authorization', `Bearer ${recLogin.body.accessToken}`);
    assert.equal(recDash.status, 200);
    assert.ok(recDash.body.stats.totalJobs >= 2);
    assert.ok(recDash.body.stats.totalApplicants >= 3);

    // Admin
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@hiretrack.io',
      password: 'Password@123',
    });
    assert.equal(adminLogin.status, 200);
    const adminDash = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminLogin.body.accessToken}`);
    assert.equal(adminDash.status, 200);
    assert.equal(adminDash.body.stats.totalStudents, 6);
    assert.equal(adminDash.body.stats.pendingRecruiters, 1);
    assert.ok(adminDash.body.stats.placementSuccessRate > 0);
  });

  it('supports password forgot & reset workflow end-to-end', async () => {
    const forgot = await request(app).post('/api/auth/forgot-password').send({
      email: 'student@hiretrack.io',
    });
    assert.equal(forgot.status, 200);
    assert.ok(forgot.body.devResetToken);

    const reset = await request(app)
      .post(`/api/auth/reset-password/${forgot.body.devResetToken}`)
      .send({ password: 'NewPassword@123' });
    assert.equal(reset.status, 200);

    const loginNew = await request(app).post('/api/auth/login').send({
      email: 'student@hiretrack.io',
      password: 'NewPassword@123',
    });
    assert.equal(loginNew.status, 200);
  });
});
