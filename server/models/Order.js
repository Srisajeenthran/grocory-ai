import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  orderNo: { type: String, required: true, unique: true },
  cashierId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true },
    tax: { type: Number, default: 0 }
  }],
  subtotal: { type: Number, required: true },
  taxTotal: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  total: { type: Number, required: true },
  paymentMethod: { 
    type: String, 
    enum: ['cash', 'card', 'upi', 'Cash', 'Card', 'UPI'], 
    default: 'cash' 
  },
  status: { type: String, enum: ['paid', 'pending', 'cancelled'], default: 'paid' }
}, { timestamps: true });

export default mongoose.model('Order', orderSchema);
