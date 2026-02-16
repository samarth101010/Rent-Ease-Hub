import Booking from '../models/Booking.js';
import Listing from '../models/Listing.js';
import Review from '../models/Review.js';
import Payment from '../models/Payment.js';

// @desc    Get owner analytics
// @route   GET /api/analytics/owner
// @access  Private (Owner)
export const getOwnerAnalytics = async (req, res) => {
  try {
    const { period = '30' } = req.query; // days
    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - parseInt(period));

    // Get owner's listings
    const listings = await Listing.find({ owner: req.user._id });
    const listingIds = listings.map(l => l._id);

    // Total bookings
    const totalBookings = await Booking.countDocuments({
      listing: { $in: listingIds }
    });

    // Bookings in period
    const recentBookings = await Booking.countDocuments({
      listing: { $in: listingIds },
      createdAt: { $gte: daysAgo }
    });

    // Revenue calculation
    const completedBookings = await Booking.find({
      listing: { $in: listingIds },
      status: 'completed',
      paymentStatus: 'paid'
    });

    const totalRevenue = completedBookings.reduce((sum, b) => sum + b.totalPrice, 0);

    const recentRevenue = completedBookings
      .filter(b => b.createdAt >= daysAgo)
      .reduce((sum, b) => sum + b.totalPrice, 0);

    // Booking status breakdown
    const statusBreakdown = await Booking.aggregate([
      { $match: { listing: { $in: listingIds } } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Average rating
    const reviews = await Review.find({ listing: { $in: listingIds } });
    const avgRating = reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

    // Top performing listings
    const topListings = await Booking.aggregate([
      { $match: { listing: { $in: listingIds }, status: 'completed' } },
      { $group: { 
        _id: '$listing', 
        bookings: { $sum: 1 },
        revenue: { $sum: '$totalPrice' }
      }},
      { $sort: { revenue: -1 } },
      { $limit: 5 }
    ]);

    // Populate listing details
    await Listing.populate(topListings, { path: '_id', select: 'title images type' });

    // Monthly revenue trend
    const monthlyRevenue = await Booking.aggregate([
      { 
        $match: { 
          listing: { $in: listingIds },
          status: 'completed',
          createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)) }
        }
      },
      {
        $group: {
          _id: { 
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          revenue: { $sum: '$totalPrice' },
          bookings: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({
      overview: {
        totalListings: listings.length,
        totalBookings,
        recentBookings,
        totalRevenue,
        recentRevenue,
        avgRating: avgRating.toFixed(1),
        totalReviews: reviews.length
      },
      statusBreakdown,
      topListings,
      monthlyRevenue,
      period: parseInt(period)
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get admin analytics
// @route   GET /api/analytics/admin
// @access  Private (Admin)
export const getAdminAnalytics = async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - parseInt(period));

    // Total counts
    const totalListings = await Listing.countDocuments();
    const totalBookings = await Booking.countDocuments();
    const pendingListings = await Listing.countDocuments({ status: 'pending' });

    // Recent activity
    const recentListings = await Listing.countDocuments({
      createdAt: { $gte: daysAgo }
    });

    const recentBookings = await Booking.countDocuments({
      createdAt: { $gte: daysAgo }
    });

    // Revenue
    const completedBookings = await Booking.find({
      status: 'completed',
      paymentStatus: 'paid'
    });

    const totalRevenue = completedBookings.reduce((sum, b) => sum + b.totalPrice, 0);
    const platformFee = totalRevenue * 0.1; // 10% platform fee

    // Listing type breakdown
    const listingTypes = await Listing.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);

    // Top categories
    const topCategories = await Listing.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Daily bookings trend
    const dailyBookings = await Booking.aggregate([
      { 
        $match: { 
          createdAt: { $gte: daysAgo }
        }
      },
      {
        $group: {
          _id: { 
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    res.json({
      overview: {
        totalListings,
        totalBookings,
        pendingListings,
        recentListings,
        recentBookings,
        totalRevenue,
        platformFee
      },
      listingTypes,
      topCategories,
      dailyBookings,
      period: parseInt(period)
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get listing performance
// @route   GET /api/analytics/listing/:id
// @access  Private
export const getListingAnalytics = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    // Check ownership
    if (listing.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Booking stats
    const totalBookings = await Booking.countDocuments({ listing: req.params.id });
    const completedBookings = await Booking.countDocuments({ 
      listing: req.params.id, 
      status: 'completed' 
    });
    const cancelledBookings = await Booking.countDocuments({ 
      listing: req.params.id, 
      status: 'cancelled' 
    });

    // Revenue
    const bookings = await Booking.find({ 
      listing: req.params.id,
      status: 'completed',
      paymentStatus: 'paid'
    });
    const totalRevenue = bookings.reduce((sum, b) => sum + b.totalPrice, 0);

    // Reviews
    const reviews = await Review.find({ listing: req.params.id });
    const avgRating = reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

    // Rating distribution
    const ratingDistribution = [1, 2, 3, 4, 5].map(rating => ({
      rating,
      count: reviews.filter(r => r.rating === rating).length
    }));

    // Monthly bookings
    const monthlyBookings = await Booking.aggregate([
      { 
        $match: { 
          listing: listing._id,
          createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)) }
        }
      },
      {
        $group: {
          _id: { 
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 },
          revenue: { $sum: '$totalPrice' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({
      listing: {
        id: listing._id,
        title: listing.title,
        type: listing.type,
        price: listing.price
      },
      stats: {
        totalBookings,
        completedBookings,
        cancelledBookings,
        totalRevenue,
        avgRating: avgRating.toFixed(1),
        totalReviews: reviews.length,
        completionRate: totalBookings > 0 
          ? ((completedBookings / totalBookings) * 100).toFixed(1)
          : 0
      },
      ratingDistribution,
      monthlyBookings
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
