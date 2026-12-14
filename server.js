
require('dotenv').config();

const app = require('./src/app');
const connectDB = require('./src/config/config');

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        console.log('App type:', typeof app.listen);

        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error('Server startup failed:', error.message);
        process.exit(1);
    }
};

startServer();
