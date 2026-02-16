import mongoose from 'mongoose';

const priceAlertSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  listing: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Listing',
    required: true
  },
  targetPrice: {
    type: Number,
    required: true
  },
  originalPrice: {
    type: Number,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  notified: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for efficient queries
priceAlertSchema.index({ user: 1, listing: 1 });
priceAlertSchema.index({ isActive: 1, notified: 1 });

const PriceAlert = mongoose.model('PriceAlert', priceAlertSchema);

export default PriceAlert;
