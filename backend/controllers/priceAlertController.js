import PriceAlert from '../models/PriceAlert.js';
import Listing from '../models/Listing.js';
import Notification from '../models/Notification.js';

// @desc    Create price alert
// @route   POST /api/price-alerts
// @access  Private
export const createPriceAlert = async (req, res) => {
  try {
    const { listing, targetPrice } = req.body;
    
    // Get current listing price
    const listingData = await Listing.findById(listing);
    if (!listingData) {
      return res.status(404).json({ message: 'Listing not found' });
    }
    
    // Check if alert already exists
    const existingAlert = await PriceAlert.findOne({
      user: req.user._id,
      listing,
      isActive: true
    });
    
    if (existingAlert) {
      // Update existing alert
      existingAlert.targetPrice = targetPrice;
      existingAlert.originalPrice = listingData.price;
      await existingAlert.save();
      return res.json(existingAlert);
    }
    
    // Create new alert
    const alert = await PriceAlert.create({
      user: req.user._id,
      listing,
      targetPrice,
      originalPrice: listingData.price
    });
    
    res.status(201).json(alert);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get user's price alerts
// @route   GET /api/price-alerts
// @access  Private
export const getPriceAlerts = async (req, res) => {
  try {
    const alerts = await PriceAlert.find({ user: req.user._id, isActive: true })
      .populate('listing', 'title images price location')
      .sort('-createdAt');
    
    res.json(alerts);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete price alert
// @route   DELETE /api/price-alerts/:id
// @access  Private
export const deletePriceAlert = async (req, res) => {
  try {
    const alert = await PriceAlert.findOne({
      _id: req.params.id,
      user: req.user._id
    });
    
    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }
    
    alert.isActive = false;
    await alert.save();
    
    res.json({ message: 'Alert deleted' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Check price drops (called by cron job)
// @route   POST /api/price-alerts/check
// @access  Private (Admin only)
export const checkPriceDrops = async (req, res) => {
  try {
    const alerts = await PriceAlert.find({ isActive: true, notified: false })
      .populate('listing')
      .populate('user', 'name email');
    
    let notifiedCount = 0;
    
    for (const alert of alerts) {
      if (!alert.listing) continue;
      
      // Check if price dropped below target
      if (alert.listing.price <= alert.targetPrice) {
        // Create notification
        await Notification.create({
          user: alert.user._id,
          title: 'Price Drop Alert! 🎉',
          message: `${alert.listing.title} is now ₹${alert.listing.price} (was ₹${alert.originalPrice})`,
          type: 'price_drop',
          link: `/listing/${alert.listing._id}`
        });
        
        // Mark as notified
        alert.notified = true;
        alert.isActive = false;
        await alert.save();
        
        notifiedCount++;
      }
    }
    
    res.json({ message: `Checked ${alerts.length} alerts, notified ${notifiedCount} users` });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
