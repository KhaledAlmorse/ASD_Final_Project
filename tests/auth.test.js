const request = require('supertest');
const app = require('../index');
const Parent = require('../models/parentModel');
const sendEmail = require('../utils/sendEmail');

describe('Auth Integration Tests', () => {
  test('POST /api/v1/auth/singupForParent should create parent and send email', async () => {
    const parentData = {
      userName: 'Test Parent',
      email: 'testparent@example.com',
      password: 'password123',
      confirmPassword: 'password123',
      phone: '01012345678', // Egypt phone
      age: 30,
      address: 'Cairo, Egypt'
    };

    const response = await request(app)
      .post('/api/v1/auth/singupForParent')
      .send(parentData);

    expect(response.statusCode).toBe(200);
    expect(response.body.token).toBeDefined();
    expect(response.body.parent.userName).toBe(parentData.userName);
    expect(response.body.parent.email).toBe(parentData.email);

    // Verify DB
    const parent = await Parent.findOne({ email: parentData.email });
    expect(parent).toBeDefined();
    expect(parent.userName).toBe(parentData.userName);

    // Verify Email mock
    expect(sendEmail).toHaveBeenCalled();
    const emailArgs = sendEmail.mock.calls[0][0];
    expect(emailArgs.email).toBe(parentData.email);
    expect(emailArgs.subject).toMatch(/Email reset code/);
  });

  test('POST /api/v1/auth/singupForParent should fail with invalid data (validation)', async () => {
    const invalidData = {
      userName: 'TP',
      email: 'not-an-email',
      password: '123'
    };

    const response = await request(app)
      .post('/api/v1/auth/singupForParent')
      .send(invalidData);

    expect(response.statusCode).toBe(400);
    expect(response.body.errors).toBeDefined();
  });

  test('POST /api/v1/auth/login should work for verified parent', async () => {
    // 1. Create and verify a parent
    const password = 'password123';
    const parent = await Parent.create({
      userName: 'Login Test',
      email: 'logintest@example.com',
      password,
      phone: '01098765432',
      age: 25,
      address: 'Alexandria',
      emailResetVerfied: true // Bypass email verification for this test
    });

    // 2. Try to login
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'logintest@example.com',
        password
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.token).toBeDefined();
    expect(response.body.data.email).toBe('logintest@example.com');
  });

  test('GET /api/v1/parents/getMe should return parent data when authenticated', async () => {
    // 1. Create verified parent
    const parent = await Parent.create({
      userName: 'Me Test',
      email: 'metest@example.com',
      password: 'password123',
      phone: '01011223344',
      age: 40,
      address: 'Giza',
      emailResetVerfied: true
    });

    // 2. Login to get token
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'metest@example.com', password: 'password123' });

    const token = loginRes.body.token;

    // 3. Access getMe
    const response = await request(app)
      .get('/api/v1/parents/getMe')
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.data.userName).toBe('Me Test');
  });
});
