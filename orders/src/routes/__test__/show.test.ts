import request from 'supertest';
import { app } from '../../app';
import { Ticket } from '../../models/ticket';
import mongoose from 'mongoose';

const buildTicket = async () => {
  const ticket = Ticket.build({
    id: new mongoose.Types.ObjectId().toHexString(),
    title: 'concerto',
    price: 200,
  });

  await ticket.save();

  return ticket;
};

it('returns a 401 status if user is not authenticated', async () => {
  await request(app)
    .post('/api/orders')
    .send({})
    .expect(401);
});

it('returns a 200 status and the specified order', async () => {
  const ticketOne = await buildTicket();
  const userCookie = global.signInWithAuth();

  const { body: order } = await request(app)
    .post('/api/orders')
    .set('Cookie', userCookie)
    .send({
      ticketId: ticketOne.id
    })
    .expect(201);
    
  const response = await request(app)
    .get(`/api/orders/${order.id}`)
    .set('Cookie', userCookie);

  expect(response.status).toEqual(200);
  expect(response.body).not.toEqual({});
});

it('returns a 401 status when a user tries to access another user\'s\ order', async () => {
  const ticketOne = await buildTicket();
  const userCookie = global.signInWithAuth();

  const { body: order } = await request(app)
    .post('/api/orders')
    .set('Cookie', global.signInWithAuth())
    .send({
      ticketId: ticketOne.id
    })
    .expect(201);
    
  const response = await request(app)
    .get(`/api/orders/${order.id}`)
    .set('Cookie', userCookie);

  expect(response.status).toEqual(401);
});