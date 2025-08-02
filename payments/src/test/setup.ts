import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { app } from '../app';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

// Use local env key to run Stripe charge tests
process.env.STRIPE_KEY = process.env.STRIPE_KEY_TEST;

declare global {
  var signInWithAuth: (id?: string) => string[];
}

let mongo: MongoMemoryServer;

// Function for signing up and storing the JWT using supertest
global.signInWithAuth = (id?: string) => {
  // Build a JWT payload. { id, email }
  const payload = {
    id: id || new mongoose.Types.ObjectId().toHexString(),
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
  if (mongo) {
    await mongo.stop();
  }

  await mongoose.connection.close();
});