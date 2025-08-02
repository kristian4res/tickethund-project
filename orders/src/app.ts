import express from 'express';
import 'express-async-errors';
import cookieSession from 'cookie-session';

// Route Handlers
import {currentUserHandler, errorHandler, NotFoundError} from '@tickethund/common';
import {createOrderRouter} from './routes/new';
import {showOrderRouter} from './routes/show';
import {indexOrderRouter} from './routes/index';
import {deleteOrderRouter} from './routes/delete';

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

app.use(createOrderRouter);
app.use(showOrderRouter);
app.use(indexOrderRouter);
app.use(deleteOrderRouter);

// Handle non existent routes (modified Express async behaviour using npm package)
app.all('*', async (req, res) => {
	throw new NotFoundError();
});

app.use(errorHandler);

export {app};
