import React, { useState } from 'react';
import GlassCard from '../components/ui/GlassCard';
import { Users, Search, Plus, MoreVertical, Mail, Shield, ShieldCheck, Edit, Trash, Loader2, UserPlus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { fetchStaff, addStaffMember, updateStaffMember, deleteStaffMember } from '../services/apiService';
import StaffModal from '../components/staff/StaffModal';
import ConfirmModal from '../components/ui/ConfirmModal';
import { useToast } from '../context/ToastContext';

const Staff = () => {
  const { token, user: currentUser } = useSelector(state => state.auth);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [staffToDelete, setStaffToDelete] = useState(null);
  
  const queryClient = useQueryClient();
  const toast = useToast();

  const { data: staffList, isLoading } = useQuery({
    queryKey: ['staff'],
    queryFn: () => fetchStaff(token),
    enabled: !!token
  });

  const addMutation = useMutation({
    mutationFn: (data) => addStaffMember(token, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['staff']);
      setIsModalOpen(false);
      toast.success('New staff member registered!');
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to add staff')
  });

  const updateMutation = useMutation({
    mutationFn: (data) => updateStaffMember(token, selectedStaff._id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['staff']);
      setIsModalOpen(false);
      setSelectedStaff(null);
      toast.success('Staff member updated successfully!');
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to update staff')
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteStaffMember(token, id),
    onSuccess: () => {
      queryClient.invalidateQueries(['staff']);
      setIsConfirmOpen(false);
      setStaffToDelete(null);
      toast.success('Staff member removed');
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to delete staff')
  });

  const handleSave = (data) => {
    if (selectedStaff) {
      updateMutation.mutate(data);
    } else {
      addMutation.mutate(data);
    }
  };

  const filteredStaff = staffList?.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) || 
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="animate-spin text-blue-500" size={48} />
      </div>
    );
  }

  return (
    <div className="space-y-8 h-full overflow-y-auto pr-4 custom-scrollbar pb-24">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/40 p-5 md:p-8 rounded-3xl border border-slate-800/50 backdrop-blur-xl">
        <div>
          <h1 className="text-2xl md:text-3xl font-black bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent flex items-center gap-3">
            <Users className="text-blue-500" size={28} />
            Staff Management
          </h1>
          <p className="text-slate-400 mt-1 font-medium italic text-sm">Manage your shop's cashiers and managers for <span className="text-blue-400 font-bold">"{currentUser?.shopName || 'your store'}"</span></p>
        </div>
        
        <button 
          onClick={() => {
            setSelectedStaff(null);
            setIsModalOpen(true);
          }}
          className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 md:px-8 md:py-4 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-xl shadow-blue-500/20 transition-all active:scale-95 whitespace-nowrap w-full md:w-auto"
        >
          <UserPlus size={20} />
          Add Shop Cashier
        </button>
      </div>

      {/* Search & Stats */}
      <div className="flex flex-col md:flex-row gap-6">
        <div className="relative flex-1 group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Search by name or email..."
            className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl py-4 pl-14 pr-6 text-white focus:outline-none focus:border-blue-500/50 focus:bg-slate-800/50 transition-all font-medium"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Staff List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {filteredStaff?.map((staff) => (
            <motion.div
              key={staff._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              layout
            >
              <GlassCard className="p-6 hover:border-blue-500/30 transition-all group relative overflow-hidden">
                {/* Role Badge */}
                <div className={`absolute top-0 right-0 px-4 py-1.5 rounded-bl-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-lg ${
                  staff.role === 'manager' 
                  ? 'bg-purple-600/20 text-purple-400 border-l border-b border-purple-500/30' 
                  : 'bg-emerald-600/20 text-emerald-400 border-l border-b border-emerald-500/30'
                }`}>
                  {staff.role}
                </div>

                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-slate-800 to-slate-900 border border-slate-700/50 flex items-center justify-center text-xl font-black text-blue-500 shadow-inner">
                      {staff.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-white group-hover:text-blue-400 transition-colors">{staff.name}</h3>
                      <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
                        <Mail size={14} />
                        {staff.email}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-800/50 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-slate-800/50 text-slate-400 rounded-xl">
                      {staff.role === 'manager' ? <ShieldCheck size={18} /> : <Shield size={18} />}
                    </div>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest leading-none">
                      {staff.role === 'manager' ? 'Full Access' : 'POS Access'}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => {
                        setSelectedStaff(staff);
                        setIsModalOpen(true);
                      }}
                      className="p-3 bg-blue-500/10 hover:bg-blue-500 text-blue-500 hover:text-white rounded-xl transition-all"
                    >
                      <Edit size={18} />
                    </button>
                    <button 
                      onClick={() => {
                        setStaffToDelete(staff);
                        setIsConfirmOpen(true);
                      }}
                      className="p-3 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl transition-all"
                    >
                      <Trash size={18} />
                    </button>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredStaff?.length === 0 && (
          <div className="col-span-full py-20 text-center">
            <div className="w-20 h-20 bg-slate-900 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-slate-800">
              <Users size={32} className="text-slate-700" />
            </div>
            <h3 className="text-xl font-bold text-slate-400">No staff members found</h3>
            <p className="text-slate-600 mt-2 font-medium">Try searching with a different name or add a new cashier.</p>
          </div>
        )}
      </div>

      <StaffModal 
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedStaff(null);
        }}
        onSave={handleSave}
        staff={selectedStaff}
        isSaving={addMutation.isPending || updateMutation.isPending}
      />

      <ConfirmModal 
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() => deleteMutation.mutate(staffToDelete._id)}
        title="Remove Staff Member"
        message={`Are you sure you want to remove ${staffToDelete?.name} from your shop team? This action cannot be undone.`}
        loading={deleteMutation.isPending}
      />
    </div>
  );
};

export default Staff;
