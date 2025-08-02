import express, { Request, Response } from 'express';
import mongoose from 'mongoose';
import { BadRequestError, NotFoundError, requireAuth, UnauthorizedAccessError } from '@tickethund/common';
import { Order } from '../models/order';

const router = express.Router();

router.get('/api/orders/:orderId', requireAuth,
  async (req: Request, res: Response) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.orderId)) {
      throw new BadRequestError('OrderId is not a valid ID');
    } 

    const order = await Order.findById(req.params.orderId).populate('ticket');
    
    if (!order) {
      throw new NotFoundError();
    }

    if (order.userId !== req.currentUser!.id) {
      throw new UnauthorizedAccessError();
    }

    res.status(200).send(order);
});

export { router as showOrderRouter };