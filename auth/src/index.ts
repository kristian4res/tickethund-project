import mongoose from 'mongoose';
import {app} from './app';

// Connect to MongoDB
const connectToDB = async () => {
	console.log('Starting up Auth service...');
	// Check for the secret key (auth)
	if (!process.env.JWT_KEY) {
		throw new Error('JWT_KEY must be defined');
	}

	// Check for mongodb URI
	if (!process.env.MONGO_URI) {
		throw new Error('MONGO_URI must be defined');
	}

	try {
		await mongoose.connect(process.env.MONGO_URI);
		console.log('Connected to MongoDB...');
	} catch (error) {
		console.error(error);
	}

	app.listen(3000, () => {
		console.log('Listening on port 3000...');
	});
};

connectToDB();
