import { useState } from 'react';
import { LayoutDashboard, ShoppingCart, Package, Users, BarChart3, Sparkles, UserCog, X, Menu, User } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

const Navbar = () => {
  const location = useLocation();
  const { user } = useSelector(state => state.auth);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { icon: <LayoutDashboard size={18} />, label: 'Dashboard', path: '/' },
    { icon: <ShoppingCart size={18} />, label: 'POS', path: '/pos' },
    { icon: <Package size={18} />, label: 'Inventory', path: '/inventory' },
    { icon: <Users size={18} />, label: 'Customers', path: '/customers' },
    { icon: <BarChart3 size={18} />, label: 'Reports', path: '/reports' },
    { icon: <Sparkles size={18} />, label: 'AI Helper', path: '/ai' },
    ...(user?.role === 'admin' || user?.role === 'manager'
      ? [{ icon: <UserCog size={18} />, label: 'Staff', path: '/staff' }]
      : []),
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* ── Desktop Navbar ── */}
      <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-7xl hidden md:block">
        <div className="bg-slate-900/40 backdrop-blur-2xl border border-slate-700/50 rounded-2xl px-6 py-3 flex items-center justify-between shadow-2xl gap-8">
          {/* Logo */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
              <ShoppingCart className="text-white" size={22} />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent capitalize">
              {user?.shopName || 'Grocory'}<span className="text-blue-500">{!user?.shopName && 'AI'}</span>
            </span>
          </div>

          {/* Links */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl transition-all whitespace-nowrap text-sm font-medium ${
                  isActive(item.path)
                    ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                {item.icon}
                <span className="hidden lg:block">{item.label}</span>
              </Link>
            ))}
          </div>

          {/* Profile */}
          <Link to="/profile" className="flex items-center gap-3 border-l border-slate-800 pl-5 hover:opacity-80 transition-opacity group flex-shrink-0">
            <div className="text-right hidden sm:block">
              <p className="text-[10px] text-slate-500">Welcome,</p>
              <p className="text-sm font-semibold truncate max-w-[100px]">{user?.name || 'User'}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 border-2 border-slate-700/50 flex items-center justify-center text-white font-bold group-hover:scale-110 transition-transform overflow-hidden flex-shrink-0">
              {user?.profileImage
                ? <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" />
                : user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
          </Link>
        </div>
      </nav>

      {/* ── Mobile Top Bar ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 md:hidden">
        <div className="bg-slate-900/80 backdrop-blur-2xl border-b border-slate-700/50 px-4 py-3 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <ShoppingCart className="text-white" size={16} />
            </div>
            <span className="text-base font-bold text-white capitalize">
              {user?.shopName || 'GrocoryAI'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/profile">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-white text-xs font-bold overflow-hidden border border-slate-700/50">
                {user?.profileImage
                  ? <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" />
                  : user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
            </Link>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white transition-colors"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Slide-down Menu */}
        {mobileOpen && (
          <div className="bg-slate-900/95 backdrop-blur-2xl border-b border-slate-700/50 px-4 pb-4">
            <div className="grid grid-cols-2 gap-2 pt-3">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2 px-4 py-3 rounded-xl transition-all text-sm font-medium ${
                    isActive(item.path)
                      ? 'bg-blue-600/20 text-blue-400 border border-blue-500/20'
                      : 'text-slate-400 bg-slate-800/50 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-slate-800 flex items-center gap-3 px-1">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-white text-xs font-bold overflow-hidden border border-slate-700/50 flex-shrink-0">
                {user?.profileImage
                  ? <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" />
                  : user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{user?.name}</p>
                <p className="text-[10px] text-slate-500 capitalize">{user?.role}</p>
              </div>
            </div>
          </div>
        )}
      </nav>
    </>
  );
};

export default Navbar;
