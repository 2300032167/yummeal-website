const axios = require('axios');
require('dotenv').config();

const API_KEY = process.env.GOOGLE_PLACES_API_KEY;
const DEFAULT_LOCATION = process.env.DEFAULT_LOCATION || 'Vijayawada';

/**
 * Fetch restaurants based on location search
 * @param {string} location - Location name (city, etc)
 * @returns {Promise<Array>} - List of restaurants
 */
const getRestaurantsByLocation = async (location = DEFAULT_LOCATION) => {
  try {
    // First get the place ID for the location
    const locationResponse = await axios.get(
      `https://maps.googleapis.com/maps/api/place/findplacefromtext/json?input=${encodeURIComponent(
        location
      )}&inputtype=textquery&fields=place_id,geometry&key=${API_KEY}`
    );

    if (!locationResponse.data.candidates || locationResponse.data.candidates.length === 0) {
      throw new Error('Location not found');
    }

    const { lat, lng } = locationResponse.data.candidates[0].geometry.location;

    // Now search for restaurants near this location
    const response = await axios.get(
      `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=5000&type=restaurant&key=${API_KEY}`
    );

    if (response.data.status !== 'OK') {
      throw new Error(`Google API error: ${response.data.status}`);
    }

    // Transform the data to match our application's format
    return response.data.results.map(restaurant => ({
      id: restaurant.place_id,
      name: restaurant.name,
      image: restaurant.photos ? 
        `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${restaurant.photos[0].photo_reference}&key=${API_KEY}` : 
        'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop',
      rating: restaurant.rating || 4.0,
      deliveryTime: `${Math.floor(Math.random() * 20) + 15}-${Math.floor(Math.random() * 20) + 30} min`,
      deliveryFee: `$${(Math.random() * 3 + 0.99).toFixed(2)}`,
      cuisine: restaurant.types ? 
        restaurant.types[0].split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') : 
        'Restaurant',
      location: `${(Math.random() * 3 + 0.5).toFixed(1)} miles away`,
      address: restaurant.vicinity || ''
    }));
  } catch (error) {
    console.error('Error fetching restaurant data:', error);
    throw error;
  }
};

/**
 * Get detailed information about a specific restaurant
 * @param {string} placeId - Google Places ID
 * @returns {Promise<Object>} - Restaurant details
 */
const getRestaurantDetails = async (placeId) => {
  try {
    const response = await axios.get(
      `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=name,rating,formatted_address,formatted_phone_number,opening_hours,photos,price_level,review,website,geometry&key=${API_KEY}`
    );

    if (response.data.status !== 'OK') {
      throw new Error(`Google API error: ${response.data.status}`);
    }

    const place = response.data.result;
    
    // Transform the data to match our application's format
    return {
      id: placeId,
      name: place.name,
      address: place.formatted_address,
      phone: place.formatted_phone_number || 'Not available',
      rating: place.rating || 4.0,
      reviews: place.reviews || [],
      photos: place.photos ? 
        place.photos.slice(0, 5).map(photo => 
          `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${photo.photo_reference}&key=${API_KEY}`
        ) : 
        ['https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop'],
      website: place.website || '',
      priceLevel: place.price_level || 2,
      openingHours: place.opening_hours ? place.opening_hours.weekday_text : [],
      location: {
        lat: place.geometry.location.lat,
        lng: place.geometry.location.lng
      }
    };
  } catch (error) {
    console.error('Error fetching restaurant details:', error);
    throw error;
  }
};

module.exports = {
  getRestaurantsByLocation,
  getRestaurantDetails
}; 