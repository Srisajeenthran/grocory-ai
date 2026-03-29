import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSelector, useDispatch } from 'react-redux';
import { fetchUserProfile, updateUserProfile } from '../services/apiService';
import { logout, updateUser } from '../store/authSlice';
import GlassCard from '../components/ui/GlassCard';
import { User, Mail, Store, Shield, Save, Loader2, Camera, LogOut, Lock } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const Profile = () => {
  const { token } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    shopName: '',
    confirmPassword: '',
    taxRate: 5,
    discountRate: 0,
    profileImage: '',
  });

  const { data: user, isLoading } = useQuery({
    queryKey: ['userProfile'],
    queryFn: () => fetchUserProfile(token),
    enabled: !!token
  });

  const mutation = useMutation({
    mutationFn: (newData) => updateUserProfile(token, newData),
    onSuccess: (data) => {
      queryClient.invalidateQueries(['userProfile']);
      if (data.user) {
        dispatch(updateUser(data.user));
      }
      toast.success('Profile updated successfully!');
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to update profile');
    }
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        shopName: user.shopName || '',
        confirmPassword: '',
        taxRate: user.taxRate ?? 5,
        discountRate: user.discountRate ?? 0,
        profileImage: user.profileImage || '',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 1024 * 1024) { // 1MB limit
        return toast.error("Image size should be less than 1MB");
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, profileImage: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.password && formData.password !== formData.confirmPassword) {
      return toast.error("Passwords don't match");
    }
    
    // Only send password if it's filled
    const submitData = { ...formData };
    if (!submitData.password) {
      delete submitData.password;
    }
    delete submitData.confirmPassword;

    mutation.mutate(submitData);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="animate-spin text-blue-500" size={48} />
      </div>
    );
  }

  return (
    <div className="space-y-8 h-full overflow-y-auto pr-4 custom-scrollbar pb-24 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-black bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent flex items-center gap-3">
          <User className="text-blue-500" size={28} />
          User Profile
        </h1>
        <p className="text-slate-400 mt-1 font-medium text-sm">Manage your account settings and shop preferences.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
        {/* Left: Avatar & Quick Info */}
        <div className="md:col-span-1 space-y-6">
          <GlassCard className="p-6 md:p-8 text-center flex flex-col items-center">
            <div className="relative group">
              <input 
                type="file"
                id="profileImage"
                className="hidden"
                accept="image/*"
                onChange={handleImageChange}
              />
              <div className="w-32 h-32 rounded-3xl bg-gradient-to-tr from-blue-600 to-purple-600 p-1">
                <div className="w-full h-full rounded-[1.4rem] bg-slate-900 flex items-center justify-center text-4xl font-black text-white overflow-hidden">
                  {formData.profileImage ? (
                    <img 
                      src={formData.profileImage} 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    user?.name?.charAt(0).toUpperCase()
                  )}
                </div>
              </div>
              <button 
                type="button"
                onClick={() => document.getElementById('profileImage').click()}
                className="absolute bottom-0 right-0 w-10 h-10 bg-slate-800 border-2 border-slate-700 text-blue-400 rounded-xl flex items-center justify-center hover:scale-110 transition-transform shadow-xl hover:text-white hover:border-blue-500"
              >
                <Camera size={18} />
              </button>
            </div>
            
            <div className="mt-6">
              <h3 className="text-xl font-bold text-white">{user?.name}</h3>
              <p className="text-blue-400 text-sm font-bold uppercase tracking-widest mt-1">{user?.role}</p>
            </div>

            <div className="w-full h-[1px] bg-slate-800/50 my-6" />

            <div className="w-full space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 font-medium">Member since</span>
                <span className="text-slate-300 font-bold">{new Date(user?.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 font-medium">Shop Name</span>
                <span className="text-blue-400 font-bold">{user?.shopName}</span>
              </div>
            </div>
          </GlassCard>

          <button 
            onClick={() => {
              dispatch(logout());
              localStorage.removeItem('token');
              window.location.href = '/login';
            }}
            className="w-full py-4 px-6 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-500 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all group"
          >
            <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" />
            Sign Out
          </button>
        </div>

        {/* Right: Form */}
        <div className="md:col-span-2">
          <GlassCard className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Full Name */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Full Name</label>
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={18} />
                    <input 
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-blue-500 transition-all font-medium"
                      placeholder="Your Name"
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Email Address</label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={18} />
                    <input 
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-blue-500 transition-all font-medium"
                      placeholder="your@email.com"
                    />
                  </div>
                </div>

                {/* Shop Name */}
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Shop Name</label>
                  <div className="relative group">
                    <Store className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={18} />
                    <input 
                      type="text"
                      name="shopName"
                      value={formData.shopName}
                      onChange={handleChange}
                      className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-blue-500 transition-all font-medium"
                      placeholder="My Store Name"
                    />
                  </div>
                </div>

                {/* Account Role (Read Only) */}
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Account Role</label>
                  <div className="relative group">
                    <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input 
                      type="text"
                      value={user?.role}
                      disabled
                      className="w-full bg-slate-800/20 border border-slate-700/30 rounded-xl py-3 pl-12 pr-4 text-slate-500 font-bold uppercase cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Tax Rate (Admin Only) */}
                {user?.role === 'admin' && (
                  <div className="space-y-2 sm:col-span-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Tax Percentage (%)</label>
                    <div className="relative group">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold z-10">%</span>
                      <input 
                        type="number"
                        name="taxRate"
                        min="0"
                        max="100"
                        value={formData.taxRate}
                        onChange={handleChange}
                        className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-blue-500 transition-all font-medium"
                        placeholder="0-100%"
                      />
                    </div>
                  </div>
                )}

                {/* Discount Rate (Admin Only) */}
                {user?.role === 'admin' && (
                  <div className="space-y-2 sm:col-span-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Default Discount (%)</label>
                    <div className="relative group">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold z-10">%</span>
                      <input 
                        type="number"
                        name="discountRate"
                        min="0"
                        max="100"
                        value={formData.discountRate}
                        onChange={handleChange}
                        className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-blue-500 transition-all font-medium"
                        placeholder="0-100%"
                      />
                    </div>
                  </div>
                )}

                {/* Change Password Section */}
                <div className="sm:col-span-2 mt-4">
                  <h4 className="text-sm font-bold text-slate-400 mb-4 flex items-center gap-2">
                    <Lock size={16} className="text-blue-500" />
                    Change Password (Leave blank to keep current)
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">New Password</label>
                      <input 
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-blue-500 transition-all font-medium"
                        placeholder="••••••••"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Confirm New Password</label>
                      <input 
                        type="password"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-blue-500 transition-all font-medium"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <button 
                  type="submit"
                  disabled={mutation.isPending}
                  className="w-full sm:w-auto px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/20 disabled:opacity-50"
                >
                  {mutation.isPending ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                  Save Changes
                </button>
              </div>
            </form>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};

export default Profile;
