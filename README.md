# 🏠 Easy Rent Hub - Complete Rental Platform

A full-stack rental platform for properties and vehicles with 16+ premium features including real-time chat, analytics, referral system, and more.

![Version](https://img.shields.io/badge/version-3.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Node](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen.svg)

---

## 📋 Table of Contents
- [Features](#-features)
- [Quick Start](#-quick-start)
- [Test Accounts](#-test-accounts)
- [Tech Stack](#️-tech-stack)
- [Project Structure](#-project-structure)
- [API Endpoints](#-api-endpoints)
- [Security](#-security)
- [Deployment](#-deployment)
- [GitHub Upload](#-github-upload)

---

## ✨ Features

### Core Features
- 🔐 **Authentication & Authorization** - JWT-based with role management (customer, owner, admin)
- 🏠 **Listings Management** - Create, edit, delete properties and vehicles with images
- 📅 **Smart Booking System** - Automatic conflict detection prevents double bookings
- 💬 **Real-time Chat** - Direct messaging between customers and owners
- 📊 **Analytics Dashboard** - Revenue tracking, booking trends, and performance metrics
- 💳 **Payment Integration** - Razorpay payment gateway with verification

### Premium Features
- 🎁 **Referral System** - Earn ₹500 per referral, friend gets ₹300
- 🎟️ **Coupon System** - Create discount codes with usage limits
- 💰 **Wallet Integration** - Store and use credits for bookings
- 💾 **Saved Searches** - Save filters and get notifications
- ⭐ **Reviews & Ratings** - User feedback with 5-star ratings
- 🔔 **Notifications** - Real-time alerts for bookings, messages, payments
- 🚨 **Price Alerts** - Get notified when prices drop
- ❤️ **Favorites** - Save favorite listings
- 📤 **File Upload** - Cloudinary integration for images
- 👥 **User Management** - Admin panel for user control

---

## 🚀 Quick Start

### Prerequisites
- Node.js >= 16.0.0
- MongoDB (local or Atlas)
- npm or yarn

### Installation

**1. Clone the repository**
```bash
git clone https://github.com/yourusername/easy-rent-hub.git
cd easy-rent-hub
```

**2. Install backend dependencies**
```bash
cd backend
npm install
```

**3. Install frontend dependencies**
```bash
cd ../frontend
npm install
```

**4. Set up environment variables**

Create `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/rentease
JWT_SECRET=your_secure_jwt_secret_here_min_32_chars
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:8080

# Optional: For production features
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_RAZORPAY_KEY_ID=your_razorpay_key
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

**5. Seed the database with sample data**
```bash
cd backend
node seedData.js
```

**6. Start the servers**

Backend (Terminal 1):
```bash
cd backend
npm start
```

Frontend (Terminal 2):
```bash
cd frontend
npm run dev
```

**7. Access the application**
- **Frontend:** http://localhost:8080
- **Backend API:** http://localhost:5000
- **API Health:** http://localhost:5000/api/health

---

## 🔑 Test Accounts

After running `seedData.js`, use these accounts:

| Role | Email | Password | Description |
|------|-------|----------|-------------|
| **Owner** | owner@rentease.com | Owner@123 | Create listings, manage bookings, view analytics |
| **Customer** | customer@rentease.com | Customer@123 | Browse, book, review, use referrals |
| **Admin** | admin@rentease.com | Admin@123 | Full platform control, create coupons |

**Password Requirements:** Minimum 8 characters

---

## 🛠️ Tech Stack

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT + bcrypt
- **File Upload:** Cloudinary
- **Payments:** Razorpay
- **Email:** Nodemailer
- **Security:** Helmet, express-rate-limit, express-validator, express-mongo-sanitize

### Frontend
- **Framework:** React 18 + TypeScript
- **Build Tool:** Vite
- **Styling:** TailwindCSS
- **UI Components:** Shadcn UI
- **State Management:** React Context API
- **HTTP Client:** Axios
- **Routing:** React Router v6
- **Internationalization:** i18next

---

## 📁 Project Structure

```
easy-rent-hub/
├── backend/
│   ├── config/
│   │   ├── cloudinary.js      # Cloudinary configuration
│   │   ├── db.js               # MongoDB connection
│   │   └── email.js            # Email configuration
│   ├── controllers/
│   │   ├── authController.js   # Authentication logic
│   │   ├── bookingController.js
│   │   ├── listingController.js
│   │   ├── chatController.js
│   │   ├── analyticsController.js
│   │   ├── referralController.js
│   │   ├── couponController.js
│   │   └── ...
│   ├── middleware/
│   │   ├── authMiddleware.js   # JWT verification
│   │   ├── errorMiddleware.js
│   │   ├── rateLimiter.js
│   │   └── validation.js       # Input validation
│   ├── models/
│   │   ├── User.js
│   │   ├── Listing.js
│   │   ├── Booking.js
│   │   ├── Chat.js
│   │   ├── Referral.js
│   │   ├── Coupon.js
│   │   └── ...
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── listingRoutes.js
│   │   ├── bookingRoutes.js
│   │   └── ...
│   ├── utils/
│   │   ├── generateToken.js
│   │   └── notificationHelper.js
│   ├── seedData.js             # Database seeder
│   └── server.js               # Entry point
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/             # Shadcn components
│   │   │   ├── dashboard/      # Dashboard components
│   │   │   └── ...
│   │   ├── context/
│   │   │   └── AuthContext.tsx
│   │   ├── pages/
│   │   │   ├── Index.tsx       # Home page
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   ├── Listings.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   └── ...
│   │   ├── services/
│   │   │   └── api.ts          # API service
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── index.html
├── .gitignore
└── README.md
```

---

## 🌐 API Endpoints

### Authentication
```
POST   /api/auth/register              Register new user
POST   /api/auth/login                 Login user
GET    /api/auth/me                    Get current user
POST   /api/auth/forgot-password       Request password reset
POST   /api/auth/reset-password/:token Reset password
PUT    /api/auth/change-password       Change password
```

### Listings
```
GET    /api/listings                   Get all listings (paginated)
GET    /api/listings/:id               Get single listing
POST   /api/listings                   Create listing (owner/admin)
PUT    /api/listings/:id               Update listing
DELETE /api/listings/:id               Delete listing
GET    /api/listings/my-listings       Get owner's listings
```

### Bookings
```
POST   /api/bookings                   Create booking (with conflict check)
GET    /api/bookings/my-bookings       Get user's bookings
GET    /api/bookings/:id               Get booking details
PATCH  /api/bookings/:id/status        Update booking status
DELETE /api/bookings/:id               Cancel booking
```

### Chat
```
POST   /api/chats                      Create or get chat
GET    /api/chats                      Get all user chats
GET    /api/chats/:id                  Get chat with messages
POST   /api/chats/:id/messages         Send message
GET    /api/chats/unread/count         Get unread count
```

### Analytics
```
GET    /api/analytics/owner            Owner analytics (revenue, trends)
GET    /api/analytics/admin            Admin analytics (platform stats)
GET    /api/analytics/listing/:id      Listing performance
```

### Referrals
```
POST   /api/referrals/generate         Generate referral code
GET    /api/referrals/stats            Get referral statistics
POST   /api/referrals/apply            Apply referral code
GET    /api/referrals/leaderboard      Public leaderboard
```

### Coupons
```
GET    /api/coupons/active             Get active coupons
POST   /api/coupons/validate           Validate coupon
POST   /api/coupons                    Create coupon (admin)
GET    /api/coupons                    Get all coupons (admin)
PUT    /api/coupons/:id                Update coupon (admin)
DELETE /api/coupons/:id                Delete coupon (admin)
```

### Other Endpoints
- Reviews: `/api/reviews`
- Favorites: `/api/favorites`
- Notifications: `/api/notifications`
- Price Alerts: `/api/price-alerts`
- Saved Searches: `/api/saved-searches`
- Payments: `/api/payments`
- Users: `/api/users`

**Total:** 50+ API endpoints

---

## 🔒 Security

### Implemented Security Features
- ✅ JWT token authentication with secure secrets
- ✅ Password hashing using bcrypt (10 rounds)
- ✅ Rate limiting (100 req/15min general, 5 req/15min auth)
- ✅ Input validation using express-validator
- ✅ MongoDB injection prevention
- ✅ XSS protection
- ✅ Account locking after 5 failed login attempts
- ✅ CORS configuration
- ✅ Helmet security headers
- ✅ HTTP parameter pollution prevention

### Best Practices
- Environment variables for sensitive data
- Password minimum 8 characters
- JWT tokens expire after 7 days
- Secure cookie handling
- Error messages don't leak sensitive info

---

## 🚀 Deployment

### Backend (Heroku/Railway/Render)

1. **Set environment variables** in platform dashboard
2. **Deploy using Git:**
```bash
git push heroku main
```
3. **Run database seeder:**
```bash
heroku run node backend/seedData.js
```

### Frontend (Vercel/Netlify)

1. **Build the project:**
```bash
cd frontend
npm run build
```
2. **Deploy the `dist` folder**
3. **Set environment variables:**
   - `VITE_API_URL` = your backend URL

### Database (MongoDB Atlas)

1. Create cluster on MongoDB Atlas
2. Get connection string
3. Update `MONGODB_URI` in backend .env
4. Whitelist deployment server IP

---

## 📤 GitHub Upload

### Pre-Upload Checklist
- [x] All code tested and working
- [x] .gitignore configured
- [x] No .env files in repo
- [x] README.md complete
- [x] No node_modules committed

### Upload Steps

**1. Initialize Git**
```bash
cd easy-rent-hub
git init
```

**2. Add files**
```bash
git add .
```

**3. Commit**
```bash
git commit -m "Initial commit: Complete rental platform v3.0.0"
```

**4. Create GitHub repository**
- Go to github.com → New repository
- Name: `easy-rent-hub`
- Description: "Full-stack rental platform with 16+ features"
- Public/Private as needed
- Don't initialize with README

**5. Push to GitHub**
```bash
git remote add origin https://github.com/yourusername/easy-rent-hub.git
git branch -M main
git push -u origin main
```

### Recommended GitHub Topics
`nodejs` `express` `mongodb` `react` `typescript` `rental-platform` `real-time-chat` `payment-gateway` `analytics` `referral-system`

---

## 🎯 Key Features Explained

### Booking Conflict Detection
Automatically checks for overlapping dates before confirming bookings. Prevents double bookings by querying existing reservations.

### Referral System
- User generates unique 8-character code
- Friend signs up with code
- Referrer gets ₹500, friend gets ₹300
- Credits stored in wallet
- Public leaderboard for top referrers

### Coupon System
Admins create coupons with:
- Percentage or fixed discounts
- Maximum discount caps
- Usage limits (total and per user)
- Validity date ranges
- Minimum booking amounts
- Type restrictions (house/vehicle/all)

### Analytics Dashboard
**Owner Analytics:**
- Total bookings and revenue
- Monthly trends (6 months)
- Top performing listings
- Average rating
- Booking status breakdown

**Admin Analytics:**
- Platform-wide statistics
- Revenue and platform fees
- Daily booking trends
- Category breakdown
- Pending approvals

---

## 📊 Database Models

15 MongoDB collections:
- User, Listing, Booking, Review, Favorite
- Notification, Payment, PriceAlert, Chat
- SavedSearch, Referral, Coupon, CouponUsage

All models include:
- Timestamps (createdAt, updatedAt)
- Proper indexes for performance
- Validation rules
- Relationships with populate

---

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📝 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

**Your Name**
- GitHub: [@yourusername](https://github.com/yourusername)
- Email: your.email@example.com

---

## 🙏 Acknowledgments

- [Shadcn UI](https://ui.shadcn.com/) for beautiful components
- [Unsplash](https://unsplash.com/) for images
- All open-source contributors

---

## 📞 Support

For issues and questions:
- Open an issue on GitHub
- Email: support@example.com

---

**Made with ❤️ for the rental community**

**Version:** 3.0.0 | **Status:** ✅ Production Ready
