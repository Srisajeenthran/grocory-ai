import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  sku: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String },
  category: { type: String, default: 'General' },
  price: { type: Number, required: true },
  taxRate: { type: Number, default: 0 }, // percentage
  stock: { type: Number, default: 0 },
  reorderLevel: { type: Number, default: 10 },
  unit: { type: String, default: 'kg' }, // kg, unit, pack
  barcode: { type: String }
}, { timestamps: true });

export default mongoose.model('Product', productSchema);
