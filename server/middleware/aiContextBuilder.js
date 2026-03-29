import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Customer from '../models/Customer.js';

export const buildShopContext = async (req, res, next) => {
  try {
    // 1. Gather dynamic shop context
    const totalProducts = await Product.countDocuments();
    
    // Find low stock items
    const lowStockItems = await Product.find({ stock: { $lt: 10 } }, 'name stock price sku category').limit(20);
    
    // Calculate today's sales
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayOrders = await Order.find({ createdAt: { $gte: today } }, 'total status');
    const todayRevenue = todayOrders.reduce((sum, order) => sum + order.total, 0);

    // Get ALL active products and customers for deep AI analysis
    const allProducts = await Product.find({}, 'name stock price sku unit category');
    const allCustomers = await Customer.find({}, 'name email phone status visits totalSpent lastVisit');

    // Get last 5 recent orders for context
    const recentOrders = await Order.find().sort({ createdAt: -1 }).limit(5);

    // 2. Attach to request body context
    req.body.context = {
      ...req.body.context,
      shopInfo: {
        totalProducts,
        todayRevenue,
        ordersToday: todayOrders.length,
        lowStockItems: lowStockItems.map(p => ({
          name: p.name,
          stock: p.stock,
          price: p.price,
          sku: p.sku
        })),
        recentTransactions: recentOrders.map(o => ({
          total: o.total,
          status: o.status,
          date: o.createdAt
        })),
        inventoryDatabase: allProducts,
        customerDatabase: allCustomers
      }
    };

    next();
  } catch (error) {
    console.error("AI Context Builder Error:", error);
    // Continue even if context building fails so chat isn't completely broken
    next();
  }
};
