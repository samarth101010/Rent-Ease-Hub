import Chat from '../models/Chat.js';
import Listing from '../models/Listing.js';
import { createNotification, notificationTemplates } from '../utils/notificationHelper.js';

// @desc    Get or create chat for a listing
// @route   POST /api/chats
// @access  Private
export const getOrCreateChat = async (req, res) => {
  try {
    const { listingId } = req.body;

    if (!listingId) {
      return res.status(400).json({ message: 'Listing ID is required' });
    }

    const listing = await Listing.findById(listingId).populate('owner');
    
    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    // Don't allow owner to chat with themselves
    if (listing.owner._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot chat with yourself' });
    }

    // Check if chat already exists
    let chat = await Chat.findOne({
      listing: listingId,
      participants: { $all: [req.user._id, listing.owner._id] }
    }).populate('participants', 'name email avatar');

    if (!chat) {
      // Create new chat
      chat = await Chat.create({
        listing: listingId,
        participants: [req.user._id, listing.owner._id],
        messages: []
      });
      
      await chat.populate('participants', 'name email avatar');
    }

    res.json(chat);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all user chats
// @route   GET /api/chats
// @access  Private
export const getUserChats = async (req, res) => {
  try {
    const chats = await Chat.find({
      participants: req.user._id
    })
      .populate('participants', 'name email avatar')
      .populate('listing', 'title images type')
      .sort('-lastMessageAt');

    res.json(chats);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get single chat with messages
// @route   GET /api/chats/:id
// @access  Private
export const getChatById = async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.id)
      .populate('participants', 'name email avatar')
      .populate('listing', 'title images type price owner')
      .populate('messages.sender', 'name avatar');

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Check if user is participant
    const isParticipant = chat.participants.some(
      p => p._id.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Mark messages as read
    chat.messages.forEach(msg => {
      if (msg.sender._id.toString() !== req.user._id.toString()) {
        msg.read = true;
      }
    });
    await chat.save();

    res.json(chat);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Send message in chat
// @route   POST /api/chats/:id/messages
// @access  Private
export const sendMessage = async (req, res) => {
  try {
    const { content, attachments } = req.body;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ message: 'Message content is required' });
    }

    const chat = await Chat.findById(req.params.id)
      .populate('participants', 'name email avatar');

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Check if user is participant
    const isParticipant = chat.participants.some(
      p => p._id.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Add message
    const message = {
      sender: req.user._id,
      content: content.trim(),
      attachments: attachments || [],
      read: false
    };

    chat.messages.push(message);
    chat.lastMessage = content.trim().substring(0, 100);
    chat.lastMessageAt = new Date();
    await chat.save();

    // Notify other participant
    const recipient = chat.participants.find(
      p => p._id.toString() !== req.user._id.toString()
    );

    await createNotification({
      user: recipient._id,
      type: 'message',
      title: 'New Message',
      message: `${req.user.name} sent you a message`,
      link: `/chats/${chat._id}`
    });

    // Populate sender info
    await chat.populate('messages.sender', 'name avatar');

    res.json(chat);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get unread message count
// @route   GET /api/chats/unread/count
// @access  Private
export const getUnreadCount = async (req, res) => {
  try {
    const chats = await Chat.find({
      participants: req.user._id
    });

    let unreadCount = 0;
    chats.forEach(chat => {
      chat.messages.forEach(msg => {
        if (msg.sender.toString() !== req.user._id.toString() && !msg.read) {
          unreadCount++;
        }
      });
    });

    res.json({ unreadCount });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
