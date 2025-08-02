import express from 'express';
import { currentUserHandler } from '@tickethund/common';

const router = express.Router();

router.get('/api/users/currentUser', currentUserHandler, (req, res) => {
  res.send({ currentUser: req.currentUser || null }); 
});

export { router as currentUserRouter };