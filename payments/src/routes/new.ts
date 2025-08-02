import express, { Request, Response } from 'express';
import { body } from 'express-validator';
import {
  requireAuth,
  validateRequest,
  BadRequestError,
  NotFoundError,
  UnauthorizedAccessError,
  OrderStatus
} from '@tickethund/common';
import { Order } from '../models/order';
import { Payment } from '../models/payment';
import { stripe } from '../stripe';
import { PaymentCreatedPublisher } from '../events/publishers/payment-created-publisher';
import { natsWrapper } from '../nats-wrapper';

const router = express.Router();

router.post('/api/payments', 
  requireAuth,
  [
    body('token')
      .not()
      .isEmpty()
      .withMessage('Please specify a token'),
    body('orderId')
      .not()
      .isEmpty()
      .withMessage('Please specify an orderId')
  ],
  validateRequest,
  async (req: Request, res: Response) => {
    const { token, orderId } = req.body;

    const orderToBeCharged = await Order.findById(orderId);

    if (!orderToBeCharged) {
      throw new NotFoundError();
    }

    if (orderToBeCharged.userId !== req.currentUser!.id) {
      throw new UnauthorizedAccessError();
    }

    if (orderToBeCharged.status === OrderStatus.Cancelled) {
      throw new BadRequestError('Cannot pay for a canncelled order');
    }

    const charge = await stripe.charges.create({
      currency: 'gbp',
      amount: orderToBeCharged.price * 100,
      source: token
    });
    
    const payment = Payment.build({
      orderId: orderId,
      stripeChargeId: charge.id
    });

    await payment.save();

    new PaymentCreatedPublisher(natsWrapper.client).publish({
      id: payment.id,
      orderId: payment.orderId,
      stripeChargeId: payment.stripeChargeId
    });

    res.status(201).send({
      id: payment.id
    });
  }
);

export { router as createChargeRouter };