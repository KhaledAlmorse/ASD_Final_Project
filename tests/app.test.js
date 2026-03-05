const request = require('supertest');
const app = require('../index');

describe('App Root', () => {
  test('GET / should return 200 and greeting', async () => {
    const response = await request(app).get('/');
    expect(response.statusCode).toBe(200);
    expect(response.text).toBe('<h1>صلي علي النبي </h1>');
  });

  test('GET /unknown-route should return 400', async () => {
    const response = await request(app).get('/unknown-route');
    expect(response.statusCode).toBe(400);
    expect(response.body.message).toMatch(/can't find this route/);
  });
});
