import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from '../models/Product.js';
import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const seedProducts = [
  { name: 'Amul Butter 500g', price: 260, stock: 45, category: 'Dairy', sku: 'BT-001' },
  { name: 'Britannia Biscuits', price: 40, stock: 120, category: 'Snacks', sku: 'BS-004' },
  { name: 'Aashirvaad Atta 5kg', price: 210, stock: 8, category: 'Staples', sku: 'AT-002' },
  { name: 'Tata Salt 1kg', price: 28, stock: 85, category: 'Staples', sku: 'SL-010' },
  { name: 'Coca Cola 2L', price: 95, stock: 54, category: 'Beverages', sku: 'BV-009' }
];

const seedDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
        throw new Error("MONGODB_URI not found in .env");
    }
    await mongoose.connect(process.env.MONGODB_URI);
    
    // Clear existing data
    await Product.deleteMany({});
    await User.deleteMany({});

    // Seed Admin User
    await User.create({
        name: 'Admin User',
        email: 'admin@grocory.ai',
        password: 'admin123',
        role: 'admin'
    });
    console.log('Admin User Seeded!');

    // Seed Products
    await Product.insertMany(seedProducts);
    console.log('Database Seeded Successfully!');
    process.exit();
  } catch (err) {
    console.error('Seed Error:', err);
    process.exit(1);
  }
};

seedDB();
