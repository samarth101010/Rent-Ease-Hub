import mongoose from 'mongoose';

const savedSearchSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  filters: {
    type: {
      type: String,
      enum: ['house', 'vehicle', 'all']
    },
    location: String,
    category: String,
    minPrice: Number,
    maxPrice: Number,
    features: [String]
  },
  notifyOnNewListings: {
    type: Boolean,
    default: false
  },
  lastChecked: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
savedSearchSchema.index({ user: 1, createdAt: -1 });

const SavedSearch = mongoose.model('SavedSearch', savedSearchSchema);

export default SavedSearch;
