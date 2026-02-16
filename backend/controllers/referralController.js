import Referral from '../models/Referral.js';
import User from '../models/User.js';
import crypto from 'crypto';

// @desc    Generate referral code
// @route   POST /api/referrals/generate
// @access  Private
export const generateReferralCode = async (req, res) => {
  try {
    // Check if user already has a code
    let referral = await Referral.findOne({ referrer: req.user._id, referred: null });

    if (referral) {
      return res.json({ code: referral.code });
    }

    // Generate unique code
    let code;
    let isUnique = false;
    
    while (!isUnique) {
      code = crypto.randomBytes(4).toString('hex').toUpperCase();
      const existing = await Referral.findOne({ code });
      if (!existing) isUnique = true;
    }

    referral = await Referral.create({
      referrer: req.user._id,
      code
    });

    res.json({ code: referral.code });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get user's referral stats
// @route   GET /api/referrals/stats
// @access  Private
export const getReferralStats = async (req, res) => {
  try {
    const referrals = await Referral.find({ referrer: req.user._id })
      .populate('referred', 'name email createdAt');

    const stats = {
      totalReferrals: referrals.filter(r => r.referred).length,
      pendingReferrals: referrals.filter(r => r.status === 'pending' && r.referred).length,
      completedReferrals: referrals.filter(r => r.status === 'completed').length,
      totalRewards: referrals.reduce((sum, r) => sum + r.reward, 0),
      referralCode: referrals[0]?.code || null,
      referrals: referrals.filter(r => r.referred)
    };

    res.json(stats);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Apply referral code
// @route   POST /api/referrals/apply
// @access  Private
export const applyReferralCode = async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({ message: 'Referral code is required' });
    }

    // Check if user already used a referral
    const existingReferral = await Referral.findOne({ referred: req.user._id });
    if (existingReferral) {
      return res.status(400).json({ message: 'You have already used a referral code' });
    }

    // Find referral
    const referral = await Referral.findOne({ code: code.toUpperCase() });

    if (!referral) {
      return res.status(404).json({ message: 'Invalid referral code' });
    }

    // Can't refer yourself
    if (referral.referrer.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot use your own referral code' });
    }

    // Check if code already used
    if (referral.referred) {
      return res.status(400).json({ message: 'This referral code has already been used' });
    }

    // Apply referral
    referral.referred = req.user._id;
    referral.status = 'completed';
    referral.reward = 500; // ₹500 credit
    referral.completedAt = new Date();
    await referral.save();

    // Add credit to both users
    await User.findByIdAndUpdate(referral.referrer, {
      $inc: { walletBalance: 500 }
    });

    await User.findByIdAndUpdate(req.user._id, {
      $inc: { walletBalance: 300 }
    });

    res.json({ 
      message: 'Referral code applied successfully! You received ₹300 credit.',
      reward: 300
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get referral leaderboard
// @route   GET /api/referrals/leaderboard
// @access  Public
export const getReferralLeaderboard = async (req, res) => {
  try {
    const leaderboard = await Referral.aggregate([
      { $match: { status: { $in: ['completed', 'rewarded'] } } },
      {
        $group: {
          _id: '$referrer',
          totalReferrals: { $sum: 1 },
          totalRewards: { $sum: '$reward' }
        }
      },
      { $sort: { totalReferrals: -1 } },
      { $limit: 10 }
    ]);

    await User.populate(leaderboard, { 
      path: '_id', 
      select: 'name avatar' 
    });

    res.json(leaderboard);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
