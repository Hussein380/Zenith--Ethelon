const mongoose = require('mongoose');
const Product = require('../models/Product');
const User = require('../models/User');

require('dotenv').config();

const products = [
  {
    name: 'Wireless Bluetooth Headphones',
    description: 'Premium noise-canceling wireless headphones with 30-hour battery life and comfortable over-ear design.',
    price: 149.99,
    category: 'Electronics',
    imageUrl: '/assets/headphones.jpg',
    stock: 50,
    featured: true,
    rating: { average: 4.5, count: 127 }
  },
  {
    name: 'Smart Watch Pro',
    description: 'Advanced smartwatch with health monitoring, GPS, and 7-day battery life.',
    price: 299.99,
    category: 'Electronics',
    imageUrl: '/assets/smartwatch.jpg',
    stock: 35,
    featured: true,
    rating: { average: 4.7, count: 89 }
  },
  {
    name: 'Organic Cotton T-Shirt',
    description: '100% organic cotton t-shirt with a comfortable fit and sustainable manufacturing.',
    price: 29.99,
    category: 'Clothing',
    imageUrl: '/assets/tshirt.jpg',
    stock: 100,
    featured: false,
    rating: { average: 4.3, count: 245 }
  },
  {
    name: 'Running Shoes Ultra',
    description: 'Lightweight running shoes with advanced cushioning and breathable mesh upper.',
    price: 129.99,
    category: 'Footwear',
    imageUrl: '/assets/shoes.jpg',
    stock: 75,
    featured: true,
    rating: { average: 4.6, count: 312 }
  },
  {
    name: 'Leather Messenger Bag',
    description: 'Handcrafted genuine leather messenger bag with multiple compartments.',
    price: 189.99,
    category: 'Accessories',
    imageUrl: '/assets/bag.jpg',
    stock: 25,
    featured: false,
    rating: { average: 4.8, count: 67 }
  },
  {
    name: 'Stainless Steel Water Bottle',
    description: 'Double-wall insulated water bottle keeps drinks cold for 24 hours or hot for 12 hours.',
    price: 34.99,
    category: 'Home & Kitchen',
    imageUrl: '/assets/bottle.jpg',
    stock: 150,
    featured: false,
    rating: { average: 4.4, count: 189 }
  },
  {
    name: 'Yoga Mat Premium',
    description: 'Non-slip yoga mat with alignment guides and eco-friendly materials.',
    price: 49.99,
    category: 'Sports & Fitness',
    imageUrl: '/assets/yogamat.jpg',
    stock: 60,
    featured: false,
    rating: { average: 4.5, count: 156 }
  },
  {
    name: 'Wireless Charging Pad',
    description: 'Fast wireless charging pad compatible with all Qi-enabled devices.',
    price: 39.99,
    category: 'Electronics',
    imageUrl: '/assets/charger.jpg',
    stock: 80,
    featured: false,
    rating: { average: 4.2, count: 98 }
  },
  {
    name: 'Denim Jacket Classic',
    description: 'Classic denim jacket with vintage wash and comfortable fit.',
    price: 79.99,
    category: 'Clothing',
    imageUrl: '/assets/jacket.jpg',
    stock: 45,
    featured: true,
    rating: { average: 4.6, count: 134 }
  },
  {
    name: 'Bamboo Desk Organizer',
    description: 'Sustainable bamboo desk organizer with multiple compartments for office supplies.',
    price: 44.99,
    category: 'Office',
    imageUrl: '/assets/organizer.jpg',
    stock: 55,
    featured: false,
    rating: { average: 4.3, count: 76 }
  }
];

const seedDatabase = async () => {
  try {
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/zenith-ethelon';
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Product.deleteMany({});
    await User.deleteMany({});
    console.log('Cleared existing data');

    // Create admin user
    const adminUser = new User({
      email: 'admin@zenith-ethelon.com',
      password: 'admin123',
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin'
    });
    await adminUser.save();
    console.log('Admin user created');

    // Create test customer
    const testUser = new User({
      email: 'customer@test.com',
      password: 'customer123',
      firstName: 'Test',
      lastName: 'Customer',
      role: 'customer'
    });
    await testUser.save();
    console.log('Test customer created');

    // Seed products
    await Product.insertMany(products);
    console.log(`${products.length} products seeded`);

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
