const express = require('express');
const router = express.Router();
const { getRestaurants, getRestaurantById } = require('../controllers/restaurantController');

// Get all restaurants (with optional location query)
router.get('/', getRestaurants);

// Get restaurant by ID
router.get('/:id', getRestaurantById);

module.exports = router; 