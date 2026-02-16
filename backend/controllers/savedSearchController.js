import SavedSearch from '../models/SavedSearch.js';

// @desc    Create saved search
// @route   POST /api/saved-searches
// @access  Private
export const createSavedSearch = async (req, res) => {
  try {
    const { name, filters, notifyOnNewListings } = req.body;

    if (!name || !filters) {
      return res.status(400).json({ message: 'Name and filters are required' });
    }

    const savedSearch = await SavedSearch.create({
      user: req.user._id,
      name,
      filters,
      notifyOnNewListings: notifyOnNewListings || false
    });

    res.status(201).json(savedSearch);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get user's saved searches
// @route   GET /api/saved-searches
// @access  Private
export const getSavedSearches = async (req, res) => {
  try {
    const savedSearches = await SavedSearch.find({ user: req.user._id })
      .sort('-createdAt');

    res.json(savedSearches);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update saved search
// @route   PUT /api/saved-searches/:id
// @access  Private
export const updateSavedSearch = async (req, res) => {
  try {
    const savedSearch = await SavedSearch.findById(req.params.id);

    if (!savedSearch) {
      return res.status(404).json({ message: 'Saved search not found' });
    }

    if (savedSearch.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const updated = await SavedSearch.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete saved search
// @route   DELETE /api/saved-searches/:id
// @access  Private
export const deleteSavedSearch = async (req, res) => {
  try {
    const savedSearch = await SavedSearch.findById(req.params.id);

    if (!savedSearch) {
      return res.status(404).json({ message: 'Saved search not found' });
    }

    if (savedSearch.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await savedSearch.deleteOne();
    res.json({ message: 'Saved search deleted' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
