import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { toast } from 'sonner';
import { ChefHat, LogOut, RefreshCw, Clock, Flame, CheckCircle } from 'lucide-react';

const KitchenDisplay = () => {
  const [queue, setQueue] = useState({ pending: [], preparing: [], ready: [] });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => { fetchQueue(); const iv = setInterval(fetchQueue, 15000); return () => clearInterval(iv); }, []);

  const fetchQueue = async () => {
    try {
      const res = await api.get('/kitchen/queue');
      setQueue(res.data);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const startPreparing = async (orderId) => {
    try { await api.patch(`/kitchen/orders/${orderId}/start`); toast.success('Started preparing'); fetchQueue(); } catch (e) { toast.error('Failed'); }
  };

  const markReady = async (orderId) => {
    try { await api.patch(`/kitchen/orders/${orderId}/ready`); toast.success('Marked ready'); fetchQueue(); } catch (e) { toast.error('Failed'); }
  };

  const columns = [
    { key: 'pending', title: 'New Orders', icon: Clock, color: 'text-amber-400', borderColor: 'border-amber-500/30', action: startPreparing, actionLabel: 'Start Cooking', actionColor: 'bg-amber-500 hover:bg-amber-600' },
    { key: 'preparing', title: 'Preparing', icon: Flame, color: 'text-cyan-400', borderColor: 'border-cyan-500/30', action: markReady, actionLabel: 'Mark Ready', actionColor: 'bg-emerald-500 hover:bg-emerald-600' },
    { key: 'ready', title: 'Ready to Serve', icon: CheckCircle, color: 'text-emerald-400', borderColor: 'border-emerald-500/30' },
  ];

  return (
    <div className="min-h-screen bg-[#0a0f1c]" data-testid="kitchen-display">
      <nav className="bg-[#111827] border-b border-[#1e293b] px-4 py-3 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <ChefHat className="h-5 w-5 text-orange-400" />
          <span className="text-white font-bold">Kitchen Display</span>
          <Badge className="bg-orange-500/20 text-orange-300 border-orange-500/30 text-xs">KDS</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={fetchQueue} className="text-slate-300 hover:text-white" data-testid="kitchen-refresh"><RefreshCw className="h-4 w-4" /></Button>
          <Button variant="ghost" size="sm" onClick={() => { localStorage.clear(); navigate('/login'); }} className="text-slate-400 hover:text-red-400" data-testid="kitchen-logout"><LogOut className="h-4 w-4" /></Button>
        </div>
      </nav>

      <div className="p-4">
        {loading ? <p className="text-slate-400 text-center py-8">Loading kitchen queue...</p> : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {columns.map(col => (
              <div key={col.key}>
                <div className="flex items-center gap-2 mb-3">
                  <col.icon className={`h-5 w-5 ${col.color}`} />
                  <h2 className={`font-bold ${col.color}`}>{col.title}</h2>
                  <Badge className="bg-[#1e293b] text-slate-300 border-[#334155] ml-auto">{queue[col.key]?.length || 0}</Badge>
                </div>
                <div className="space-y-3">
                  {(queue[col.key] || []).length === 0 ? (
                    <Card className="bg-[#111827] border-[#1e293b]"><CardContent className="p-6 text-center text-slate-500 text-sm">No orders</CardContent></Card>
                  ) : (queue[col.key] || []).map(order => (
                    <Card key={order.id} className={`bg-[#111827] ${col.borderColor} border`} data-testid={`kitchen-order-${order.id}`}>
                      <CardContent className="p-4">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-white font-bold">{order.order_number}</span>
                          <Badge className="bg-[#1e293b] text-slate-300 border-[#334155] text-xs">{order.type?.replace('_', ' ')}</Badge>
                        </div>
                        <p className="text-slate-500 text-xs mb-2">{new Date(order.created_at).toLocaleTimeString()}</p>
                        <div className="space-y-1 mb-3">
                          {(order.items || []).map((item, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              <span className="text-white font-bold text-sm">{item.quantity}x</span>
                              <span className="text-slate-300 text-sm">{item.name}</span>
                              {item.notes && <span className="text-amber-400 text-xs italic">({item.notes})</span>}
                            </div>
                          ))}
                        </div>
                        {order.special_instructions && <p className="text-amber-300 text-xs italic mb-2">Note: {order.special_instructions}</p>}
                        {col.action && (
                          <Button size="sm" onClick={() => col.action(order.id)} className={`w-full ${col.actionColor} h-8 text-xs`} data-testid={`kitchen-action-${order.id}`}>
                            {col.actionLabel}
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default KitchenDisplay;
