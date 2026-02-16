import Review from '../models/Review.js';
import Listing from '../models/Listing.js';
import Booking from '../models/Booking.js';

// @desc    Create review
// @route   POST /api/reviews
// @access  Private
export const createReview = async (req, res) => {
  try {
    const { listing, booking, rating, comment, images } = req.body;
    
    // Check if booking exists and belongs to user
    // Allow reviews for both confirmed and completed bookings
    const bookingExists = await Booking.findOne({
      _id: booking,
      user: req.user._id,
      status: { $in: ['confirmed', 'completed'] }
    });
    
    if (!bookingExists) {
      return res.status(400).json({ message: 'You can only review confirmed or completed bookings' });
    }
    
    // Check if already reviewed
    const existingReview = await Review.findOne({ user: req.user._id, listing });
    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this listing' });
    }
    
    const review = await Review.create({
      user: req.user._id,
      listing,
      booking,
      rating,
      comment,
      images: images || []
    });
    
    // Update listing rating
    await updateListingRating(listing);
    
    const populatedReview = await Review.findById(review._id).populate('user', 'name avatar');
    
    res.status(201).json(populatedReview);
  } catch (error) {
    console.error('Error creating review:', error);
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get reviews for a listing
// @route   GET /api/reviews/listing/:listingId
// @access  Public
export const getListingReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ listing: req.params.listingId })
      .populate('user', 'name avatar')
      .sort('-createdAt');
    
    res.json(reviews);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get user's reviews
// @route   GET /api/reviews/my-reviews
// @access  Private
export const getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ user: req.user._id })
      .populate('listing', 'title images')
      .sort('-createdAt');
    
    res.json(reviews);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update review
// @route   PUT /api/reviews/:id
// @access  Private
export const updateReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    review.rating = req.body.rating || review.rating;
    review.comment = req.body.comment || review.comment;
    review.images = req.body.images || review.images;
    
    await review.save();
    
    // Update listing rating
    await updateListingRating(review.listing);
    
    const populatedReview = await Review.findById(review._id).populate('user', 'name avatar');
    
    res.json(populatedReview);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private
export const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    const listingId = review.listing;
    await review.deleteOne();
    
    // Update listing rating
    await updateListingRating(listingId);
    
    res.json({ message: 'Review deleted' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Helper function to update listing rating
const updateListingRating = async (listingId) => {
  try {
    const reviews = await Review.find({ listing: listingId });
    
    if (reviews.length === 0) {
      await Listing.findByIdAndUpdate(listingId, {
        rating: 0,
        reviews: 0
      });
      return;
    }
    
    const avgRating = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
    
    await Listing.findByIdAndUpdate(listingId, {
      rating: Math.round(avgRating * 10) / 10, // Round to 1 decimal
      reviews: reviews.length
    });
  } catch (error) {
    console.error('Error updating listing rating:', error);
  }
};
