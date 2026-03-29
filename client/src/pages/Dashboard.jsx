import GlassCard from '../components/ui/GlassCard';
import {
  TrendingUp, AlertTriangle, ShoppingBag, Receipt, Package,
  Loader2, RefreshCw, Clock, CheckCircle2, XCircle, Users, DollarSign
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { fetchDashboardStats, fetchProducts } from '../services/apiService';
import { useSelector } from 'react-redux';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { token, user } = useSelector(state => state.auth);
  const navigate = useNavigate();

  // Live clock
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const [lastRefreshed, setLastRefreshed] = useState(new Date());

  const { data: statsData, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: async () => {
      const data = await fetchDashboardStats(token);
      setLastRefreshed(new Date());
      return data;
    },
    enabled: !!token,
    refetchInterval: 30000,
  });

  const { data: products = [], isLoading: isLoadingProducts } = useQuery({
    queryKey: ['products'],
    queryFn: () => fetchProducts(token),
    enabled: !!token,
    refetchInterval: 60000,
  });

  const lowStockProducts = products.filter(p => p.stock < 10);
  const totalInventoryValue = products.reduce((acc, p) => acc + (p.price * (p.stock || 0)), 0);
  const avgOrderValue = statsData?.ordersToday ? (statsData.totalSales / statsData.ordersToday).toFixed(2) : '0.00';

  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  const stats = [
    {
      label: "Today's Revenue",
      value: `Rs.${(statsData?.totalSales || 0).toFixed(2)}`,
      sub: `${statsData?.ordersToday || 0} orders`,
      icon: <TrendingUp size={22} />,
      color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-500/20',
    },
    {
      label: 'All-Time Revenue',
      value: `Rs.${(statsData?.allTimeRevenue || 0).toLocaleString()}`,
      sub: 'Total earnings',
      icon: <DollarSign size={22} />,
      color: 'text-blue-400', bg: 'bg-blue-400/10', border: 'border-blue-500/20',
    },
    {
      label: 'Total Customers',
      value: statsData?.totalCustomers ?? '—',
      sub: 'Registered',
      icon: <Users size={22} />,
      color: 'text-purple-400', bg: 'bg-purple-400/10', border: 'border-purple-500/20',
      onClick: () => navigate('/customers'),
    },
    {
      label: 'Total Products',
      value: statsData?.totalProducts ?? '—',
      sub: `${lowStockProducts.length} low stock`,
      icon: <Package size={22} />,
      color: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-amber-500/20',
      onClick: () => navigate('/inventory'),
    },
  ];

  if (isLoading || isLoadingProducts) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="animate-spin text-blue-500" size={48} />
    </div>
  );

  return (
    <div className="space-y-6 h-full overflow-y-auto pr-4 custom-scrollbar pb-24">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            {greeting}, {user?.name?.split(' ')[0] || 'there'} 👋
          </h1>
          <p className="text-slate-500 text-sm mt-0.5 flex items-center gap-2">
            <Clock size={12} />
            {now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
            &nbsp;·&nbsp;
            {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-xs text-slate-600">Updated {lastRefreshed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-700/50 text-slate-400 hover:text-white hover:bg-slate-800 transition-all text-sm font-medium disabled:opacity-50`}
          >
            <RefreshCw size={14} className={isFetching ? 'animate-spin text-blue-400' : ''} />
            {isFetching ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, i) => (
          <GlassCard
            key={i}
            className={`flex items-center gap-5 border ${stat.border} ${stat.onClick ? 'cursor-pointer hover:scale-[1.02] active:scale-[0.98] transition-transform' : ''}`}
            onClick={stat.onClick}
          >
            <div className={`w-14 h-14 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center shadow-lg shrink-0`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">{stat.label}</p>
              <h3 className="text-xl font-bold mt-0.5">{stat.value}</h3>
              <p className="text-[10px] text-slate-600 mt-0.5">{stat.sub}</p>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Quick Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { label: 'Avg Order Value (Today)', value: `Rs.${avgOrderValue}` },
          { label: 'Inventory Value', value: `Rs.${totalInventoryValue.toLocaleString()}` },
          { label: 'Low Stock Alerts', value: `${lowStockProducts.length} products`, alert: lowStockProducts.length > 0 },
        ].map((m, i) => (
          <div key={i} className={`rounded-xl p-4 border ${m.alert ? 'bg-amber-500/5 border-amber-500/30' : 'bg-slate-900/40 border-slate-800/50'}`}>
            <p className="text-xs text-slate-500 uppercase tracking-wider">{m.label}</p>
            <p className={`text-lg font-bold mt-1 ${m.alert ? 'text-amber-400' : 'text-white'}`}>{m.value}</p>
          </div>
        ))}
      </div>

      {/* Recent Transactions + Low Stock */}
      <div className="grid grid-cols-12 gap-6">

        {/* Recent Orders */}
        <GlassCard className="col-span-12 lg:col-span-7 flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <Receipt size={18} className="text-blue-400" /> Recent Transactions
            </h3>
            <span className={`text-xs flex items-center gap-1 font-medium px-2 py-1 rounded-lg ${isFetching ? 'text-amber-400 bg-amber-400/10' : 'text-emerald-400 bg-emerald-400/10'}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${isFetching ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
              {isFetching ? 'Syncing...' : 'Live'}
            </span>
          </div>

          <div className="space-y-2 overflow-y-auto custom-scrollbar flex-1 min-h-0 max-h-72">
            {statsData?.recentOrders?.length > 0 ? statsData.recentOrders.map((order) => (
              <div key={order._id} className="flex items-center justify-between p-3 bg-slate-900/40 rounded-xl border border-slate-800/50 hover:border-blue-500/20 transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
                    <CheckCircle2 size={14} />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-200">{order.orderNo}</p>
                    <p className="text-[10px] text-slate-500 uppercase font-medium mt-0.5">
                      {order.paymentMethod} · {new Date(order.createdAt).toLocaleString('en-IN', {
                        day: '2-digit', month: 'short',
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
                <span className="font-bold text-emerald-400 text-sm">Rs.{order.total?.toFixed(2)}</span>
              </div>
            )) : (
              <div className="flex flex-col items-center justify-center h-32 text-slate-500">
                <ShoppingBag size={32} className="mb-2 opacity-30" />
                <p className="text-sm">No orders yet today</p>
                <button
                  onClick={() => navigate('/pos')}
                  className="mt-3 text-xs text-blue-400 hover:text-blue-300 font-medium border border-blue-500/20 px-3 py-1.5 rounded-lg hover:bg-blue-500/5 transition-all"
                >
                  Open POS Terminal →
                </button>
              </div>
            )}
          </div>
        </GlassCard>

        {/* Low Stock Alerts */}
        <GlassCard className="col-span-12 lg:col-span-5 flex flex-col border-amber-500/10">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <AlertTriangle size={18} className="text-amber-400" /> Low Stock Alerts
            </h3>
            <button
              onClick={() => navigate('/inventory')}
              className="text-xs text-blue-400 hover:text-blue-300 font-medium transition-colors"
            >
              View All →
            </button>
          </div>

          <div className="space-y-2 overflow-y-auto custom-scrollbar flex-1 min-h-0 max-h-72">
            {lowStockProducts.length > 0 ? lowStockProducts.map((product) => (
              <div key={product._id} className="flex items-center justify-between p-3 bg-amber-500/5 rounded-xl border border-amber-500/20 hover:border-amber-500/40 transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
                    <Package size={14} />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-200">{product.name}</p>
                    <p className="text-[10px] text-slate-500 uppercase font-medium mt-0.5">{product.category}</p>
                  </div>
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-lg flex items-center gap-1 ${
                  product.stock === 0
                    ? 'bg-red-500/20 text-red-400'
                    : 'bg-amber-500/20 text-amber-400'
                }`}>
                  {product.stock === 0 ? <XCircle size={11} /> : <AlertTriangle size={11} />}
                  {product.stock === 0 ? 'Out of Stock' : `${product.stock} left`}
                </span>
              </div>
            )) : (
              <div className="flex flex-col items-center justify-center h-32 text-slate-500">
                <CheckCircle2 size={32} className="mb-2 text-emerald-400/60" />
                <p className="text-sm text-emerald-400 font-medium">All products well-stocked</p>
              </div>
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default Dashboard;
