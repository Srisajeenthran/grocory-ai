import Customer from '../models/Customer.js';

// Get all customers
export const getCustomers = async (req, res) => {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });
    res.json(customers);
  } catch (err) {
    res.status(500).json({ message: 'Server error fetching customers' });
  }
};

// Add new customer
export const addCustomer = async (req, res) => {
  try {
    const { name, email, phone, status } = req.body;
    
    const existing = await Customer.findOne({ phone });
    if (existing) {
      return res.status(400).json({ message: 'A customer with this phone number already exists' });
    }

    const customer = new Customer({
      name,
      email: email || '',
      phone,
      status: status || 'New',
      visits: 0,
      totalSpent: 0,
      lastVisit: new Date()
    });

    await customer.save();
    res.status(201).json(customer);
  } catch (err) {
    res.status(500).json({ message: 'Server error adding customer', error: err.message });
  }
};

// Update customer
export const updateCustomer = async (req, res) => {
  try {
    const { name, email, phone, status } = req.body;
    const customer = await Customer.findByIdAndUpdate(
      req.params.id,
      { name, email, phone, status },
      { new: true }
    );
    
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.json(customer);
  } catch (err) {
    res.status(500).json({ message: 'Server error updating customer' });
  }
};

// Delete customer
export const deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.json({ message: 'Customer deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error deleting customer' });
  }
};
