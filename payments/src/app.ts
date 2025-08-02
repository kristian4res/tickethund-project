import express from 'express';
import 'express-async-errors';
import cookieSession from 'cookie-session';
import { createChargeRouter } from './routes/new';

// Route Handlers
import {currentUserHandler, errorHandler, NotFoundError} from '@tickethund/common';

const app = express();
app.set('trust proxy', true);
app.use(express.json());
app.use(
	cookieSession({
		signed: false,
		secure: false,
	}),
);

app.use(currentUserHandler);
app.use(createChargeRouter);

// Handle non existent routes (modified Express async behaviour using npm package)
app.all('*', async (req, res) => {
	throw new NotFoundError();
});

app.use(errorHandler);

export {app};
