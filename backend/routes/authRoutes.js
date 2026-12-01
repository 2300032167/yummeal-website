const express = require('express');
const router = express.Router();
const { signup, login, getCurrentUser } = require('../controllers/authController');

// Register a new user
router.post('/signup', signup);

// Login user
router.post('/login', login);

// Get current user profile
router.get('/me', getCurrentUser);

module.exports = router; 