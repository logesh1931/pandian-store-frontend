import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, Package, ShoppingBag, IndianRupee, Clock, ChevronRight, TrendingUp } from 'lucide-react';
import API from '../../utils/api';

const STATUS_COLORS = {
  placed: 'bg-blue-100 text-blue-700',
  confirmed: 'bg-indigo-100 text-indigo-700',
  processing: 'bg-amber-100 text-amber-700',
  shipped: 'bg-purple-100 text-purple-700',
  out_for_delivery: 'bg-orange-100 text-orange-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

function StatCard({ icon, title, value, sub, color }) {
  return (
    <div className="bg-white rounded-xl p-5 border border-stone-100 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-stone-500 text-sm font-medium">{title}</p>
          <p className="text-2xl font-bold text-stone-900 mt-1">{value}</p>
          {sub && <p className="text-xs text-stone-400 mt-1">{sub}</p>}
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/admin/dashboard')
      .then(({ data }) => setStats(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-4 animate-pulse">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="h-28 bg-white rounded-xl border border-stone-100" />)}
      </div>
      <div className="h-64 bg-white rounded-xl border border-stone-100" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-stone-800">Dashboard</h1>
        <p className="text-stone-500 text-sm">Welcome back! Here's what's happening at Pandian Store.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<IndianRupee size={20} className="text-green-700" />}
          color="bg-green-100"
          title="Total Revenue"
          value={`₹${(stats?.totalRevenue || 0).toLocaleString('en-IN')}`}
          sub="All time"
        />
        <StatCard
          icon={<ShoppingBag size={20} className="text-blue-700" />}
          color="bg-blue-100"
          title="Total Orders"
          value={stats?.totalOrders || 0}
          sub={`${stats?.pendingOrders || 0} pending`}
        />
        <StatCard
          icon={<Package size={20} className="text-purple-700" />}
          color="bg-purple-100"
          title="Products"
          value={stats?.totalProducts || 0}
          sub="Active listings"
        />
        <StatCard
          icon={<Users size={20} className="text-amber-700" />}
          color="bg-amber-100"
          title="Customers"
          value={stats?.totalUsers || 0}
          sub="Registered users"
        />
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-xl border border-stone-100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100">
          <h2 className="font-semibold text-stone-800 flex items-center gap-2">
            <TrendingUp size={16} className="text-primary-600" /> Recent Orders
          </h2>
          <Link to="/admin/orders" className="text-primary-600 text-sm hover:underline flex items-center gap-1">
            View all <ChevronRight size={14} />
          </Link>
        </div>
        <div className="overflow-x-auto">
          {stats?.recentOrders?.length > 0 ? (
            <table className="w-full text-sm">
              <thead className="bg-stone-50 text-stone-500 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3 text-left">Order #</th>
                  <th className="px-5 py-3 text-left">Customer</th>
                  <th className="px-5 py-3 text-left">Items</th>
                  <th className="px-5 py-3 text-left">Amount</th>
                  <th className="px-5 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-left">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {stats.recentOrders.map(order => (
                  <tr key={order._id} className="hover:bg-stone-50 transition-colors">
                    <td className="px-5 py-3 font-mono font-semibold text-stone-700">#{order.orderNumber}</td>
                    <td className="px-5 py-3">
                      <div className="font-medium text-stone-800">{order.user?.name || 'N/A'}</div>
                      <div className="text-stone-400 text-xs">{order.user?.email}</div>
                    </td>
                    <td className="px-5 py-3 text-stone-500">{order.items?.length || 0} item{(order.items?.length || 0) !== 1 ? 's' : ''}</td>
                    <td className="px-5 py-3 font-semibold text-stone-800">₹{order.totalAmount?.toLocaleString('en-IN')}</td>
                    <td className="px-5 py-3">
                      <span className={`badge ${STATUS_COLORS[order.orderStatus] || 'bg-stone-100 text-stone-600'} capitalize`}>
                        {order.orderStatus?.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-stone-400 text-xs">
                      {new Date(order.createdAt).toLocaleDateString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="py-12 text-center text-stone-400">
              <Clock size={32} className="mx-auto mb-2 opacity-30" />
              <p>No orders yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { to: '/admin/products/new', label: 'Add Product', sub: 'List a new product', icon: <Package size={20} />, color: 'bg-purple-50 text-purple-700' },
          { to: '/admin/orders', label: 'Manage Orders', sub: `${stats?.pendingOrders || 0} pending orders`, icon: <ShoppingBag size={20} />, color: 'bg-blue-50 text-blue-700' },
          { to: '/admin/users', label: 'View Users', sub: `${stats?.totalUsers || 0} registered`, icon: <Users size={20} />, color: 'bg-amber-50 text-amber-700' },
        ].map(a => (
          <Link key={a.to} to={a.to} className="bg-white rounded-xl p-4 border border-stone-100 shadow-sm hover:shadow-md transition-shadow flex items-center gap-3 group">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${a.color}`}>{a.icon}</div>
            <div>
              <p className="font-semibold text-stone-800 text-sm group-hover:text-primary-600 transition-colors">{a.label}</p>
              <p className="text-xs text-stone-400">{a.sub}</p>
            </div>
            <ChevronRight size={16} className="ml-auto text-stone-300 group-hover:text-primary-600 transition-colors" />
          </Link>
        ))}
      </div>
    </div>
  );
}
