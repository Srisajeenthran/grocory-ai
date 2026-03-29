import React, { useState } from 'react';
import GlassCard from '../components/ui/GlassCard';
import { Users, Search, Plus, MoreVertical, Mail, Phone, MapPin, Edit, Trash, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { fetchCustomers, addCustomer, updateCustomer, deleteCustomer } from '../services/apiService';
import CustomerModal from '../components/customers/CustomerModal';
import ConfirmModal from '../components/ui/ConfirmModal';
import { useToast } from '../context/ToastContext';

const Customers = () => {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerToDelete, setCustomerToDelete] = useState(null);
  const { token } = useSelector(state => state.auth);
  const queryClient = useQueryClient();
  const toast = useToast();

  const { data: customers = [], isLoading } = useQuery({
    queryKey: ['customers'],
    queryFn: () => fetchCustomers(token),
    enabled: !!token
  });

  const addMutation = useMutation({
    mutationFn: (data) => addCustomer(token, data),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['customers']);
      setIsModalOpen(false);
      toast.success(`"${res.name}" registered successfully!`);
    },
    onError: (err) => toast.error('Failed to add customer: ' + (err?.response?.data?.message || err.message))
  });

  const updateMutation = useMutation({
    mutationFn: (data) => updateCustomer(token, data._id, data),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['customers']);
      setIsModalOpen(false);
      setSelectedCustomer(null);
      toast.success(`"${res.name}" profile updated!`);
    },
    onError: (err) => toast.error('Failed to update: ' + (err?.response?.data?.message || err.message))
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteCustomer(token, id),
    onSuccess: () => {
      queryClient.invalidateQueries(['customers']);
      setIsConfirmOpen(false);
      setCustomerToDelete(null);
      toast.warning('Customer record deleted.');
    },
    onError: (err) => {
      setIsConfirmOpen(false);
      toast.error('Failed to delete: ' + (err?.response?.data?.message || err.message));
    }
  });

  const handleSave = (data) => {
    if (selectedCustomer) updateMutation.mutate(data);
    else addMutation.mutate(data);
  };

  const handleEdit = (customer) => {
    setSelectedCustomer(customer);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (customer) => {
    setCustomerToDelete(customer);
    setIsConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (customerToDelete) {
      deleteMutation.mutate(customerToDelete._id);
    }
  };

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.phone.includes(search)
  );

  if (isLoading) return (
    <div className="flex items-center justify-center h-[60vh]">
      <Loader2 className="animate-spin text-blue-500" size={48} />
    </div>
  );

  return (
    <div className="space-y-8 h-full overflow-y-auto pr-4 custom-scrollbar pb-24">
      {/* Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent flex items-center gap-3">
            <Users className="text-blue-500" size={32} />
            Customer Directory
          </h1>
          <p className="text-slate-400 mt-1 font-medium">Manage your loyalty members and track purchase history.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative group flex-1 sm:flex-none">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search by name or phone..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:border-blue-500 transition-all w-full sm:w-64 md:w-80"
            />
          </div>
          <button 
            onClick={() => { setSelectedCustomer(null); setIsModalOpen(true); }}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 px-5 py-3 rounded-2xl font-bold transition-all shadow-xl shadow-blue-500/20 active:scale-95 whitespace-nowrap flex-shrink-0"
          >
            <Plus size={20} />
            <span className="hidden sm:inline">Add Member</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard className="flex items-center gap-6">
          <div className="w-14 h-14 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center shadow-lg shrink-0">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Total registered</p>
            <h3 className="text-2xl font-black">{customers.length}</h3>
          </div>
        </GlassCard>
        <GlassCard className="flex items-center gap-6">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shadow-lg shrink-0">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Active VIPs</p>
            <h3 className="text-2xl font-black">{customers.filter(c => c.status === 'VIP').length}</h3>
          </div>
        </GlassCard>
      </div>

      {/* Customer Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
        <AnimatePresence>
          {filteredCustomers.map((customer) => (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              key={customer.id}
            >
              <GlassCard key={customer._id} className="h-full flex flex-col group relative overflow-hidden border-slate-800/50 hover:border-blue-500/30 transition-colors p-6">
                
                {/* Status Badge */}
                <div className={`absolute top-0 right-0 px-4 py-1.5 rounded-bl-2xl text-[10px] uppercase font-black tracking-widest ${
                  customer.status === 'VIP' ? 'bg-amber-500/20 text-amber-400' :
                  customer.status === 'New' ? 'bg-emerald-500/20 text-emerald-400' :
                  'bg-blue-500/10 text-blue-400'
                }`}>
                  {customer.status}
                </div>

                {/* Header */}
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-slate-800 to-slate-700 border-2 border-slate-700/50 flex items-center justify-center text-xl font-bold uppercase shrink-0">
                    {customer.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold text-slate-200 truncate pr-16">{customer.name}</h3>
                    <p className="text-xs text-slate-500 mt-1">Visits: {customer.visits} • Joined: {new Date(customer.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-3 mb-8">
                  <div className="flex items-center gap-3 text-sm text-slate-400">
                    <Phone className="shrink-0 text-slate-500" size={16} />
                    <span>{customer.phone}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-slate-400">
                    <Mail className="shrink-0 text-slate-500" size={16} />
                    <span className="truncate">{customer.email}</span>
                  </div>
                </div>

                {/* Footer Stats & Actions */}
                <div className="mt-auto flex items-end justify-between border-t border-slate-800 pt-5">
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">Total Spent</p>
                    <p className="text-lg font-black text-blue-400">Rs.{customer.totalSpent?.toLocaleString() || '0'}</p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => handleEdit(customer)}
                      className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 hover:border-slate-700 transition-all active:scale-95"
                    >
                      <Edit size={16} />
                    </button>
                    <button 
                      onClick={() => handleDeleteClick(customer)}
                      disabled={deleteMutation.isPending}
                      className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20 transition-all active:scale-95 disabled:opacity-50"
                    >
                      <Trash size={16} />
                    </button>
                  </div>
                </div>

              </GlassCard>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {filteredCustomers.length === 0 && (
          <div className="col-span-full py-20 text-center">
            <Users className="mx-auto text-slate-700 mb-4" size={48} />
            <h3 className="text-xl font-bold text-slate-400">No Customers Found</h3>
            <p className="text-slate-500 mt-2">Try adjusting your search query.</p>
          </div>
        )}
      </div>

      <CustomerModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        customer={selectedCustomer}
        isSaving={addMutation.isPending || updateMutation.isPending}
      />

      <ConfirmModal 
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Customer?"
        message={`Are you sure you want to delete ${customerToDelete?.name}? This action cannot be undone and will erase their purchase history.`}
        confirmText="Delete Customer"
        isPending={deleteMutation.isPending}
      />
    </div>
  );
};

export default Customers;
