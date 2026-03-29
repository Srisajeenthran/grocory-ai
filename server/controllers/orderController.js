import Order from '../models/Order.js';
import Product from '../models/Product.js';

export const createOrder = async (req, res) => {
  try {
    const { items, subtotal, taxTotal, discount, total, paymentMethod } = req.body;
    
    // Create Order
    const order = new Order({
      orderNo: `ORD-${Date.now()}`,
      cashierId: req.user.userId,
      items,
      subtotal,
      taxTotal,
      discount,
      total,
      paymentMethod
    });

    await order.save();

    // Deduct Stock
    for (const item of items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.quantity }
      });
    }

    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const getOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate('cashierId', 'name');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
