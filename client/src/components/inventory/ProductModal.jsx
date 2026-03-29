import React, { useState, useEffect } from 'react';
import GlassCard from '../ui/GlassCard';
import { X, Save, Loader2, RefreshCw, Camera, QrCode, Barcode as BarcodeIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import Barcode from 'react-barcode';
import { QRCodeSVG } from 'qrcode.react';
import BarcodeScanner from '../pos/BarcodeScanner';

// Generate a unique barcode number (EAN-13 style)
const generateBarcode = () => {
  const prefix = '890';  // Sri Lanka country code prefix
  const random = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10)).join('');
  return prefix + random;
};

const ProductModal = ({ isOpen, onClose, onSave, product, isSaving }) => {
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    price: '',
    stock: '',
    category: 'General'
  });
  const [isScanning, setIsScanning] = useState(false);
  const [codeType, setCodeType] = useState('barcode'); // 'barcode' or 'qr'

  useEffect(() => {
    if (product) {
      setFormData(product);
    } else {
      setFormData({
        name: '',
        sku: generateBarcode(),
        price: '',
        stock: '',
        category: 'General'
      });
    }
    setIsScanning(false);
  }, [product, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const regenerateBarcode = () => {
    setFormData({ ...formData, sku: generateBarcode() });
  };

  const handleBarcodeScanned = (code) => {
    setFormData({ ...formData, sku: code });
    setIsScanning(false);
  };

  const hasNoBarcode = !formData.sku || formData.sku.trim() === '';

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-slate-950/80 backdrop-blur-sm">
      {/* Camera Scanner Overlay */}
      {isScanning && (
        <BarcodeScanner 
          onScan={handleBarcodeScanned} 
          onClose={() => setIsScanning(false)} 
        />
      )}

      <div className="min-h-full flex items-center justify-center p-4 py-8">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-full max-w-lg"
        >
          <GlassCard className="p-6 md:p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold">{product ? 'Edit Product' : 'Add New Product'}</h3>
            <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-xl transition-all">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase">Product Name</label>
              <input 
                type="text" 
                required
                placeholder="e.g. Fresh Milk 1L"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-3 px-4 focus:border-blue-500 outline-none transition-all"
              />
            </div>

            {/* Barcode / QR Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <label className="text-xs font-bold text-slate-500 uppercase">Barcode / SKU</label>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setIsScanning(true)}
                    className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 hover:text-emerald-300 uppercase tracking-wider transition-colors"
                  >
                    <Camera size={12} /> Scan
                  </button>
                  <button
                    type="button"
                    onClick={regenerateBarcode}
                    className="flex items-center gap-1 text-[10px] font-bold text-blue-400 hover:text-blue-300 uppercase tracking-wider transition-colors"
                  >
                    <RefreshCw size={12} /> {hasNoBarcode ? 'Generate' : 'Regenerate'}
                  </button>
                </div>
              </div>

              <input 
                type="text" 
                required
                placeholder="Scan, type, or auto-generate barcode..."
                value={formData.sku}
                onChange={(e) => setFormData({...formData, sku: e.target.value})}
                className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-3 px-4 focus:border-blue-500 outline-none transition-all font-mono tracking-wider"
              />

              {/* Code Type Toggle */}
              {formData.sku && formData.sku.length >= 4 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCodeType('barcode')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                        codeType === 'barcode'
                          ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                          : 'bg-slate-800/50 text-slate-500 border border-slate-700/30 hover:text-slate-300'
                      }`}
                    >
                      <BarcodeIcon size={14} /> Barcode
                    </button>
                    <button
                      type="button"
                      onClick={() => setCodeType('qr')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                        codeType === 'qr'
                          ? 'bg-purple-600/20 text-purple-400 border border-purple-500/30'
                          : 'bg-slate-800/50 text-slate-500 border border-slate-700/30 hover:text-slate-300'
                      }`}
                    >
                      <QrCode size={14} /> QR Code
                    </button>
                  </div>

                  {/* Live Preview */}
                  <div className="flex justify-center bg-white rounded-2xl p-4">
                    {codeType === 'barcode' ? (
                      <Barcode 
                        value={formData.sku} 
                        width={1.5}
                        height={50}
                        fontSize={12}
                        margin={5}
                        background="#ffffff"
                        lineColor="#000000"
                      />
                    ) : (
                      <QRCodeSVG
                        value={formData.sku}
                        size={140}
                        level="H"
                        includeMargin={true}
                        bgColor="#ffffff"
                        fgColor="#000000"
                      />
                    )}
                  </div>
                  <p className="text-[10px] text-slate-600 text-center">
                    {codeType === 'barcode' ? 'Standard barcode — scannable by POS' : 'QR Code — scannable by phone cameras'}
                  </p>
                </div>
              )}

              {/* No barcode warning */}
              {hasNoBarcode && (
                <div className="flex items-center gap-2 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                  <BarcodeIcon size={16} className="text-amber-400 shrink-0" />
                  <p className="text-xs text-amber-300">
                    No barcode assigned. Click <strong>"Generate"</strong> to create one automatically.
                  </p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">Category</label>
                <input 
                  type="text" 
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-3 px-4 focus:border-blue-500 outline-none transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">Price (Rs.)</label>
                <input 
                  type="number" 
                  required
                  placeholder="0.00"
                  value={formData.price}
                  onChange={(e) => setFormData({...formData, price: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-3 px-4 focus:border-blue-500 outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase">Initial Stock</label>
              <input 
                type="number" 
                required
                placeholder="0"
                value={formData.stock}
                onChange={(e) => setFormData({...formData, stock: e.target.value})}
                className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-3 px-4 focus:border-blue-500 outline-none transition-all"
              />
            </div>

            <button 
              type="submit"
              disabled={isSaving}
              className="w-full bg-blue-600 hover:bg-blue-500 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {isSaving ? <Loader2 className="animate-spin" /> : <Save size={20} />}
              {product ? 'Update Product' : 'Create Product'}
            </button>
          </form>
        </GlassCard>
        </motion.div>
      </div>
    </div>
  );
};

export default ProductModal;
