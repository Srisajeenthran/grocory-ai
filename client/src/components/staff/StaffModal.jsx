import React, { useState, useEffect } from 'react';
import GlassCard from '../ui/GlassCard';
import { X, Save, Loader2, User, Mail, Lock, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

const StaffModal = ({ isOpen, onClose, onSave, staff, isSaving }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'cashier'
  });

  useEffect(() => {
    if (staff) {
      setFormData({
        ...staff,
        password: '' // Don't populate password for security
      });
    } else {
      setFormData({
        name: '',
        email: '',
        password: '',
        role: 'cashier'
      });
    }
  }, [staff, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-lg"
      >
        <GlassCard className="p-8 border-blue-500/20">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold flex items-center gap-3 text-white">
              <div className="w-10 h-10 bg-blue-500/20 text-blue-400 rounded-xl flex items-center justify-center">
                <User size={20} />
              </div>
              {staff ? 'Edit Staff Member' : 'Add New Cashier'}
            </h3>
            <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-xl transition-all text-slate-400">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input 
                  type="text" 
                  required
                  placeholder="e.g. John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-700/50 rounded-2xl py-3 pl-12 pr-4 text-white focus:border-blue-500 focus:bg-slate-800/50 outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input 
                  type="email" 
                  required
                  placeholder="staff@grocory.ai"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-700/50 rounded-2xl py-3 pl-12 pr-4 text-white focus:border-blue-500 focus:bg-slate-800/50 outline-none transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Role</label>
                <div className="relative">
                  <Shield className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                  <select 
                    value={formData.role}
                    onChange={(e) => setFormData({...formData, role: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-700/50 rounded-2xl py-3 pl-10 pr-4 text-white focus:border-blue-500 focus:bg-slate-800/50 outline-none transition-all cursor-pointer appearance-none text-sm"
                  >
                    <option value="cashier">Cashier</option>
                    <option value="manager">Manager</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">
                  {staff ? 'New Password (Optional)' : 'Password'}
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                  <input 
                    type="password"
                    required={!staff}
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-700/50 rounded-2xl py-3 pl-10 pr-4 text-white focus:border-blue-500 focus:bg-slate-800/50 outline-none transition-all text-sm"
                  />
                </div>
              </div>
            </div>

            <button 
              type="submit"
              disabled={isSaving}
              className="w-full bg-blue-600 hover:bg-blue-500 py-4 rounded-2xl font-bold text-white flex items-center justify-center gap-2 shadow-xl shadow-blue-500/20 transition-all active:scale-[0.98] disabled:opacity-50 mt-4"
            >
              {isSaving ? <Loader2 className="animate-spin" /> : <Save size={20} />}
              {staff ? 'Update Staff Member' : 'Register New Staff'}
            </button>
          </form>
        </GlassCard>
      </motion.div>
    </div>
  );
};

export default StaffModal;
