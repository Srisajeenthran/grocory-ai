import User from '../models/User.js';
import jwt from 'jsonwebtoken';

export const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const user = new User({ name, email, password, role });
    await user.save();
    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '1d' }
    );
    res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role, shopName: user.shopName, taxRate: user.taxRate, profileImage: user.profileImage, discountRate: user.discountRate }, token });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateMe = async (req, res) => {
  try {
    const { name, email, shopName, taxRate, discountRate, profileImage, password } = req.body;
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (name) user.name = name;
    if (email) user.email = email;
    if (shopName) user.shopName = shopName;
    if (profileImage !== undefined) user.profileImage = profileImage;
    if (taxRate !== undefined) {
      if (user.role !== 'admin') {
        return res.status(403).json({ error: 'Only admins can update tax rate' });
      }
      const rate = Number(taxRate);
      if (isNaN(rate) || rate < 0 || rate > 100) {
        return res.status(400).json({ error: 'Tax rate must be a number between 0 and 100' });
      }
      user.taxRate = rate;
    }
    if (discountRate !== undefined) {
      if (user.role !== 'admin') {
        return res.status(403).json({ error: 'Only admins can update discount rate' });
      }
      const rate = Number(discountRate);
      if (isNaN(rate) || rate < 0 || rate > 100) {
        return res.status(400).json({ error: 'Discount rate must be a number between 0 and 100' });
      }
      user.discountRate = rate;
    }
    if (password) user.password = password;

    await user.save();
    res.json({ message: 'Profile updated', user: { id: user._id, name: user.name, email: user.email, role: user.role, shopName: user.shopName, taxRate: user.taxRate, profileImage: user.profileImage, discountRate: user.discountRate } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getStaff = async (req, res) => {
  try {
    const admin = await User.findById(req.user.userId);
    const staff = await User.find({ 
      shopName: admin.shopName, 
      _id: { $ne: admin._id } 
    }).select('-password');
    res.json(staff);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const addStaff = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const admin = await User.findById(req.user.userId);
    
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: 'Email already exists' });

    const staff = new User({ 
      name, 
      email, 
      password, 
      role, 
      shopName: admin.shopName 
    });
    await staff.save();
    res.status(201).json(staff);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateStaff = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role, password } = req.body;
    
    const staff = await User.findById(id);
    if (!staff) return res.status(404).json({ error: 'Staff not found' });

    if (name) staff.name = name;
    if (email) staff.email = email;
    if (role) staff.role = role;
    if (password) staff.password = password;

    await staff.save();
    res.json(staff);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteStaff = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Staff deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
