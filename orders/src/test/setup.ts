import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken'

declare global {
  var signInWithAuth: () => string[];
}

// Function for signing up and storing the JWT using supertest
global.signInWithAuth = () => {
  // Build a JWT payload. { id, email }
  const payload = {
    id: new mongoose.Types.ObjectId().toHexString(),
    email: 'test@test.com'
  };

  // Create the JWT
  const token = jwt.sign(payload, process.env.JWT_KEY!);

  // Buld session object - { jwt: MY_JWT }
  const session = { jwt: token };

  // Turn that session into JSON
  const sessionJSON = JSON.stringify(session);

  // Take JSON and encode it as base64
  const base64String = Buffer.from(sessionJSON).toString('base64');

  // Return a string with data encoded in the form of a cookie
  return [`session=${base64String}`];
};

// Intercept imports of nats-wrapper and use mocks (located in __mocks__)
jest.mock('../nats-wrapper');

// TODO: Remove after resolving POST request error to /api/orders
// jest.setTimeout(20000);

let mongo: MongoMemoryServer;

beforeAll(async () => {
  // Environment variable for testing
  process.env.JWT_KEY = 'testing';

  mongo = await MongoMemoryServer.create();
  const mongoURI = mongo.getUri();

  await mongoose.connect(mongoURI, {});
});

beforeEach(async () => {
  // Clear mockups to prevent data pollution
  jest.clearAllMocks(); 

  // Clear MongoDB instance before each test
  const collections = await mongoose.connection.db.collections();

  for (let collection of collections) {
    await collection.deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.connection.close();

  if (mongo) {
    await mongo.stop();
  }
});