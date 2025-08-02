import request from 'supertest';
import { app } from '../../app';

it("clears the cookie after signing out", async () => {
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
      password: 'amazingpassword123'
    })
    .expect(200);

  const response = await request(app)
    .post('/api/users/signOut')
    .send()
    .expect(200);
  
  expect(response.get('Set-Cookie')[0]).toEqual(
    'session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; httponly'
  );
});