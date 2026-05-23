const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/myapp')
    .then(() => {
        console.log('✅ Successfully connected to MongoDB!');
        console.log('📦 Database name:', mongoose.connection.name);
    })
    .catch((err) => {
        console.error('❌ MongoDB connection error:', err.message);
    });

// User Schema
const userSchema = new mongoose.Schema({
    name: String,
    email: String,
    age: Number,
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const User = mongoose.model('User', userSchema);

// Serve HTML file (MOVED HERE - after 'app' is defined)
app.get('/frontend', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Routes
app.get('/', (req, res) => {
    res.send('Server is running! Visit <a href="/frontend">/frontend</a> to use the app');
});

app.get('/api/test', (req, res) => {
    const dbStatus = mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected';
    res.json({
        message: 'API is working',
        databaseStatus: dbStatus,
        databaseName: mongoose.connection.name || 'Not connected'
    });
});

// CREATE - Add a user
app.post('/api/users', async (req, res) => {
    console.log('📝 POST request received:', req.body);
    try {
        const user = new User(req.body);
        const savedUser = await user.save();
        console.log('✅ User saved:', savedUser);
        res.status(201).json(savedUser);
    } catch (error) {
        console.error('❌ Error:', error.message);
        res.status(400).json({ error: error.message });
    }
});

// READ - Get all users
app.get('/api/users', async (req, res) => {
    console.log('📝 GET request received');
    try {
        const users = await User.find();
        console.log(`✅ Found ${users.length} users`);
        res.json(users);
    } catch (error) {
        console.error('❌ Error:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// READ - Get single user
app.get('/api/users/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// UPDATE - Update user
app.put('/api/users/:id', async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// DELETE - Remove user
app.delete('/api/users/:id', async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📡 API: http://localhost:${PORT}/api/users`);
    console.log(`🎨 Frontend: http://localhost:${PORT}/frontend`);
});