import Coupon from '../models/Coupon.js';
import CouponUsage from '../models/CouponUsage.js';
import Listing from '../models/Listing.js';

// @desc    Create coupon (Admin only)
// @route   POST /api/coupons
// @access  Private (Admin)
export const createCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.create({
      ...req.body,
      createdBy: req.user._id
    });

    res.status(201).json(coupon);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all coupons
// @route   GET /api/coupons
// @access  Private (Admin)
export const getAllCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find().sort('-createdAt');
    res.json(coupons);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get active coupons
// @route   GET /api/coupons/active
// @access  Public
export const getActiveCoupons = async (req, res) => {
  try {
    const now = new Date();
    const coupons = await Coupon.find({
      isActive: true,
      validFrom: { $lte: now },
      validUntil: { $gte: now }
    }).select('-createdBy');

    res.json(coupons);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Validate and apply coupon
// @route   POST /api/coupons/validate
// @access  Private
export const validateCoupon = async (req, res) => {
  try {
    const { code, bookingAmount, listingId } = req.body;

    if (!code || !bookingAmount) {
      return res.status(400).json({ message: 'Code and booking amount are required' });
    }

    const coupon = await Coupon.findOne({ 
      code: code.toUpperCase(),
      isActive: true
    });

    if (!coupon) {
      return res.status(404).json({ message: 'Invalid coupon code' });
    }

    // Check validity dates
    const now = new Date();
    if (now < coupon.validFrom || now > coupon.validUntil) {
      return res.status(400).json({ message: 'Coupon has expired or not yet valid' });
    }

    // Check usage limit
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({ message: 'Coupon usage limit reached' });
    }

    // Check per-user limit
    const userUsageCount = await CouponUsage.countDocuments({
      coupon: coupon._id,
      user: req.user._id
    });

    if (userUsageCount >= coupon.perUserLimit) {
      return res.status(400).json({ 
        message: `You have already used this coupon ${coupon.perUserLimit} time(s)` 
      });
    }

    // Check minimum booking amount
    if (bookingAmount < coupon.minBookingAmount) {
      return res.status(400).json({ 
        message: `Minimum booking amount of ₹${coupon.minBookingAmount} required` 
      });
    }

    // Check applicable listing type
    if (coupon.applicableFor !== 'all' && listingId) {
      const listing = await Listing.findById(listingId);
      if (listing && listing.type !== coupon.applicableFor) {
        return res.status(400).json({ 
          message: `This coupon is only valid for ${coupon.applicableFor} bookings` 
        });
      }
    }

    // Calculate discount
    let discountAmount = 0;
    if (coupon.discountType === 'percentage') {
      discountAmount = (bookingAmount * coupon.discountValue) / 100;
      if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
        discountAmount = coupon.maxDiscount;
      }
    } else {
      discountAmount = coupon.discountValue;
    }

    const finalAmount = Math.max(0, bookingAmount - discountAmount);

    res.json({
      valid: true,
      coupon: {
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue
      },
      originalAmount: bookingAmount,
      discountAmount: Math.round(discountAmount),
      finalAmount: Math.round(finalAmount),
      savings: Math.round(discountAmount)
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update coupon
// @route   PUT /api/coupons/:id
// @access  Private (Admin)
export const updateCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }

    res.json(coupon);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete coupon
// @route   DELETE /api/coupons/:id
// @access  Private (Admin)
export const deleteCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);

    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }

    await coupon.deleteOne();
    res.json({ message: 'Coupon deleted' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get coupon usage stats
// @route   GET /api/coupons/:id/stats
// @access  Private (Admin)
export const getCouponStats = async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);

    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }

    const usages = await CouponUsage.find({ coupon: req.params.id })
      .populate('user', 'name email')
      .populate('booking', 'startDate endDate');

    const totalDiscount = usages.reduce((sum, u) => sum + u.discountAmount, 0);
    const totalRevenue = usages.reduce((sum, u) => sum + u.finalAmount, 0);

    res.json({
      coupon,
      stats: {
        totalUsages: usages.length,
        totalDiscount,
        totalRevenue,
        averageDiscount: usages.length > 0 ? totalDiscount / usages.length : 0
      },
      recentUsages: usages.slice(0, 10)
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
