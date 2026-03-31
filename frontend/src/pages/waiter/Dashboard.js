import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { toast } from 'sonner';
import { UtensilsCrossed, LogOut, RefreshCw, Users, Clock, CheckCircle, ChefHat, ArrowRight } from 'lucide-react';

const statusColors = {
  PENDING: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  CONFIRMED: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  PREPARING: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  READY: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  SERVED: 'bg-green-500/20 text-green-300 border-green-500/30',
  available: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  occupied: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
};

const WaiterDashboard = () => {
  const [tab, setTab] = useState('tables');
  const [tables, setTables] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => { fetchData(); }, [tab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (tab === 'tables') {
        const res = await api.get('/waiter/tables');
        setTables(res.data);
      } else {
        const res = await api.get('/waiter/orders');
        setOrders(res.data);
      }
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status });
      toast.success(`Order updated to ${status}`);
      fetchData();
    } catch (e) { toast.error('Failed to update'); }
  };

  const nextStatus = { PENDING: 'CONFIRMED', CONFIRMED: 'PREPARING', PREPARING: 'READY', READY: 'SERVED' };

  return (
    <div className="min-h-screen bg-[#0a0f1c]" data-testid="waiter-dashboard">
      <nav className="bg-[#111827] border-b border-[#1e293b] px-4 py-3 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <UtensilsCrossed className="h-5 w-5 text-amber-400" />
          <span className="text-white font-bold">Waiter Panel</span>
          <span className="text-slate-400 text-xs hidden sm:block">Hi, {user.name}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={fetchData} className="text-slate-300 hover:text-white" data-testid="waiter-refresh"><RefreshCw className="h-4 w-4" /></Button>
          <Button variant="ghost" size="sm" onClick={() => { localStorage.clear(); navigate('/login'); }} className="text-slate-400 hover:text-red-400" data-testid="waiter-logout"><LogOut className="h-4 w-4" /></Button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto p-4 space-y-4">
        <div className="flex gap-2">
          {['tables', 'orders'].map(t => (
            <Button key={t} size="sm" onClick={() => setTab(t)} className={tab === t ? 'bg-amber-500 hover:bg-amber-600' : 'bg-[#1e293b] text-slate-300 hover:text-white hover:bg-[#334155]'} data-testid={`waiter-tab-${t}`}>
              {t === 'tables' ? <><Users className="h-4 w-4 mr-1" />Tables</> : <><Clock className="h-4 w-4 mr-1" />Orders</>}
            </Button>
          ))}
        </div>

        {loading ? <p className="text-slate-400">Loading...</p> : tab === 'tables' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {tables.map(table => (
              <Card key={table.id} className={`bg-[#111827] border-[#1e293b] ${table.active_order ? 'border-amber-500/30' : ''}`} data-testid={`waiter-table-${table.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white font-medium text-sm">{table.name}</span>
                    <Badge className={statusColors[table.status] || 'bg-[#1e293b] text-slate-400'}>{table.status}</Badge>
                  </div>
                  <p className="text-slate-400 text-xs">{table.section} &middot; {table.capacity} seats</p>
                  {table.active_order && (
                    <div className="mt-2 p-2 rounded bg-amber-500/10 border border-amber-500/20">
                      <p className="text-amber-300 text-xs font-medium">{table.active_order.order_number}</p>
                      <Badge className={statusColors[table.active_order.status] || ''} >{table.active_order.status}</Badge>
                      {nextStatus[table.active_order.status] && (
                        <Button size="sm" onClick={() => updateOrderStatus(table.active_order.id, nextStatus[table.active_order.status])} className="mt-2 w-full bg-amber-500 hover:bg-amber-600 h-7 text-xs">
                          <ArrowRight className="h-3 w-3 mr-1" />{nextStatus[table.active_order.status]}
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {orders.length === 0 ? <p className="text-slate-400 text-center py-8">No active orders</p> : orders.map(order => (
              <Card key={order.id} className="bg-[#111827] border-[#1e293b]" data-testid={`waiter-order-${order.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <span className="text-white font-semibold text-sm">{order.order_number}</span>
                      <span className="text-slate-400 text-xs ml-2">{order.type.replace('_', ' ')}</span>
                    </div>
                    <Badge className={statusColors[order.status] || ''}>{order.status}</Badge>
                  </div>
                  <div className="space-y-1 mb-2">
                    {(order.items || []).map((item, idx) => (
                      <p key={idx} className="text-slate-300 text-xs">{item.quantity}x {item.name}</p>
                    ))}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-emerald-400 font-bold text-sm">Rs. {(order.total_amount / 100).toFixed(0)}</span>
                    {nextStatus[order.status] && (
                      <Button size="sm" onClick={() => updateOrderStatus(order.id, nextStatus[order.status])} className="bg-amber-500 hover:bg-amber-600 h-7 text-xs" data-testid={`waiter-advance-${order.id}`}>
                        <ArrowRight className="h-3 w-3 mr-1" />{nextStatus[order.status]}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default WaiterDashboard;
