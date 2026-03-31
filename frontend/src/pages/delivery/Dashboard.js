import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { toast } from 'sonner';
import { Truck, LogOut, RefreshCw, Package, MapPin, CheckCircle, Clock, History } from 'lucide-react';

const DeliveryDashboard = () => {
  const [tab, setTab] = useState('active');
  const [activeOrders, setActiveOrders] = useState([]);
  const [availableOrders, setAvailableOrders] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => { fetchData(); }, [tab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (tab === 'active') {
        const res = await api.get('/delivery/orders');
        setActiveOrders(res.data);
      } else if (tab === 'available') {
        const res = await api.get('/delivery/available');
        setAvailableOrders(res.data);
      } else {
        const res = await api.get('/delivery/history');
        setHistory(res.data);
      }
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const pickupOrder = async (orderId) => {
    try { await api.patch(`/delivery/orders/${orderId}/pickup`); toast.success('Order picked up!'); fetchData(); } catch (e) { toast.error('Failed'); }
  };

  const deliverOrder = async (orderId) => {
    try { await api.patch(`/delivery/orders/${orderId}/deliver`); toast.success('Order delivered!'); fetchData(); } catch (e) { toast.error('Failed'); }
  };

  const renderOrders = (orders, type) => {
    if (orders.length === 0) return <p className="text-slate-400 text-center py-8">No {type} orders</p>;
    return (
      <div className="space-y-3">
        {orders.map(order => (
          <Card key={order.id} className="bg-[#111827] border-[#1e293b]" data-testid={`delivery-order-${order.id}`}>
            <CardContent className="p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-white font-semibold">{order.order_number}</span>
                <Badge className={order.status === 'OUT_FOR_DELIVERY' ? 'bg-violet-500/20 text-violet-300 border-violet-500/30' : order.status === 'DELIVERED' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border-amber-500/30'}>{order.status?.replace(/_/g, ' ')}</Badge>
              </div>
              <div className="space-y-1 mb-2">
                {(order.items || []).map((item, idx) => (
                  <p key={idx} className="text-slate-300 text-xs">{item.quantity}x {item.name}</p>
                ))}
              </div>
              {order.delivery_address && (
                <div className="flex items-start gap-2 mb-2">
                  <MapPin className="h-3 w-3 text-emerald-400 mt-0.5 shrink-0" />
                  <span className="text-slate-400 text-xs">{order.delivery_address.line1}{order.delivery_address.city ? `, ${order.delivery_address.city}` : ''}</span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-emerald-400 font-bold text-sm">Rs. {(order.total_amount / 100).toFixed(0)}</span>
                {type === 'available' && (
                  <Button size="sm" onClick={() => pickupOrder(order.id)} className="bg-violet-500 hover:bg-violet-600 h-7 text-xs" data-testid={`pickup-order-${order.id}`}>
                    <Package className="h-3 w-3 mr-1" />Pick Up
                  </Button>
                )}
                {type === 'active' && order.status === 'OUT_FOR_DELIVERY' && (
                  <Button size="sm" onClick={() => deliverOrder(order.id)} className="bg-emerald-500 hover:bg-emerald-600 h-7 text-xs" data-testid={`deliver-order-${order.id}`}>
                    <CheckCircle className="h-3 w-3 mr-1" />Delivered
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#0a0f1c]" data-testid="delivery-dashboard">
      <nav className="bg-[#111827] border-b border-[#1e293b] px-4 py-3 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <Truck className="h-5 w-5 text-violet-400" />
          <span className="text-white font-bold">Delivery</span>
          <span className="text-slate-400 text-xs hidden sm:block">Hi, {user.name}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={fetchData} className="text-slate-300 hover:text-white" data-testid="delivery-refresh"><RefreshCw className="h-4 w-4" /></Button>
          <Button variant="ghost" size="sm" onClick={() => { localStorage.clear(); navigate('/login'); }} className="text-slate-400 hover:text-red-400" data-testid="delivery-logout"><LogOut className="h-4 w-4" /></Button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto p-4 space-y-4">
        <div className="flex gap-2">
          {[
            { key: 'active', label: 'My Deliveries', icon: Truck },
            { key: 'available', label: 'Available', icon: Package },
            { key: 'history', label: 'History', icon: History },
          ].map(t => (
            <Button key={t.key} size="sm" onClick={() => setTab(t.key)} className={tab === t.key ? 'bg-violet-500 hover:bg-violet-600' : 'bg-[#1e293b] text-slate-300 hover:text-white hover:bg-[#334155]'} data-testid={`delivery-tab-${t.key}`}>
              <t.icon className="h-4 w-4 mr-1" />{t.label}
            </Button>
          ))}
        </div>

        {loading ? <p className="text-slate-400 text-center py-8">Loading...</p> : (
          tab === 'active' ? renderOrders(activeOrders, 'active') :
          tab === 'available' ? renderOrders(availableOrders, 'available') :
          renderOrders(history, 'history')
        )}
      </div>
    </div>
  );
};

export default DeliveryDashboard;
