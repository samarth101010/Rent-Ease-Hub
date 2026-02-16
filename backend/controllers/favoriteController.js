import Favorite from '../models/Favorite.js';

// @desc    Add listing to favorites
// @route   POST /api/favorites/:listingId
// @access  Private
export const addFavorite = async (req, res) => {
  try {
    const favorite = await Favorite.create({
      user: req.user._id,
      listing: req.params.listingId
    });
    
    res.status(201).json(favorite);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Listing already in favorites' });
    }
    res.status(400).json({ message: error.message });
  }
};

// @desc    Remove listing from favorites
// @route   DELETE /api/favorites/:listingId
// @access  Private
export const removeFavorite = async (req, res) => {
  try {
    await Favorite.findOneAndDelete({
      user: req.user._id,
      listing: req.params.listingId
    });
    
    res.json({ message: 'Removed from favorites' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get user's favorites
// @route   GET /api/favorites
// @access  Private
export const getFavorites = async (req, res) => {
  try {
    const favorites = await Favorite.find({ user: req.user._id })
      .populate('listing')
      .sort('-createdAt');
    
    res.json(favorites);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Check if listing is favorited
// @route   GET /api/favorites/check/:listingId
// @access  Private
export const checkFavorite = async (req, res) => {
  try {
    const favorite = await Favorite.findOne({
      user: req.user._id,
      listing: req.params.listingId
    });
    
    res.json({ isFavorite: !!favorite });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
