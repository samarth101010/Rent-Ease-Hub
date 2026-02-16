import listingApartment from "@/assets/listing-apartment.jpg";
import listingVilla from "@/assets/listing-villa.jpg";
import listingCar1 from "@/assets/listing-car1.jpg";
import listingCar2 from "@/assets/listing-car2.jpg";

export interface Listing {
  id: string;
  title: string;
  type: "house" | "vehicle";
  category: string;
  price: number;
  priceUnit: string;
  location: string;
  image: string;
  rating: number;
  reviews: number;
  features: string[];
  available: boolean;
  owner: string;
  description: string;
}

export const listings: Listing[] = [
  {
    id: "1",
    title: "Modern Downtown Apartment",
    type: "house",
    category: "Apartment",
    price: 120,
    priceUnit: "night",
    location: "New York, NY",
    image: listingApartment,
    rating: 4.8,
    reviews: 124,
    features: ["2 Beds", "1 Bath", "WiFi", "Parking"],
    available: true,
    owner: "Sarah M.",
    description: "A stunning modern apartment in the heart of downtown with floor-to-ceiling windows and breathtaking city views.",
  },
  {
    id: "2",
    title: "Luxury Beachfront Villa",
    type: "house",
    category: "Villa",
    price: 350,
    priceUnit: "night",
    location: "Miami, FL",
    image: listingVilla,
    rating: 4.9,
    reviews: 89,
    features: ["4 Beds", "3 Bath", "Pool", "Ocean View"],
    available: true,
    owner: "James R.",
    description: "Escape to this luxurious beachfront villa with a private pool and direct ocean access.",
  },
  {
    id: "3",
    title: "Convertible Sports Car",
    type: "vehicle",
    category: "Sports",
    price: 95,
    priceUnit: "day",
    location: "Los Angeles, CA",
    image: listingCar1,
    rating: 4.7,
    reviews: 56,
    features: ["Automatic", "GPS", "Bluetooth", "2 Seats"],
    available: true,
    owner: "Mike T.",
    description: "Cruise the coast in this stunning red convertible. Perfect for weekend getaways.",
  },
  {
    id: "4",
    title: "Electric Sedan - Premium",
    type: "vehicle",
    category: "Sedan",
    price: 65,
    priceUnit: "day",
    location: "San Francisco, CA",
    image: listingCar2,
    rating: 4.6,
    reviews: 203,
    features: ["Automatic", "Electric", "GPS", "5 Seats"],
    available: true,
    owner: "Lisa K.",
    description: "Go green with this premium electric sedan. Fully charged and ready for your next adventure.",
  },
  {
    id: "5",
    title: "Cozy Mountain Cabin",
    type: "house",
    category: "Cabin",
    price: 180,
    priceUnit: "night",
    location: "Aspen, CO",
    image: listingVilla,
    rating: 4.9,
    reviews: 67,
    features: ["3 Beds", "2 Bath", "Fireplace", "Hot Tub"],
    available: false,
    owner: "David W.",
    description: "A charming mountain cabin with stunning views, perfect for a winter escape.",
  },
  {
    id: "6",
    title: "Luxury SUV - 7 Seater",
    type: "vehicle",
    category: "SUV",
    price: 110,
    priceUnit: "day",
    location: "Denver, CO",
    image: listingCar2,
    rating: 4.5,
    reviews: 145,
    features: ["Automatic", "AWD", "GPS", "7 Seats"],
    available: true,
    owner: "Anna P.",
    description: "Spacious luxury SUV ideal for family trips and adventure drives.",
  },
];
