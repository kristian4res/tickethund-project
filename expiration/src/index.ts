import {natsWrapper} from './nats-wrapper';
import {OrderCreatedListener} from './events/listeners/order-created-listener';

// Connect to MongoDB
const connectToDB = async () => {
	console.log('Starting up Expiration service...');
	// Check for required environment variables
	if (!process.env.NATS_CLIENT_ID) {
		throw new Error('NATS_CLIENT_ID must be defined');
	}

	if (!process.env.NATS_CLUSTER_ID) {
		throw new Error('NATS_CLUSTER_ID must be defined');
	}

	if (!process.env.NATS_URL) {
		throw new Error('NATS_URL must be defined');
	}

	try {
		// Initialize NATS Client with graceful shutdown
		await natsWrapper.connect(process.env.NATS_CLUSTER_ID, process.env.NATS_CLIENT_ID, process.env.NATS_URL);
		natsWrapper.client.on('close', () => {
			console.log('NATS Streaming connection closing...');
			process.exit();
		});
		process.on('SIGINT', () => {
			natsWrapper.client.close();
		});
		process.on('SIGTERM', () => {
			natsWrapper.client.close();
		});

		// Initialize Listeners
		new OrderCreatedListener(natsWrapper.client).listen();
	} catch (error) {
		console.error(error);
	}
};

connectToDB();
