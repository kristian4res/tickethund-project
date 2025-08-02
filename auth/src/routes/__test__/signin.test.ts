import request from 'supertest';
import { app } from '../../app';

it('fails when an non-existent email is provided', async () => {
  await request(app)
    .post('/api/users/signIn')
    .send({
      email: "example@gmail.com",
      password: "amazingpassword123"
    })
    .expect(400);
});

it('fails when an incorrect password is provided', async () => {
  await request(app)
    .post('/api/users/signUp')
    .send({
      email: "example@gmail.com",
      password: "amazingpassword123"
    })
    .expect(201);

  await request(app)
    .post('/api/users/signIn')
    .send({
      email: 'example@gmail.com',
      password: 'thisisincorrect'
    })
    .expect(400);
});

it('responsed with a cookie when given valid credentials', async () => {
  await request(app)
    .post('/api/users/signUp')
    .send({
      email: "example@gmail.com",
      password: "amazingpassword123"
    })
    .expect(201);

  const response = await request(app)
    .post('/api/users/signIn')
    .send({
      email: 'example@gmail.com',
      password: 'amazingpassword123'
    })
    .expect(200);

  expect(response.get('Set-Cookie')).toBeDefined();
});