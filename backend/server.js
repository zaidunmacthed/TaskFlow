
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const connectDB = require('./config/db');
const taskRoutes = require('./routes/taskRoutes');
const authRoutes = require('./routes/authRoutes');
const errorHandler = require('./middleware/errorMiddleware');

const app = express();

// 1. Global middleware
app.use(cors());
app.use(express.json());
app.get('/', (req, res) => {
    res.status(200).json({
        message: 'TaskFlow API is running 🚀'
    });
});

// 2. API routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// 3. Centralized error handling (must be last)
app.use(errorHandler);

// 4. Server configuration
const PORT = process.env.PORT || 5000;

// 5. Connect database and start server
const startServer = async () => {
    try {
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
