import { useState } from 'react';
import GlassCard from '../components/ui/GlassCard';
import { Edit, Trash, Plus, Loader2, Search, QrCode } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchProducts, addProduct, updateProduct, deleteProduct } from '../services/apiService';
import { useSelector } from 'react-redux';
import ProductModal from '../components/inventory/ProductModal';
import ConfirmModal from '../components/ui/ConfirmModal';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '../context/ToastContext';
import Barcode from 'react-barcode';
import { QRCodeSVG } from 'qrcode.react';

const Inventory = () => {
  const { token } = useSelector(state => state.auth);
  const queryClient = useQueryClient();
  const toast = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);
  const [search, setSearch] = useState('');

  const { data: stock = [], isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: () => fetchProducts(token),
    enabled: !!token
  });

  const addMutation = useMutation({
    mutationFn: (data) => addProduct(token, data),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['products']);
      setIsModalOpen(false);
      toast.success(`"${res.name}" added to inventory!`);
    },
    onError: (err) => toast.error('Failed to add product: ' + (err?.response?.data?.message || err.message))
  });

  const updateMutation = useMutation({
    mutationFn: (data) => updateProduct(token, data._id, data),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['products']);
      setIsModalOpen(false);
      setSelectedProduct(null);
      toast.success(`"${res.name}" updated successfully!`);
    },
    onError: (err) => toast.error('Failed to update product: ' + (err?.response?.data?.message || err.message))
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteProduct(token, id),
    onSuccess: () => {
      queryClient.invalidateQueries(['products']);
      setIsConfirmOpen(false);
      setProductToDelete(null);
      toast.warning('Product deleted from inventory.');
    },
    onError: (err) => {
      setIsConfirmOpen(false);
      toast.error('Failed to delete product: ' + (err?.response?.data?.message || err.message));
    }
  });

  const handleSave = (data) => {
    if (selectedProduct) {
      updateMutation.mutate(data);
    } else {
      addMutation.mutate(data);
    }
  };

  const handleEdit = (product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (product) => {
    setProductToDelete(product);
    setIsConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (productToDelete) {
      deleteMutation.mutate(productToDelete._id);
    }
  };

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="animate-spin text-blue-500" size={48} />
    </div>
  );

  const filteredStock = stock.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 h-full overflow-y-auto pr-4 custom-scrollbar pb-24">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Inventory</h1>
            <p className="text-slate-500 text-sm">Manage your product stock and details</p>
          </div>
          <div className="flex items-center gap-3">
             <div className="relative group flex-1 sm:flex-none">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={18} />
                <input 
                  type="text" 
                  placeholder="Search products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="bg-slate-900/50 border border-slate-800 rounded-2xl py-3 pl-12 pr-4 focus:border-blue-500 outline-none transition-all w-full sm:w-64"
                />
             </div>
             <button 
                onClick={() => { setSelectedProduct(null); setIsModalOpen(true); }}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 px-4 md:px-6 py-3 rounded-2xl font-bold transition-all shadow-xl shadow-blue-500/20 active:scale-95 whitespace-nowrap flex-shrink-0"
             >
               <Plus size={20} />
               <span className="hidden sm:inline">Add New Product</span>
               <span className="sm:hidden">Add</span>
             </button>
          </div>
      </div>

      <GlassCard className="overflow-visible p-0 border-slate-800/50">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-900/50 text-slate-500 text-[10px] uppercase font-bold tracking-[0.2em] border-b border-slate-800/50">
              <tr>
                <th className="px-4 md:px-8 py-4 md:py-6">Product Details</th>
                <th className="px-4 md:px-8 py-4 md:py-6 hidden md:table-cell">Barcode / QR</th>
                <th className="px-4 md:px-8 py-4 md:py-6">Price</th>
                <th className="px-4 md:px-8 py-4 md:py-6">Stock</th>
                <th className="px-4 md:px-8 py-4 md:py-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredStock.map((item) => (
                <tr key={item._id} className="hover:bg-slate-800/20 transition-colors group">
                  <td className="px-4 md:px-8 py-4 md:py-6">
                    <p className="font-bold text-slate-200 group-hover:text-blue-400 transition-colors">{item.name}</p>
                    <p className="text-[10px] text-slate-500 mt-1 uppercase font-bold tracking-wider">{item.category || 'General'}</p>
                  </td>
                  <td className="px-4 md:px-8 py-4 md:py-6 text-slate-400 font-mono text-xs hidden md:table-cell">
                    <div className="flex items-center gap-3">
                      <div className="bg-white rounded-xl p-1 inline-block">
                        <Barcode 
                          value={item.sku} 
                          width={1}
                          height={30}
                          fontSize={9}
                          margin={2}
                          background="#ffffff"
                          lineColor="#000000"
                          displayValue={true}
                        />
                      </div>
                      <div className="bg-white rounded-lg p-1 inline-block">
                        <QRCodeSVG
                          value={item.sku}
                          size={46}
                          level="M"
                          bgColor="#ffffff"
                          fgColor="#000000"
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 md:px-8 py-4 md:py-6 font-bold text-lg">Rs.{item.price}</td>
                  <td className="px-4 md:px-8 py-4 md:py-6">
                    <div className="flex items-center gap-3">
                       <div className={`w-2 h-2 rounded-full ${item.stock < 10 ? 'bg-red-500 animate-pulse' : 'bg-green-500'} shadow-[0_0_10px_rgba(34,197,94,0.3)]`} />
                       <span className={`text-xs font-black uppercase tracking-tight ${
                          item.stock < 10 ? 'text-red-400' : 'text-green-400'
                        }`}>
                          {item.stock} in stock
                        </span>
                    </div>
                  </td>
                  <td className="px-4 md:px-8 py-4 md:py-6">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleEdit(item)}
                        title="Edit Product"
                        className="flex items-center gap-1 md:gap-2 px-2 md:px-4 py-2 text-sm font-semibold text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 rounded-xl transition-all active:scale-95"
                      >
                        <Edit size={15} />
                        <span className="hidden sm:inline">Edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteClick(item)}
                        title="Delete Product"
                        disabled={deleteMutation.isPending}
                        className="flex items-center gap-1 md:gap-2 px-2 md:px-4 py-2 text-sm font-semibold text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl transition-all active:scale-95 disabled:opacity-50"
                      >
                        <Trash size={15} />
                        <span className="hidden sm:inline">Delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredStock.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-8 py-20 text-center text-slate-500 italic">No products found matching your search.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>

      <ProductModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        product={selectedProduct}
        isSaving={addMutation.isPending || updateMutation.isPending}
      />

      <ConfirmModal 
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Product?"
        message={`Are you sure you want to delete "${productToDelete?.name}"? This will permanently remove it from your inventory.`}
        confirmText="Delete Product"
        isPending={deleteMutation.isPending}
      />
    </div>
  );
};

export default Inventory;
