import mongoose from 'mongoose';
import request from 'supertest';
import { app } from '../../app';
import { Order, OrderStatus } from '../../models/order';
import { Ticket } from '../../models/ticket';
import { natsWrapper } from '../../nats-wrapper';

it('has a route handler listening to /api/orders for post requsts', async () => {
  const response = await request(app)
    .post('/api/orders')
    .send({});

  expect(response.status).not.toEqual(404);
});

it('returns a 401 status if user is not authenticated', async () => {
  await request(app)
    .post('/api/orders')
    .send({})
    .expect(401);
});

it('returns a status other than 401 if the user is signed in', async () => {
  const response = await request(app)
    .post('/api/orders')
    .set('Cookie', global.signInWithAuth())
    .send();

  expect(response.status).not.toEqual(401);
});

it('returns an error if a ticket ID cannot be found', async () => {
  const ticketId = new mongoose.Types.ObjectId().toHexString();

  const response = await request(app)
    .post('/api/orders')
    .set('Cookie', global.signInWithAuth())
    .send({
      ticketId: ticketId
    })
    .expect(404);
});

it('returns an error if the ticket is already reserved', async () => {
  const ticket = Ticket.build({
    id: new mongoose.Types.ObjectId().toHexString(),
    title: 'concerto',
    price: 200,
  });

  await ticket.save();

  const order = Order.build({
    ticket: ticket,
    userId: 'adsagbdfv',
    status: OrderStatus.Created,
    expiresAt: new Date()
  });

  await order.save();

  await request(app)
    .post('/api/orders')
    .set('Cookie', global.signInWithAuth())
    .send({
      ticketId: ticket.id
    })
    .expect(400);
});

it('reserves a ticket', async () => {
  const ticket = Ticket.build({
    id: new mongoose.Types.ObjectId().toHexString(),
    title: 'concerto',
    price: 200,
  });

  await ticket.save();

  const response = await request(app)
    .post('/api/orders')
    .set('Cookie', global.signInWithAuth())
    .send({
      ticketId: ticket.id
    });
   
  expect(response.status).toEqual(201);
  expect(response.body).not.toEqual({});
});

it('emits an order created event', async () => {
  const ticket = Ticket.build({
    id: new mongoose.Types.ObjectId().toHexString(),
    title: 'concerto',
    price: 200,
  });

  await ticket.save();

  const response = await request(app)
    .post('/api/orders')
    .set('Cookie', global.signInWithAuth())
    .send({
      ticketId: ticket.id
    });
   
  expect(response.status).toEqual(201);
  expect(response.body).not.toEqual({});
  expect(natsWrapper.client.publish).toHaveBeenCalled();
});