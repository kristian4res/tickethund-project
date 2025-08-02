import mongoose from 'mongoose';
import request from 'supertest';
import { Order } from '../../models/order';
import { app } from '../../app';
import { OrderStatus } from '@tickethund/common';
import { stripe } from '../../stripe';  
import { Payment } from '../../models/payment';

// jest.mock('../../stripe');

describe('Check create-charge-handler: ', () => {
  const createChargeRequest = (cookie: string[], token: string, orderId: string) => {
    return request(app)
    .post('/api/payments')
    .set('Cookie', cookie)
    .send({
      token: token,
      orderId: orderId
    });
  };

  it('returns a 404 when purchasing a non-existent order', async () =>{
    const userCookie = global.signInWithAuth();
    const token = 'asfghhdf-test';
    const orderId = new mongoose.Types.ObjectId().toHexString();

    await createChargeRequest(userCookie, token, orderId)
      .expect(404);
  });

  it('returns a 401 when trying to purchase another user\'s order', async () =>{
    const order = Order.build({
      id: new mongoose.Types.ObjectId().toHexString(),
      userId: new mongoose.Types.ObjectId().toHexString(),
      version: 0,
      price: 100,
      status: OrderStatus.Created
    });

    await order.save();

    const newUserCookie = global.signInWithAuth();
    const token = 'asfghhdf-test';

    await createChargeRequest(newUserCookie, token, order.id)
      .expect(401);
  });

  it('returns a 400 when purchasing a cancelled order', async () =>{
    const userId = new mongoose.Types.ObjectId().toHexString();

    const order = Order.build({
      id: new mongoose.Types.ObjectId().toHexString(),
      userId: userId,
      version: 1,
      price: 100,
      status: OrderStatus.Cancelled
    });
    
    await order.save();

    const sameUserCookie = global.signInWithAuth(userId);
    const token = 'asfghhdf-test';

    await createChargeRequest(sameUserCookie, token, order.id)
      .expect(400);
  });

  /** STRIPE */
  // To run the following test successfully with a mock Stripe object:
  // 1) uncomment line 8 above
  // 2) change stripe.ts.old to stripe.ts in __mocks__ 
  // 3) change line 73 from it.skip() to it(), now run the test
  it.skip('returns a 201 with valid inputs (using mock stripe object)', async () =>{
    const userId = new mongoose.Types.ObjectId().toHexString();

    const order = Order.build({
      id: new mongoose.Types.ObjectId().toHexString(),
      userId: userId,
      version: 0,
      price: 100,
      status: OrderStatus.Created
    });
    
    await order.save();

    const sameUserCookie = global.signInWithAuth(userId);
    const token = 'tok_visa';

    await createChargeRequest(sameUserCookie, token, order.id)
      .expect(201);

    const chargeOptions = (stripe.charges.create as jest.Mock).mock.calls[0][0]; 
    expect(chargeOptions.source).toEqual('tok_visa');
    expect(chargeOptions.amount).toEqual(order.price * 100);
    expect(chargeOptions.currency).toEqual('gbp');
  });

  // Skipped in GitHub actions as Stripe requires secret key
  it.skip('returns a 201 with valid inputs and creates a payment record (using real stripe object)', async () =>{
    const userId = new mongoose.Types.ObjectId().toHexString();
    const testPrice = Math.floor(Math.random() * 1000000); 
    const order = Order.build({
      id: new mongoose.Types.ObjectId().toHexString(),
      userId: userId,
      version: 0,
      price: testPrice,
      status: OrderStatus.Created
    });
    
    await order.save();

    const sameUserCookie = global.signInWithAuth(userId);
    const token = 'tok_visa';

    await createChargeRequest(sameUserCookie, token, order.id)
      .expect(201);

    const stripeCharges = await stripe.charges.list({
      limit: 50
    });
    const stripeCharge = stripeCharges.data.find(charge => {
      return charge.amount === testPrice * 100;
    });

    expect(stripeCharge).toBeDefined();
    expect(stripeCharge!.currency).toEqual('gbp');

    const payment = await Payment.findOne({
      orderId: order.id,
      stripeChargeId: stripeCharge!.id
    });

    expect(payment).not.toBeNull();
  });
});