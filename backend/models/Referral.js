import mongoose from 'mongoose';

const referralSchema = new mongoose.Schema({
  referrer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  referred: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'rewarded'],
    default: 'pending'
  },
  reward: {
    type: Number,
    default: 0
  },
  rewardType: {
    type: String,
    enum: ['credit', 'discount', 'cashback'],
    default: 'credit'
  },
  completedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes
referralSchema.index({ referrer: 1 });
referralSchema.index({ code: 1 });
referralSchema.index({ referred: 1 });

const Referral = mongoose.model('Referral', referralSchema);

export default Referral;
