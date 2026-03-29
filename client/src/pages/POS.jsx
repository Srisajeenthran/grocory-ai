import { useState, useRef } from 'react';
import { Search, ShoppingCart, Trash2, Plus, Minus, CreditCard, Banknote, ScanBarcode, Printer, Loader2 } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import { motion, AnimatePresence } from 'framer-motion';
import BarcodeScanner from '../components/pos/BarcodeScanner';
import InvoiceCard from '../components/billing/InvoiceCard';
import AISearchBar from '../components/ai/AISearchBar';
import { useReactToPrint } from 'react-to-print';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchProducts, createOrder } from '../services/apiService';
import { useSelector } from 'react-redux';
import { useToast } from '../context/ToastContext';

const POS = () => {
  const { token } = useSelector(state => state.auth);
  const queryClient = useQueryClient();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [isScanning, setIsScanning] = useState(false);
  const componentRef = useRef(null);

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: () => fetchProducts(token),
    enabled: !!token
  });

  const orderMutation = useMutation({
    mutationFn: (orderData) => createOrder(token, orderData),
    onSuccess: () => {
      queryClient.invalidateQueries(['products', 'dashboardStats']);
      setCart([]);
      toast.success('Order completed! 🎉 Stock updated.');
    },
    onError: (err) => {
      toast.error('Failed to process order: ' + (err?.response?.data?.message || err.message));
    }
  });

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
  });

  const { user } = useSelector(state => state.auth);
  const taxRate = user?.taxRate ?? 5;
  const discountRate = user?.discountRate ?? 0;

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const discount = subtotal * (discountRate / 100);
  const taxableAmount = subtotal - discount;
  const tax = taxableAmount * (taxRate / 100);
  const total = taxableAmount + tax;

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item._id === product._id);
      if (existing) {
        return prev.map(item => item._id === product._id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item._id === id) {
        const newQty = Math.max(0, item.qty + delta);
        return newQty === 0 ? null : { ...item, qty: newQty };
      }
      return item;
    }).filter(Boolean));
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    
    orderMutation.mutate({
      items: cart.map(item => ({
        productId: item._id,
        name: item.name,
        quantity: item.qty,
        price: item.price
      })),
      subtotal,
      discountTotal: discount,
      taxTotal: tax,
      discount: 0,
      total,
      paymentMethod: 'cash'
    });
  };

  if (isLoading) return (
    <div className="flex items-center justify-center h-screen">
      <Loader2 className="animate-spin text-blue-500" size={64} />
    </div>
  );

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-12 gap-4 h-full pb-4">
      {/* Product Selection */}
      <div className="lg:col-span-8 flex flex-col gap-4 h-full overflow-hidden">
        <div className="flex items-center gap-3">
          <AISearchBar onSearch={setSearch} />
          <button 
            onClick={() => setIsScanning(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 px-4 md:px-8 py-3 md:py-4 rounded-2xl font-bold transition-all shadow-xl shadow-blue-500/20 active:scale-95 flex-shrink-0"
          >
            <ScanBarcode size={20} />
            <span className="hidden sm:block">Scan</span>
          </button>
        </div>

        {isScanning && (
            <BarcodeScanner 
                onScan={(code) => {
                  const product = products.find(p => p.sku === code);
                  if (product) addToCart(product);
                  else alert("Product not found");
                }} 
                onClose={() => setIsScanning(false)} 
            />
        )}

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 overflow-y-auto pr-1 pb-24 custom-scrollbar flex-1 min-h-0">
          {products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.includes(search)).map(product => (
            <motion.div 
              whileHover={{ y: -5 }}
              whileTap={{ scale: 0.98 }}
              key={product._id}
              onClick={() => addToCart(product)}
              className="cursor-pointer"
            >
              <GlassCard className="h-full flex flex-col justify-between group">
                <div>
                   <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">{product.category}</span>
                   <h3 className="font-semibold text-lg mt-1 group-hover:text-blue-400 transition-colors">{product.name}</h3>
                   <p className="text-xs text-slate-500 mt-1">SKU: {product.sku}</p>
                </div>
                <div className="flex items-center justify-between mt-6">
                  <span className="text-2xl font-bold">Rs.{product.price}</span>
                  <div className="w-10 h-10 rounded-full bg-blue-600/10 text-blue-400 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
                    <Plus size={20} />
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Order Summary */}
      <div className="lg:col-span-4 h-full overflow-hidden">
        <GlassCard className="h-full flex flex-col border-blue-500/10 shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <ShoppingCart className="text-blue-400" /> Current Order
            </h2>
            <button 
              onClick={() => setCart([])}
              className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
            >
              <Trash2 size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar min-h-0">
            {cart.length === 0 ? (
               <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-50">
                  <ShoppingCart size={48} className="mb-4" />
                  <p>Cart is empty</p>
               </div>
            ) : cart.map((item) => (
              <div key={item._id} className="flex items-center justify-between p-3 rounded-2xl bg-slate-900/50 border border-slate-800">
                <div className="flex-1">
                  <h4 className="font-medium text-sm truncate w-32">{item.name}</h4>
                  <p className="text-xs text-slate-500">Rs.{item.price} each</p>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 bg-slate-950 rounded-lg p-1 border border-slate-800">
                    <button onClick={() => updateQty(item._id, -1)} className="p-1 hover:text-blue-400"><Minus size={14} /></button>
                    <span className="text-xs font-bold w-4 text-center">{item.qty}</span>
                    <button onClick={() => updateQty(item._id, 1)} className="p-1 hover:text-blue-400"><Plus size={14} /></button>
                  </div>
                  <span className="text-sm font-bold w-12 text-right">Rs.{item.price * item.qty}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-slate-800 space-y-3">
            <div className="flex justify-between text-sm text-slate-400">
              <span>Subtotal</span>
              <span>Rs.{subtotal.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-sm text-green-400">
                <span>Discount ({discountRate}%)</span>
                <span>-Rs.{discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm text-slate-400">
              <span>TAX ({taxRate}%)</span>
              <span>Rs.{tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xl font-bold pt-2">
              <span>Total</span>
              <span className="text-blue-400">Rs.{total.toFixed(2)}</span>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-6">
              <button 
                onClick={() => handlePrint()}
                className="flex items-center justify-center gap-2 py-4 rounded-2xl border border-slate-700 hover:bg-slate-800 transition-all font-semibold"
              >
                <Printer size={20} /> Print
              </button>
              <button 
                onClick={handleCheckout}
                disabled={orderMutation.isPending || cart.length === 0}
                className="flex items-center justify-center gap-2 py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-bold shadow-lg shadow-blue-500/20"
              >
                {orderMutation.isPending ? <Loader2 className="animate-spin" size={20} /> : <CreditCard size={20} />} 
                {orderMutation.isPending ? 'Processing...' : 'Pay Now'}
              </button>
            </div>

            {/* Hidden printable invoice */}
            <div className="hidden">
                <InvoiceCard 
                    ref={componentRef} 
                    cart={cart} 
                    total={total} 
                    tax={tax} 
                    subtotal={subtotal} 
                    taxRate={taxRate}
                    discount={discount}
                    discountRate={discountRate}
                    shopName={user?.shopName}
                />
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default POS;
