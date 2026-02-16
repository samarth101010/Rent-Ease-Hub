import nodemailer from 'nodemailer';

// Create reusable transporter
const createTransporter = () => {
  // For development, use Ethereal (fake SMTP)
  // For production, use real SMTP (Gmail, SendGrid, etc.)
  
  if (process.env.NODE_ENV === 'production' && process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  
  // Development: Use Gmail or Ethereal
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    return nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS, // Use App Password for Gmail
      },
    });
  }
  
  // Fallback: Console logging
  return {
    sendMail: async (mailOptions) => {
      console.log('📧 Email would be sent:');
      console.log('To:', mailOptions.to);
      console.log('Subject:', mailOptions.subject);
      console.log('Content:', mailOptions.text || mailOptions.html);
      return { messageId: 'console-' + Date.now() };
    }
  };
};

export const transporter = createTransporter();

// Email templates
export const emailTemplates = {
  // Welcome email
  welcome: (name) => ({
    subject: '🎉 Welcome to RentEase!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
          <h1 style="color: white; margin: 0;">Welcome to RentEase!</h1>
        </div>
        <div style="padding: 30px; background: #f9fafb;">
          <h2 style="color: #333;">Hi ${name}! 👋</h2>
          <p style="color: #666; line-height: 1.6;">
            Thank you for joining RentEase - your trusted platform for house and vehicle rentals.
          </p>
          <p style="color: #666; line-height: 1.6;">
            You can now browse thousands of verified listings, book instantly, and enjoy a seamless rental experience.
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:8080'}/listings" 
               style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Browse Listings
            </a>
          </div>
          <p style="color: #999; font-size: 12px; margin-top: 30px;">
            If you have any questions, reply to this email or contact our support team.
          </p>
        </div>
      </div>
    `,
    text: `Hi ${name}! Welcome to RentEase. Start browsing listings at ${process.env.FRONTEND_URL || 'http://localhost:8080'}/listings`
  }),

  // Booking confirmation
  bookingConfirmation: (booking, listing, user) => ({
    subject: `✅ Booking Confirmed - ${listing.title}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #10b981; padding: 30px; text-align: center;">
          <h1 style="color: white; margin: 0;">Booking Confirmed! ✅</h1>
        </div>
        <div style="padding: 30px; background: #f9fafb;">
          <h2 style="color: #333;">Hi ${user.name}!</h2>
          <p style="color: #666;">Your booking has been confirmed. Here are the details:</p>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #667eea; margin-top: 0;">${listing.title}</h3>
            <p style="color: #666; margin: 5px 0;"><strong>Location:</strong> ${listing.location}</p>
            <p style="color: #666; margin: 5px 0;"><strong>Check-in:</strong> ${new Date(booking.startDate).toLocaleDateString()}</p>
            <p style="color: #666; margin: 5px 0;"><strong>Check-out:</strong> ${new Date(booking.endDate).toLocaleDateString()}</p>
            <p style="color: #666; margin: 5px 0;"><strong>Total Amount:</strong> ₹${booking.totalPrice}</p>
            <p style="color: #666; margin: 5px 0;"><strong>Booking ID:</strong> ${booking._id}</p>
            <p style="color: #666; margin: 5px 0;"><strong>Payment Status:</strong> <span style="color: #10b981;">Paid</span></p>
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:8080'}/dashboard" 
               style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
              View Booking Details
            </a>
          </div>

          <div style="background: #fef3c7; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="color: #92400e; margin: 0; font-size: 14px;">
              <strong>Important:</strong> Please save this email for your records. You may need to show this confirmation at check-in.
            </p>
          </div>
        </div>
      </div>
    `,
    text: `Booking Confirmed! ${listing.title} from ${new Date(booking.startDate).toLocaleDateString()} to ${new Date(booking.endDate).toLocaleDateString()}. Total: ₹${booking.totalPrice}. Booking ID: ${booking._id}`
  }),

  // Password reset
  passwordReset: (name, resetToken) => ({
    subject: '🔐 Reset Your Password - RentEase',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #ef4444; padding: 30px; text-align: center;">
          <h1 style="color: white; margin: 0;">Password Reset Request</h1>
        </div>
        <div style="padding: 30px; background: #f9fafb;">
          <h2 style="color: #333;">Hi ${name}!</h2>
          <p style="color: #666; line-height: 1.6;">
            You requested to reset your password. Click the button below to create a new password:
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:8080'}/reset-password/${resetToken}" 
               style="background: #ef4444; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Reset Password
            </a>
          </div>
          <p style="color: #666; line-height: 1.6;">
            This link will expire in 1 hour for security reasons.
          </p>
          <div style="background: #fee2e2; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="color: #991b1b; margin: 0; font-size: 14px;">
              <strong>Security Notice:</strong> If you didn't request this, please ignore this email. Your password won't be changed.
            </p>
          </div>
        </div>
      </div>
    `,
    text: `Reset your password: ${process.env.FRONTEND_URL || 'http://localhost:8080'}/reset-password/${resetToken}`
  }),

  // Email verification
  emailVerification: (name, verificationToken) => ({
    subject: '📧 Verify Your Email - RentEase',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #3b82f6; padding: 30px; text-align: center;">
          <h1 style="color: white; margin: 0;">Verify Your Email</h1>
        </div>
        <div style="padding: 30px; background: #f9fafb;">
          <h2 style="color: #333;">Hi ${name}!</h2>
          <p style="color: #666; line-height: 1.6;">
            Please verify your email address to complete your registration and unlock all features.
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:8080'}/verify-email/${verificationToken}" 
               style="background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Verify Email
            </a>
          </div>
          <p style="color: #999; font-size: 12px;">
            This link will expire in 24 hours.
          </p>
        </div>
      </div>
    `,
    text: `Verify your email: ${process.env.FRONTEND_URL || 'http://localhost:8080'}/verify-email/${verificationToken}`
  }),

  // Booking cancelled
  bookingCancelled: (booking, listing, user) => ({
    subject: `❌ Booking Cancelled - ${listing.title}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #ef4444; padding: 30px; text-align: center;">
          <h1 style="color: white; margin: 0;">Booking Cancelled</h1>
        </div>
        <div style="padding: 30px; background: #f9fafb;">
          <h2 style="color: #333;">Hi ${user.name}!</h2>
          <p style="color: #666;">Your booking has been cancelled:</p>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #667eea; margin-top: 0;">${listing.title}</h3>
            <p style="color: #666; margin: 5px 0;"><strong>Booking ID:</strong> ${booking._id}</p>
            <p style="color: #666; margin: 5px 0;"><strong>Amount:</strong> ₹${booking.totalPrice}</p>
          </div>

          <p style="color: #666;">
            If payment was made, refund will be processed within 5-7 business days.
          </p>
        </div>
      </div>
    `,
    text: `Booking cancelled: ${listing.title}. Booking ID: ${booking._id}. Refund will be processed if applicable.`
  }),

  // New review notification (for owner)
  newReview: (listing, review, reviewer) => ({
    subject: `⭐ New Review on ${listing.title}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #f59e0b; padding: 30px; text-align: center;">
          <h1 style="color: white; margin: 0;">New Review Received! ⭐</h1>
        </div>
        <div style="padding: 30px; background: #f9fafb;">
          <p style="color: #666;">You received a new review on your listing:</p>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #667eea; margin-top: 0;">${listing.title}</h3>
            <p style="color: #f59e0b; font-size: 20px; margin: 10px 0;">${'⭐'.repeat(review.rating)}</p>
            <p style="color: #666; font-style: italic;">"${review.comment}"</p>
            <p style="color: #999; font-size: 14px; margin-top: 15px;">- ${reviewer.name}</p>
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:8080'}/listing/${listing._id}" 
               style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
              View Listing
            </a>
          </div>
        </div>
      </div>
    `,
    text: `New ${review.rating}-star review on ${listing.title}: "${review.comment}" - ${reviewer.name}`
  })
};

// Send email function
export const sendEmail = async (to, template) => {
  try {
    const mailOptions = {
      from: `"RentEase" <${process.env.EMAIL_FROM || 'noreply@rentease.com'}>`,
      to,
      subject: template.subject,
      text: template.text,
      html: template.html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('❌ Email error:', error);
    throw error;
  }
};
