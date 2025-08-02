import express from 'express';
import { User } from '../models/user';
import { body } from 'express-validator';
import { BadRequestError, validateRequest } from '@tickethund/common';
import jwt from 'jsonwebtoken';

const router = express.Router();

router.post('/api/users/signUp', 
  // Validate request inputs
  // If error, append error string to req
  [
    body('email')
      .isEmail()
      .withMessage('Email must be be in the appropriate format'),
    body('password')
      .trim()
      .isLength({ min: 4, max: 20 })
      .withMessage('Password must be between 4 - 20 characters long')
  ],
  validateRequest, 
  async (req: express.Request, res: express.Response) => {
    // Extract inputs
    const { email, password } = req.body;

    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new BadRequestError('Email is already in use!');
    }

    // Create and store user
    const user = User.build({ email, password });
    await user.save();

    // Generate JWT 
    const userJWT = jwt.sign({
      id: user.id,
      email: user.email
    }, 
      process.env.JWT_KEY!
    );

    // Store JWT on session object
    req.session = {
      jwt: userJWT
    };

    res.status(201).send(user);
  }
);

export { router as signUpRouter };