import request from 'supertest';
import { app } from '../../app';

it('respond with details about the current user', async () =>{
  const authCookie = await global.signUpWithAuth();

  const response = await request(app)
    .get('/api/users/currentUser')
    .set('Cookie', authCookie)
    .send()
    .expect(200);
  
  expect(response.body.currentUser.email).toEqual('example@gmail.com');
});

it('responds with null if not authenticated', async () => {
  const response = await request(app)
    .get('/api/users/currentUser')
    .send()
    .expect(200)

  expect(response.body.currentUser).toBeNull();
});