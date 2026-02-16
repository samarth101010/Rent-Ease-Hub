import { body, validationResult } from 'express-validator';

// Validation error handler
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

// Auth validations
export const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
  body('phone').optional().trim(),
  body('role').optional().isIn(['customer', 'owner']).withMessage('Invalid role')
];

export const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
];

export const forgotPasswordValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required')
];

export const resetPasswordValidation = [
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
];

export const changePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 8 })
    .withMessage('New password must be at least 8 characters')
];

// Listing validations
export const createListingValidation = [
  body('title').trim().notEmpty().withMessage('Title is required')
    .isLength({ max: 200 }).withMessage('Title must be less than 200 characters'),
  body('description').trim().notEmpty().withMessage('Description is required')
    .isLength({ min: 50 }).withMessage('Description must be at least 50 characters'),
  body('type').isIn(['house', 'vehicle']).withMessage('Type must be house or vehicle'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('priceUnit').isIn(['night', 'day', 'hour', 'month']).withMessage('Invalid price unit'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('images').isArray({ min: 1 }).withMessage('At least one image is required'),
  body('features').isArray().withMessage('Features must be an array')
];

export const updateListingValidation = [
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty')
    .isLength({ max: 200 }).withMessage('Title must be less than 200 characters'),
  body('description').optional().trim().notEmpty().withMessage('Description cannot be empty')
    .isLength({ min: 50 }).withMessage('Description must be at least 50 characters'),
  body('type').optional().isIn(['house', 'vehicle']).withMessage('Type must be house or vehicle'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('priceUnit').optional().isIn(['night', 'day', 'hour', 'month']).withMessage('Invalid price unit')
];

// Booking validations
export const createBookingValidation = [
  body('listing').isMongoId().withMessage('Valid listing ID is required'),
  body('startDate').isISO8601().withMessage('Valid start date is required'),
  body('endDate').isISO8601().withMessage('Valid end date is required'),
  body('totalPrice').isFloat({ min: 0 }).withMessage('Total price must be a positive number'),
  body('notes').optional().trim().isLength({ max: 500 }).withMessage('Notes must be less than 500 characters')
];

// Review validations
export const createReviewValidation = [
  body('listing').isMongoId().withMessage('Valid listing ID is required'),
  body('booking').isMongoId().withMessage('Valid booking ID is required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').trim().notEmpty().withMessage('Comment is required')
    .isLength({ min: 10, max: 1000 }).withMessage('Comment must be between 10 and 1000 characters')
];

// Payment validations
export const createPaymentValidation = [
  body('booking').isMongoId().withMessage('Valid booking ID is required'),
  body('amount').isFloat({ min: 0 }).withMessage('Amount must be a positive number'),
  body('paymentMethod').isIn(['razorpay', 'card', 'upi', 'netbanking']).withMessage('Invalid payment method')
];
