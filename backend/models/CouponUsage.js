import mongoose from 'mongoose';

const couponUsageSchema = new mongoose.Schema({
  coupon: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Coupon',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true
  },
  discountAmount: {
    type: Number,
    required: true
  },
  originalAmount: {
    type: Number,
    required: true
  },
  finalAmount: {
    type: Number,
    required: true
  }
}, {
  timestamps: true
});

// Indexes
couponUsageSchema.index({ user: 1, coupon: 1 });
couponUsageSchema.index({ booking: 1 });

const CouponUsage = mongoose.model('CouponUsage', couponUsageSchema);

export default CouponUsage;
