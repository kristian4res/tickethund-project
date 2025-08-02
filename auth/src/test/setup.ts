import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { app } from '../app';

declare global {
  var signUpWithAuth: () => Promise<string[]>;
}

let mongo: MongoMemoryServer;

// Function for signing up and storing the JWT using supertest
global.signUpWithAuth = async () => {
  const email = 'example@gmail.com';
  const password = 'password';

  const response = await request(app)
    .post('/api/users/signUp')
    .send({
      email,
      password
    })
    .expect(201);
  
  const authCookie = response.get('Set-Cookie');

  return authCookie;
};

beforeAll(async () => {
  // Environment variable for testing
  process.env.JWT_KEY = 'testing';

  mongo = await MongoMemoryServer.create();
  const mongoURI = mongo.getUri();

  await mongoose.connect(mongoURI, {});
});

beforeEach(async () => {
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
})