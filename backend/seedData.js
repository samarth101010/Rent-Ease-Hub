import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Listing from './models/Listing.js';

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');

    // Clear existing data
    await User.deleteMany({});
    await Listing.deleteMany({});
    console.log('Cleared existing data');

    // Create users
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@rentease.com',
      password: 'Admin@123',
      role: 'admin',
      phone: '1234567890'
    });

    const ownerUser = await User.create({
      name: 'John Owner',
      email: 'owner@rentease.com',
      password: 'Owner@123',
      role: 'owner',
      phone: '9876543210'
    });

    const customerUser = await User.create({
      name: 'Jane Customer',
      email: 'customer@rentease.com',
      password: 'Customer@123',
      role: 'customer',
      phone: '5555555555'
    });

    console.log('Users created');

    // Create sample listings with Indian locations and prices in INR
    const listings = [
      {
        title: 'Luxury Apartment in Bandra West',
        description: 'Spacious 2BHK apartment in prime Bandra location with Arabian Sea view. Fully furnished with Italian marble flooring, modular kitchen, and premium fixtures. Located near Bandra-Worli Sea Link with easy access to restaurants, malls, and entertainment hubs. Perfect for families or working professionals seeking luxury living.',
        type: 'house',
        category: 'Apartment',
        price: 8500,
        priceUnit: 'night',
        location: 'Mumbai, Maharashtra',
        images: [
          'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
          'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800',
          'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800'
        ],
        features: ['2 BHK', 'Sea View', 'WiFi', 'Parking', 'AC', 'Modular Kitchen'],
        available: true,
        owner: ownerUser._id,
        status: 'approved',
        rating: 4.8,
        reviews: 124
      },
      {
        title: 'Premium Villa in Goa',
        description: 'Stunning Portuguese-style villa in North Goa with private infinity pool overlooking the Arabian Sea. Features 4 spacious bedrooms with attached bathrooms, open-plan living area, fully equipped modern kitchen, and lush tropical garden. Located just 5 minutes walk from Baga Beach. Includes daily housekeeping, chef on request, and complimentary breakfast. Perfect for family reunions, destination weddings, or luxury getaways.',
        type: 'house',
        category: 'Villa',
        price: 25000,
        priceUnit: 'night',
        location: 'Goa',
        images: [
          'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800',
          'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800',
          'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800'
        ],
        features: ['4 BHK', '3 Bath', 'Private Pool', 'Garden', 'Chef Available', 'Beach Access'],
        available: true,
        owner: ownerUser._id,
        status: 'approved',
        rating: 4.9,
        reviews: 89
      },
      {
        title: 'Cozy Cottage in Manali',
        description: 'Charming mountain cottage with stunning Himalayan views. Perfect for couples and small families. Includes fireplace and mountain trekking access.',
        type: 'house',
        category: 'Cottage',
        price: 12000,
        priceUnit: 'night',
        location: 'Manali, Himachal Pradesh',
        images: [
          'https://images.unsplash.com/photo-1542718610-a1d656d1884c?w=800',
          'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800'
        ],
        features: ['3 BHK', '2 Bath', 'Fireplace', 'Mountain View', 'Balcony', 'Heater'],
        available: true,
        owner: ownerUser._id,
        status: 'approved',
        rating: 4.7,
        reviews: 67
      },
      {
        title: 'Mahindra Thar - Adventure SUV',
        description: 'Brand new Mahindra Thar 2024 model perfect for road trips and off-road adventures. Powerful 2.2L diesel engine with 4WD capability. Fully insured with GPS navigation and roadside assistance. Ideal for Ladakh, Spiti Valley, and Rajasthan desert trips. Comes with roof carrier and camping gear on request.',
        type: 'vehicle',
        category: 'SUV',
        price: 6500,
        priceUnit: 'day',
        location: 'Delhi NCR',
        images: [
          'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800',
          'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800',
          'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800'
        ],
        features: ['Manual', '4WD', 'GPS', 'Bluetooth', '4 Seats', 'Diesel'],
        available: true,
        owner: ownerUser._id,
        status: 'approved',
        rating: 4.7,
        reviews: 56
      },
      {
        title: 'Tata Nexon EV - Electric SUV',
        description: 'Eco-friendly electric SUV with latest features and 312km range. Fully charged and ready for city drives. Zero emission, maximum comfort with connected car technology. Fast charging capable - 0 to 80% in 60 minutes. Perfect for daily commutes and weekend getaways.',
        type: 'vehicle',
        category: 'Electric',
        price: 4500,
        priceUnit: 'day',
        location: 'Bangalore, Karnataka',
        images: [
          'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800',
          'https://images.unsplash.com/photo-1617788138017-80ad40651399?w=800'
        ],
        features: ['Automatic', 'Electric', 'GPS', '5 Seats', 'Sunroof', 'Fast Charging'],
        available: true,
        owner: ownerUser._id,
        status: 'approved',
        rating: 4.6,
        reviews: 203
      },
      {
        title: 'Toyota Innova Crysta - 7 Seater',
        description: 'Spacious and comfortable Innova Crysta perfect for family trips and outstation travel. Well maintained 2023 model with leather interiors. Experienced driver available at additional cost. Ideal for long distance journeys with ample luggage space.',
        type: 'vehicle',
        category: 'MUV',
        price: 5500,
        priceUnit: 'day',
        location: 'Pune, Maharashtra',
        images: [
          'https://images.unsplash.com/photo-1464219789935-c2d9d9aba644?w=800',
          'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=800'
        ],
        features: ['Automatic', 'Diesel', 'GPS', '7 Seats', 'AC', 'Leather Seats'],
        available: true,
        owner: ownerUser._id,
        status: 'approved',
        rating: 4.5,
        reviews: 145
      },
      {
        title: 'Penthouse in Cyber City',
        description: 'Ultra-modern 3BHK penthouse in Gurgaon Cyber City with panoramic city views. Premium amenities include gym, swimming pool, and club house access. Smart home automation, imported fixtures, and designer interiors. Walking distance to major IT parks and metro station.',
        type: 'house',
        category: 'Penthouse',
        price: 15000,
        priceUnit: 'night',
        location: 'Gurgaon, Haryana',
        images: [
          'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
          'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800'
        ],
        features: ['3 BHK', '3 Bath', 'Gym', 'Pool', 'WiFi', 'Parking', 'Security'],
        available: true,
        owner: ownerUser._id,
        status: 'approved',
        rating: 4.9,
        reviews: 78
      },
      {
        title: 'Heritage Haveli in Jaipur',
        description: 'Traditional Rajasthani haveli converted into luxury accommodation. Experience royal living with modern comforts in the Pink City. Features intricate frescoes, antique furniture, and traditional architecture. Rooftop restaurant with city views. Cultural performances on request.',
        type: 'house',
        category: 'Haveli',
        price: 18000,
        priceUnit: 'night',
        location: 'Jaipur, Rajasthan',
        images: [
          'https://images.unsplash.com/photo-1609137144813-7d9921338f24?w=800',
          'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800'
        ],
        features: ['5 BHK', '4 Bath', 'Courtyard', 'Traditional Decor', 'Rooftop', 'AC'],
        available: true,
        owner: ownerUser._id,
        status: 'approved',
        rating: 4.8,
        reviews: 92
      },
      {
        title: 'BMW 3 Series - Luxury Sedan',
        description: 'Premium BMW 3 Series 2023 model with sporty performance and luxury comfort. Perfect for business meetings and special occasions. Features include leather seats, sunroof, premium sound system, and advanced safety features. Chauffeur service available.',
        type: 'vehicle',
        category: 'Sedan',
        price: 8500,
        priceUnit: 'day',
        location: 'Mumbai, Maharashtra',
        images: [
          'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800',
          'https://images.unsplash.com/photo-1617531653332-bd46c24f2068?w=800',
          'https://images.unsplash.com/photo-1556189250-72ba954cfc2b?w=800'
        ],
        features: ['Automatic', 'Petrol', 'Sunroof', '5 Seats', 'Leather', 'Premium Audio'],
        available: true,
        owner: ownerUser._id,
        status: 'approved',
        rating: 4.9,
        reviews: 87
      },
      {
        title: 'Maruti Swift - Compact Hatchback',
        description: 'Fuel-efficient Maruti Swift perfect for city driving and short trips. Easy to drive with excellent mileage of 22 kmpl. Well maintained 2022 model with all safety features. Ideal for solo travelers and couples.',
        type: 'vehicle',
        category: 'Hatchback',
        price: 2500,
        priceUnit: 'day',
        location: 'Chennai, Tamil Nadu',
        images: [
          'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800',
          'https://images.unsplash.com/photo-1583267746897-c5e0e6d3f524?w=800'
        ],
        features: ['Manual', 'Petrol', '5 Seats', 'AC', 'Music System', 'Airbags'],
        available: true,
        owner: ownerUser._id,
        status: 'approved',
        rating: 4.4,
        reviews: 312
      },
      {
        title: 'Royal Enfield Himalayan - Adventure Bike',
        description: 'Rugged Royal Enfield Himalayan 2023 perfect for mountain rides and adventure touring. Comes with panniers, crash guards, and touring accessories. Ideal for Leh-Ladakh, Spiti, and Northeast trips. Full insurance and breakdown assistance included.',
        type: 'vehicle',
        category: 'Motorcycle',
        price: 2000,
        priceUnit: 'day',
        location: 'Manali, Himachal Pradesh',
        images: [
          'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=800',
          'https://images.unsplash.com/photo-1609630875171-b1321377ee65?w=800'
        ],
        features: ['Manual', 'Petrol', 'ABS', 'Panniers', 'Crash Guard', 'Long Range Tank'],
        available: true,
        owner: ownerUser._id,
        status: 'approved',
        rating: 4.8,
        reviews: 156
      },
      {
        title: 'Beachfront Villa in Kerala',
        description: 'Stunning beachfront villa in Kovalam with direct beach access and infinity pool. Traditional Kerala architecture with modern amenities. 5 bedrooms with sea views, private chef, and daily housekeeping. Perfect for family vacations and destination weddings. Ayurvedic spa services available.',
        type: 'house',
        category: 'Villa',
        price: 35000,
        priceUnit: 'night',
        location: 'Kovalam, Kerala',
        images: [
          'https://images.unsplash.com/photo-1602343168117-bb8ffe3e2e9f?w=800',
          'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
          'https://images.unsplash.com/photo-1615571022219-eb45cf7faa9d?w=800'
        ],
        features: ['5 BHK', '5 Bath', 'Beach Access', 'Pool', 'Chef', 'Spa'],
        available: true,
        owner: ownerUser._id,
        status: 'approved',
        rating: 5.0,
        reviews: 43
      },
      {
        title: 'Studio Apartment in Koramangala',
        description: 'Modern studio apartment in Bangalore\'s tech hub Koramangala. Fully furnished with high-speed WiFi, work desk, and kitchenette. Perfect for business travelers and digital nomads. Walking distance to cafes, restaurants, and metro station.',
        type: 'house',
        category: 'Studio',
        price: 3500,
        priceUnit: 'night',
        location: 'Bangalore, Karnataka',
        images: [
          'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
          'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800'
        ],
        features: ['Studio', '1 Bath', 'WiFi', 'Work Desk', 'Kitchenette', 'AC'],
        available: true,
        owner: ownerUser._id,
        status: 'approved',
        rating: 4.3,
        reviews: 267
      },
      {
        title: 'Houseboat in Alleppey',
        description: 'Traditional Kerala houseboat cruise through the serene backwaters of Alleppey. Includes 2 bedrooms with attached bathrooms, living area, and open deck. Full board meals with authentic Kerala cuisine prepared by onboard chef. Overnight stay with sunset and sunrise views.',
        type: 'house',
        category: 'Houseboat',
        price: 22000,
        priceUnit: 'night',
        location: 'Alleppey, Kerala',
        images: [
          'https://images.unsplash.com/photo-1605640840605-14ac1855827b?w=800',
          'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800'
        ],
        features: ['2 BHK', '2 Bath', 'Full Board', 'Chef', 'Deck', 'Backwater View'],
        available: true,
        owner: ownerUser._id,
        status: 'approved',
        rating: 4.9,
        reviews: 178
      },
      {
        title: 'Mercedes E-Class - Executive Sedan',
        description: 'Luxurious Mercedes E-Class 2024 for corporate travel and special events. Features include massage seats, ambient lighting, premium Burmester sound system, and advanced driver assistance. Professional chauffeur included in price. Perfect for weddings and VIP transport.',
        type: 'vehicle',
        category: 'Luxury',
        price: 12000,
        priceUnit: 'day',
        location: 'Delhi NCR',
        images: [
          'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800',
          'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800',
          'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800'
        ],
        features: ['Automatic', 'Diesel', 'Chauffeur', 'Massage Seats', 'Premium Audio', 'Sunroof'],
        available: true,
        owner: ownerUser._id,
        status: 'approved',
        rating: 5.0,
        reviews: 64
      }
    ];

    await Listing.insertMany(listings);
    console.log('Sample listings created');

    console.log('\n✅ Database seeded successfully!');
    console.log('\nTest Accounts:');
    console.log('Admin: admin@rentease.com / Admin@123');
    console.log('Owner: owner@rentease.com / Owner@123');
    console.log('Customer: customer@rentease.com / Customer@123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
