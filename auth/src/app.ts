import express from 'express';
import 'express-async-errors';
import cookieSession from 'cookie-session';

// Route Handlers
import {currentUserRouter} from './routes/current-user';
import {signUpRouter} from './routes/signup';
import {signInRouter} from './routes/signin';
import {signOutRouter} from './routes/signout';
import {errorHandler, NotFoundError} from '@tickethund/common';

const app = express();
app.set('trust proxy', true);
app.use(express.json());
app.use(
	cookieSession({
		signed: false,
		secure: false,
	}),
);

app.use(currentUserRouter);
app.use(signInRouter);
app.use(signOutRouter);
app.use(signUpRouter);

// Handle non existent routes (modified Express async behaviour using npm package)
app.all('*', async (req, res) => {
	throw new NotFoundError();
});

app.use(errorHandler);

export {app};
