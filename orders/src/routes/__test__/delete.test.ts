import request from 'supertest';
import mongoose from 'mongoose';
import { app } from '../../app';
import { Ticket } from '../../models/ticket';
import { Order, OrderStatus } from '../../models/order';
import { natsWrapper } from '../../nats-wrapper';

it('returns a 401 status if user is not authenticated', async () => {
  const randomOrderId = new mongoose.Types.ObjectId();

  await request(app)
    .delete(`/api/orders/${randomOrderId}`)
    .send({})
    .expect(401);
});

it('returns 404 status if the specified order doesn\'\t exist', async () => {
  const randomOrderId = new mongoose.Types.ObjectId();

  await request(app)
    .delete(`/api/orders/${randomOrderId}`)
    .set('Cookie', global.signInWithAuth())
    .send({})
    .expect(404);
});

it('returns 400 status if the specified order ID is invalid', async () => {
  const randomOrderId = 'hellothere';

  await request(app)
    .delete(`/api/orders/${randomOrderId}`)
    .set('Cookie', global.signInWithAuth())
    .send({})
    .expect(400);
});

it('returns 401 status if the specified order ID is not owned by the client user', async () => {
  const userOneCookie = global.signInWithAuth();
  const userTwoCookie = global.signInWithAuth();

  const ticket = Ticket.build({
    id: new mongoose.Types.ObjectId().toHexString(),
    title: 'concerto',
    price: 200
  });
  await ticket.save();

  const { body: order } = await request(app)
    .post('/api/orders')
    .set('Cookie', userOneCookie)
    .send({
      ticketId: ticket.id
    });
  
  const response = await request(app)
    .get(`/api/orders/${order.id}`)
    .set('Cookie', userTwoCookie)
    .send();
  
  expect(response.status).toEqual(401);
});

it('returns 204 status and changes status of an order to Cancelled', async () => {
  const ticket = Ticket.build({
    id: new mongoose.Types.ObjectId().toHexString(),
    title: 'concerto',
    price: 200
  });
  await ticket.save();

  const userCookie = global.signInWithAuth();

  const { body: order } = await request(app)
    .post('/api/orders')
    .set('Cookie', userCookie)
    .send({
      ticketId: ticket.id
    })
    .expect(201);

  const response = await request(app)
    .delete(`/api/orders/${order.id}`)
    .set('Cookie', userCookie)
    .send();
  
  expect(response.status).toEqual(204);

  const updatedOrder = await Order.findById(order.id);
  expect(updatedOrder!.status).toEqual(OrderStatus.Cancelled);
});

it('emits an order cancelled event', async () => {
  const ticket = Ticket.build({
    id: new mongoose.Types.ObjectId().toHexString(),
    title: 'concerto',
    price: 200
  });
  await ticket.save();

  const userCookie = global.signInWithAuth();

  const { body: order } = await request(app)
    .post('/api/orders')
    .set('Cookie', userCookie)
    .send({
      ticketId: ticket.id
    })
    .expect(201);

  const response = await request(app)
    .delete(`/api/orders/${order.id}`)
    .set('Cookie', userCookie)
    .send();
  
  expect(response.status).toEqual(204);
  expect(natsWrapper.client.publish).toHaveBeenCalled();

  const updatedOrder = await Order.findById(order.id);
  expect(updatedOrder!.status).toEqual(OrderStatus.Cancelled);
});