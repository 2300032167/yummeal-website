const restaurantService = require('../services/restaurantService');

/**
 * @desc    Get restaurants by location
 * @route   GET /api/restaurants
 * @access  Public
 */
exports.getRestaurants = async (req, res) => {
  try {
    // Get location from query param or use default
    const location = req.query.location || process.env.DEFAULT_LOCATION;
    
    const restaurants = await restaurantService.getRestaurantsByLocation(location);
    
    res.json({
      success: true,
      count: restaurants.length,
      data: restaurants
    });
  } catch (error) {
    console.error('Error in getRestaurants controller:', error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

/**
 * @desc    Get restaurant details by ID
 * @route   GET /api/restaurants/:id
 * @access  Public
 */
exports.getRestaurantById = async (req, res) => {
  try {
    const restaurant = await restaurantService.getRestaurantDetails(req.params.id);
    
    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found'
      });
    }
    
    res.json({
      success: true,
      data: restaurant
    });
  } catch (error) {
    console.error('Error in getRestaurantById controller:', error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
}; 