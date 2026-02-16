import Notification from '../models/Notification.js';

// Create notification helper
export const createNotification = async ({ user, type, title, message, link }) => {
  try {
    await Notification.create({
      user,
      type,
      title,
      message,
      link
    });
  } catch (error) {
    console.error('Error creating notification:', error);
  }
};

// Notification types and templates
export const notificationTemplates = {
  bookingCreated: (bookingId, listingTitle) => ({
    type: 'booking',
    title: 'Booking Created',
    message: `Your booking for "${listingTitle}" has been created and is pending confirmation.`,
    link: `/bookings/${bookingId}`
  }),
  
  bookingConfirmed: (bookingId, listingTitle) => ({
    type: 'booking',
    title: 'Booking Confirmed',
    message: `Your booking for "${listingTitle}" has been confirmed!`,
    link: `/bookings/${bookingId}`
  }),
  
  bookingCancelled: (bookingId, listingTitle) => ({
    type: 'booking',
    title: 'Booking Cancelled',
    message: `Your booking for "${listingTitle}" has been cancelled.`,
    link: `/bookings/${bookingId}`
  }),
  
  newBookingForOwner: (bookingId, listingTitle, customerName) => ({
    type: 'booking',
    title: 'New Booking Received',
    message: `${customerName} has booked your listing "${listingTitle}".`,
    link: `/bookings/${bookingId}`
  }),
  
  paymentReceived: (bookingId, amount) => ({
    type: 'payment',
    title: 'Payment Received',
    message: `Payment of ₹${amount} has been received successfully.`,
    link: `/bookings/${bookingId}`
  }),
  
  reviewReceived: (listingId, listingTitle, rating) => ({
    type: 'review',
    title: 'New Review',
    message: `Your listing "${listingTitle}" received a ${rating}-star review.`,
    link: `/listings/${listingId}`
  }),
  
  priceDropAlert: (listingId, listingTitle, oldPrice, newPrice) => ({
    type: 'alert',
    title: 'Price Drop Alert',
    message: `Price dropped for "${listingTitle}" from ₹${oldPrice} to ₹${newPrice}!`,
    link: `/listings/${listingId}`
  })
};
