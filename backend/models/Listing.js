import mongoose from 'mongoose';

const listingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a title'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please provide a description']
  },
  type: {
    type: String,
    enum: ['house', 'vehicle'],
    required: [true, 'Please specify type']
  },
  category: {
    type: String,
    required: [true, 'Please provide a category']
  },
  price: {
    type: Number,
    required: [true, 'Please provide a price']
  },
  priceUnit: {
    type: String,
    enum: ['night', 'day', 'hour', 'month'],
    default: 'day'
  },
  weekendPrice: {
    type: Number,
    default: null
  },
  holidayPrice: {
    type: Number,
    default: null
  },
  location: {
    type: String,
    required: [true, 'Please provide a location']
  },
  images: [{
    type: String
  }],
  features: [{
    type: String
  }],
  available: {
    type: Boolean,
    default: true
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'blocked'],
    default: 'pending'
  },
  rating: {
    type: Number,
    default: 0
  },
  reviews: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes for better query performance
listingSchema.index({ owner: 1, createdAt: -1 });
listingSchema.index({ status: 1, available: 1 });
listingSchema.index({ type: 1, category: 1 });
listingSchema.index({ location: 1 });
listingSchema.index({ price: 1 });
listingSchema.index({ rating: -1 });

const Listing = mongoose.model('Listing', listingSchema);

export default Listing;
