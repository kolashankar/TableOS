import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../../layouts/AppShell';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { toast } from 'sonner';
import { LayoutDashboard, UtensilsCrossed, ClipboardList, Armchair, UserCog, Settings, BarChart3, Star, Gift, Ticket, Palette, Clock, ChefHat, CheckCircle, XCircle, RefreshCw } from 'lucide-react';

const navItems = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { label: 'Menu Manager', path: '/admin/menu', icon: UtensilsCrossed },
  { label: 'Orders', path: '/admin/orders', icon: ClipboardList },
  { label: 'Tables', path: '/admin/tables', icon: Armchair },
  { label: 'Staff', path: '/admin/staff', icon: UserCog },
  { label: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
  { label: 'Reviews', path: '/admin/reviews', icon: Star },
  { label: 'Coupons', path: '/admin/coupons', icon: Ticket },
  { label: 'Loyalty', path: '/admin/loyalty', icon: Gift },
  { label: 'Templates', path: '/admin/templates', icon: Palette },
  { label: 'Settings', path: '/admin/settings', icon: Settings },
];

const statusColors = {
  PENDING: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  CONFIRMED: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  PREPARING: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  READY: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  SERVED: 'bg-green-500/20 text-green-300 border-green-500/30',
  OUT_FOR_DELIVERY: 'bg-violet-500/20 text-violet-300 border-violet-500/30',
  DELIVERED: 'bg-green-500/20 text-green-300 border-green-500/30',
  PICKED_UP: 'bg-green-500/20 text-green-300 border-green-500/30',
  CANCELLED: 'bg-red-500/20 text-red-300 border-red-500/30',
};

const nextStatus = {
  PENDING: 'CONFIRMED',
  CONFIRMED: 'PREPARING',
  PREPARING: 'READY',
  READY: 'SERVED',
};

const OrdersManager = () => {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => { fetchOrders(); }, [filter]);

  const fetchOrders = async () => {
    try {
      const params = filter ? { status: filter } : {};
      const res = await api.get('/orders', { params });
      setOrders(res.data);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const updateStatus = async (orderId, status) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status });
      toast.success(`Order updated to ${status}`);
      fetchOrders();
    } catch (e) { toast.error('Failed to update'); }
  };

  const cancelOrder = async (orderId) => {
    await updateStatus(orderId, 'CANCELLED');
  };

  const filters = ['', 'PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'DELIVERED', 'CANCELLED'];

  return (
    <AppShell role="admin" navItems={navItems} title="Orders" accentColor="emerald" badgeText="Admin">
      <div className="max-w-6xl mx-auto p-6 space-y-4" data-testid="orders-manager-page">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-white">Orders Manager</h1>
          <Button variant="ghost" size="sm" onClick={fetchOrders} className="text-slate-300 hover:text-white" data-testid="refresh-orders"><RefreshCw className="h-4 w-4" /></Button>
        </div>
        <div className="flex gap-2 flex-wrap">
          {filters.map(f => (
            <Badge key={f || 'all'} onClick={() => setFilter(f)} className={`cursor-pointer ${filter === f ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-[#1e293b] text-slate-400 border-[#334155] hover:text-white'}`} data-testid={`filter-${f || 'all'}`}>
              {f || 'All'}
            </Badge>
          ))}
        </div>

        {loading ? <p className="text-slate-400">Loading...</p> : orders.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-slate-400 text-lg">No orders yet</p>
            <p className="text-slate-500 text-sm mt-2">Orders will appear here when customers place them</p>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map(order => (
              <Card key={order.id} className="bg-[#111827] border-[#1e293b]" data-testid={`order-card-${order.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="text-white font-semibold">{order.order_number}</p>
                      <p className="text-slate-400 text-xs">{order.type.replace('_', ' ')} &middot; {new Date(order.created_at).toLocaleString()}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={statusColors[order.status] || 'bg-[#1e293b] text-slate-400'}>{order.status}</Badge>
                      <span className="text-emerald-400 font-bold">Rs. {(order.total_amount / 100).toFixed(0)}</span>
                    </div>
                  </div>
                  <div className="mb-3">
                    {(order.items || []).map((item, idx) => (
                      <div key={idx} className="flex justify-between text-sm text-slate-300 py-0.5">
                        <span>{item.quantity}x {item.name}</span>
                        <span className="text-slate-400">Rs. {(item.total_price / 100).toFixed(0)}</span>
                      </div>
                    ))}
                  </div>
                  {order.guest_name && <p className="text-slate-400 text-xs mb-2">Guest: {order.guest_name}</p>}
                  <div className="flex gap-2">
                    {nextStatus[order.status] && (
                      <Button size="sm" onClick={() => updateStatus(order.id, nextStatus[order.status])} className="bg-emerald-500 hover:bg-emerald-600" data-testid={`advance-order-${order.id}`}>
                        <CheckCircle className="h-3 w-3 mr-1" /> {nextStatus[order.status]}
                      </Button>
                    )}
                    {!['CANCELLED', 'SERVED', 'DELIVERED', 'PICKED_UP'].includes(order.status) && (
                      <Button size="sm" variant="outline" onClick={() => cancelOrder(order.id)} className="border-red-500/30 text-red-400 hover:bg-red-500/10" data-testid={`cancel-order-${order.id}`}>
                        <XCircle className="h-3 w-3 mr-1" /> Cancel
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
};

export default OrdersManager;
