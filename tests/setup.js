const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

let mongoServer;

// Mocking nodemailer
jest.mock('../utils/sendEmail', () => {
  return jest.fn().mockResolvedValue(true);
});

// Mocking cloudinary
jest.mock('../utils/cloudinary', () => ({
  cloudinaryConfig: jest.fn().mockReturnValue({
    uploader: {
      upload: jest.fn().mockResolvedValue({ secure_url: 'http://mock-url.com' }),
    },
  }),
}));

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();

  process.env.DB_URL = mongoUri;
  process.env.JWT_SECRET_KEY = 'test-secret-key';
  process.env.JWT_EXPIRE_TIME = '1h';
  process.env.NODE_ENV = 'test';
  process.env.STRIPE_SECRET = 'sk_test_mock';

  await mongoose.connect(mongoUri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    const collection = collections[key];
    await collection.deleteMany();
  }
});
