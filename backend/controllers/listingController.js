import Listing from '../models/Listing.js';

// @desc    Get all listings with filters
// @route   GET /api/listings
// @access  Public
export const getListings = async (req, res) => {
  try {
    const { type, location, minPrice, maxPrice, available, category, status, page = 1, limit = 20 } = req.query;
    
    let query = {};
    
    if (type) query.type = type;
    if (location) query.location = { $regex: location, $options: 'i' };
    if (category) query.category = category;
    if (available !== undefined) query.available = available === 'true';
    
    // Only show approved listings to non-admin users
    if (!req.user || req.user.role !== 'admin') {
      query.status = 'approved';
    } else if (status) {
      query.status = status;
    }
    
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Pagination
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const total = await Listing.countDocuments(query);
    const listings = await Listing.find(query)
      .populate('owner', 'name email phone')
      .sort('-createdAt')
      .skip(skip)
      .limit(limitNum);

    console.log(`Found ${listings.length} listings (page ${pageNum} of ${Math.ceil(total / limitNum)})`);
    
    res.json({
      listings,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error('Error fetching listings:', error);
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get single listing
// @route   GET /api/listings/:id
// @access  Public
export const getListingById = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).populate('owner', 'name email phone');
    
    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }
    
    res.json(listing);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Create new listing
// @route   POST /api/listings
// @access  Private (Owner/Admin)
export const createListing = async (req, res) => {
  try {
    console.log('=== CREATE LISTING REQUEST ===');
    console.log('User:', req.user?.email, 'Role:', req.user?.role);
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    
    const listingData = {
      ...req.body,
      owner: req.user._id
    };
    
    // Auto-approve if admin creates the listing
    if (req.user.role === 'admin') {
      listingData.status = 'approved';
      console.log('Admin user - auto-approving listing');
    } else {
      console.log('Non-admin user - listing will be pending');
    }
    
    console.log('Creating listing with data:', JSON.stringify(listingData, null, 2));
    const listing = await Listing.create(listingData);
    console.log('✅ Listing created successfully:', listing._id);
    
    res.status(201).json(listing);
  } catch (error) {
    console.error('❌ Error creating listing:', error);
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update listing
// @route   PUT /api/listings/:id
// @access  Private (Owner/Admin)
export const updateListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    
    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }
    
    // Check ownership
    if (listing.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this listing' });
    }
    
    const updatedListing = await Listing.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    res.json(updatedListing);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete listing
// @route   DELETE /api/listings/:id
// @access  Private (Owner/Admin)
export const deleteListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    
    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }
    
    // Check ownership
    if (listing.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this listing' });
    }
    
    await listing.deleteOne();
    res.json({ message: 'Listing removed' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get owner's listings
// @route   GET /api/listings/my-listings
// @access  Private (Owner)
export const getMyListings = async (req, res) => {
  try {
    const listings = await Listing.find({ owner: req.user._id });
    res.json(listings);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Approve/Reject listing
// @route   PATCH /api/listings/:id/status
// @access  Private (Admin)
export const updateListingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const listing = await Listing.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    
    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }
    
    res.json(listing);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
