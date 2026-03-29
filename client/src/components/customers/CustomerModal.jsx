import React, { useState, useEffect } from 'react';
import GlassCard from '../ui/GlassCard';
import { X, Save, Loader2, User } from 'lucide-react';
import { motion } from 'framer-motion';

const CustomerModal = ({ isOpen, onClose, onSave, customer, isSaving }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    status: 'New'
  });

  useEffect(() => {
    if (customer) {
      setFormData(customer);
    } else {
      setFormData({
        name: '',
        email: '',
        phone: '',
        status: 'New'
      });
    }
  }, [customer, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-slate-950/80 backdrop-blur-sm">
      <div className="min-h-full flex items-center justify-center p-4 py-8">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="w-full max-w-lg"
        >
          <GlassCard className="p-8 border-blue-500/20">
            <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500/20 text-blue-400 rounded-xl flex items-center justify-center">
                <User size={20} />
              </div>
              {customer ? 'Edit Customer' : 'Add New Member'}
            </h3>
            <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-xl transition-all">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Full Name</label>
              <input 
                type="text" 
                required
                placeholder="e.g. Sajeev Kumar"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-3 px-4 focus:border-blue-500 focus:bg-slate-800/50 outline-none transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Phone Number</label>
                <input 
                  type="text" 
                  required
                  placeholder="+94 7X XXX XXXX"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-3 px-4 focus:border-blue-500 focus:bg-slate-800/50 outline-none transition-all font-mono"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Member Status</label>
                <select 
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-3 px-4 focus:border-blue-500 focus:bg-slate-800/50 outline-none transition-all cursor-pointer appearance-none"
                >
                  <option value="New">New</option>
                  <option value="Active">Active</option>
                  <option value="VIP">VIP</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Email Address <span className="text-slate-700">(Optional)</span></label>
              <input 
                type="email" 
                placeholder="customer@domain.com"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-3 px-4 focus:border-blue-500 focus:bg-slate-800/50 outline-none transition-all"
              />
            </div>

            <button 
              type="submit"
              disabled={isSaving}
              className="w-full bg-blue-600 hover:bg-blue-500 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-blue-500/20 transition-all active:scale-[0.98] disabled:opacity-50"
            >
              {isSaving ? <Loader2 className="animate-spin" /> : <Save size={20} />}
              {customer ? 'Update Profile' : 'Register Member'}
            </button>
          </form>
        </GlassCard>
      </motion.div>
      </div>
    </div>
  );
};

export default CustomerModal;
