import express from 'express';
import 'express-async-errors';
import cookieSession from 'cookie-session';

// Route Handlers
import {currentUserHandler, errorHandler, NotFoundError} from '@tickethund/common';
import {createTicketRouter} from './routes/new';
import {showTicketRouter} from './routes/show';
import {indexTicketRouter} from './routes/index';
import {updateTicketRouter} from './routes/update';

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

app.use(createTicketRouter);
app.use(showTicketRouter);
app.use(indexTicketRouter);
app.use(updateTicketRouter);

// Handle non existent routes (modified Express async behaviour using npm package)
app.all('*', async (req, res) => {
	throw new NotFoundError();
});

app.use(errorHandler);

export {app};
