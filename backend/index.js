require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const app = express();
app.use(cors());
app.use(express.json());

// Basic rate limiter
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 200
});
app.use(limiter);

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected'))
.catch((err) => console.error('MongoDB connection error:', err));


// Health check route
app.get('/', (req, res) => {
  res.send('CivicLink Backend Running');
});

// Auth routes
app.use('/api/auth', require('./routes/auth'));

// Serve uploads folder for images
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Complaints routes
app.use('/api/complaints', require('./routes/complaints'));

// Profile routes
app.use('/api/profile', require('./routes/profile'));

// Badges routes
app.use('/api/badges', require('./routes/badges'));

// TODO: Add routes for notifications


// Socket.IO setup
const http = require('http');
const server = http.createServer(app);
const { initSocket } = require('./socket');
initSocket(server);

// Start escalation job
const { startEscalationJob } = require('./escalation');
startEscalationJob();

// Error handler (last middleware)
const errorHandler = require('./middleware/errorHandler');
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
