import Booking from '../models/Booking.js';
import Listing from '../models/Listing.js';
import { createNotification, notificationTemplates } from '../utils/notificationHelper.js';

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Private
export const createBooking = async (req, res) => {
  try {
    const { listing, startDate, endDate, totalPrice, notes } = req.body;
    
    // Validation
    if (!listing || !startDate || !endDate || !totalPrice) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start >= end) {
      return res.status(400).json({ message: 'End date must be after start date' });
    }

    if (start < new Date()) {
      return res.status(400).json({ message: 'Start date cannot be in the past' });
    }
    
    const listingExists = await Listing.findById(listing);
    
    if (!listingExists) {
      return res.status(404).json({ message: 'Listing not found' });
    }
    
    if (!listingExists.available) {
      return res.status(400).json({ message: 'Listing is not available' });
    }

    // Check for booking conflicts
    const conflictingBooking = await Booking.findOne({
      listing,
      status: { $in: ['pending', 'confirmed'] },
      $or: [
        // New booking starts during existing booking
        { startDate: { $lte: start }, endDate: { $gt: start } },
        // New booking ends during existing booking
        { startDate: { $lt: end }, endDate: { $gte: end } },
        // New booking completely contains existing booking
        { startDate: { $gte: start }, endDate: { $lte: end } }
      ]
    });

    if (conflictingBooking) {
      return res.status(400).json({ 
        message: 'These dates are already booked. Please select different dates.',
        conflictingDates: {
          start: conflictingBooking.startDate,
          end: conflictingBooking.endDate
        }
      });
    }
    
    const booking = await Booking.create({
      user: req.user._id,
      listing,
      startDate: start,
      endDate: end,
      totalPrice,
      notes
    });

    // Populate the booking before returning
    await booking.populate('listing');

    // Create notifications
    await createNotification({
      user: req.user._id,
      ...notificationTemplates.bookingCreated(booking._id, listingExists.title)
    });

    await createNotification({
      user: listingExists.owner,
      ...notificationTemplates.newBookingForOwner(booking._id, listingExists.title, req.user.name)
    });
    
    res.status(201).json(booking);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get user's bookings
// @route   GET /api/bookings/my-bookings
// @access  Private
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('listing')
      .sort('-createdAt');
    res.json(bookings);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all bookings (Admin)
// @route   GET /api/bookings
// @access  Private (Admin)
export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('user', 'name email')
      .populate('listing', 'title type price')
      .sort('-createdAt');
    res.json(bookings);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
export const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('listing');
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    // Check if user owns the booking or is admin
    if (booking.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    res.json(booking);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update booking status
// @route   PATCH /api/bookings/:id/status
// @access  Private
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    console.log(`Updating booking ${req.params.id} to status: ${status}`);
    
    booking.status = status;
    
    // If confirming booking, also mark payment as paid
    if (status === 'confirmed') {
      booking.paymentStatus = 'paid';
      console.log('Payment status updated to paid');
      
      // Notify customer
      const populatedBooking = await Booking.findById(booking._id).populate('listing user');
      await createNotification({
        user: populatedBooking.user._id,
        ...notificationTemplates.bookingConfirmed(booking._id, populatedBooking.listing.title)
      });
    }

    if (status === 'cancelled') {
      const populatedBooking = await Booking.findById(booking._id).populate('listing user');
      await createNotification({
        user: populatedBooking.user._id,
        ...notificationTemplates.bookingCancelled(booking._id, populatedBooking.listing.title)
      });
    }
    
    await booking.save();
    
    console.log('Booking updated:', { status: booking.status, paymentStatus: booking.paymentStatus });
    
    res.json(booking);
  } catch (error) {
    console.error('Error updating booking status:', error);
    res.status(400).json({ message: error.message });
  }
};

// @desc    Cancel booking
// @route   DELETE /api/bookings/:id
// @access  Private
export const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    booking.status = 'cancelled';
    await booking.save();
    
    res.json({ message: 'Booking cancelled', booking });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
