import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { ArrowLeft, CheckCircle2, Clock, ChefHat, Truck, Package } from 'lucide-react';

const statusSteps = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY'];
const deliverySteps = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY', 'DELIVERED'];

const statusIcons = {
  PENDING: Clock,
  CONFIRMED: CheckCircle2,
  PREPARING: ChefHat,
  READY: Package,
  OUT_FOR_DELIVERY: Truck,
  DELIVERED: CheckCircle2,
  SERVED: CheckCircle2,
  PICKED_UP: CheckCircle2,
};

const OrderTracking = () => {
  const { slug, orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetch = () => api.get(`/orders/${orderId}`).then(res => setOrder(res.data)).catch(console.error).finally(() => setLoading(false));
    fetch();
    const interval = setInterval(fetch, 10000);
    return () => clearInterval(interval);
  }, [orderId]);

  if (loading) return <div className="min-h-screen bg-[#0a0f1c] flex items-center justify-center text-white">Loading...</div>;
  if (!order) return <div className="min-h-screen bg-[#0a0f1c] flex items-center justify-center text-white">Order not found</div>;

  const steps = order.type === 'DELIVERY' ? deliverySteps : statusSteps;
  const currentIdx = steps.indexOf(order.status);

  return (
    <div className="min-h-screen bg-[#0a0f1c]" data-testid="order-tracking-page">
      <nav className="bg-[#111827] border-b border-[#1e293b] px-4 py-3 flex items-center gap-3 sticky top-0 z-50">
        <Button variant="ghost" size="sm" onClick={() => navigate(`/${slug}/menu`)} className="text-slate-300 hover:text-white hover:bg-[#1e293b]"><ArrowLeft className="h-4 w-4" /></Button>
        <span className="text-white font-bold text-sm">Order {order.order_number}</span>
      </nav>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        {/* Status Progress */}
        <Card className="bg-[#111827] border-[#1e293b]" data-testid="order-status-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <Badge className={order.status === 'CANCELLED' ? 'bg-red-500/20 text-red-300 border-red-500/30' : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'} data-testid="order-status-badge">{order.status.replace(/_/g, ' ')}</Badge>
              <span className="text-emerald-400 font-bold">Rs. {(order.total_amount / 100).toFixed(0)}</span>
            </div>

            {order.status !== 'CANCELLED' && (
              <div className="flex items-center justify-between relative">
                <div className="absolute top-4 left-0 right-0 h-0.5 bg-[#1e293b]" />
                <div className="absolute top-4 left-0 h-0.5 bg-emerald-400 transition-all" style={{ width: `${Math.max(0, currentIdx / (steps.length - 1) * 100)}%` }} />
                {steps.map((step, idx) => {
                  const Icon = statusIcons[step] || Clock;
                  const done = idx <= currentIdx;
                  return (
                    <div key={step} className="relative z-10 flex flex-col items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${done ? 'bg-emerald-500' : 'bg-[#1e293b] border border-[#334155]'}`}>
                        <Icon className={`h-4 w-4 ${done ? 'text-white' : 'text-slate-500'}`} />
                      </div>
                      <span className={`text-[10px] mt-2 ${done ? 'text-emerald-400' : 'text-slate-500'}`}>{step.replace(/_/g, ' ')}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Order Details */}
        <Card className="bg-[#111827] border-[#1e293b]">
          <CardHeader><CardTitle className="text-white text-base">Order Details</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between text-slate-400 text-xs"><span>Type</span><span className="text-white">{order.type.replace('_', ' ')}</span></div>
            <div className="flex justify-between text-slate-400 text-xs"><span>Placed</span><span className="text-white">{new Date(order.created_at).toLocaleString()}</span></div>
            {order.guest_name && <div className="flex justify-between text-slate-400 text-xs"><span>Name</span><span className="text-white">{order.guest_name}</span></div>}
            <div className="border-t border-[#1e293b] pt-2 mt-2">
              {(order.items || []).map((item, idx) => (
                <div key={idx} className="flex justify-between text-slate-300 text-sm py-1">
                  <span>{item.quantity}x {item.name}</span>
                  <span>Rs. {(item.total_price / 100).toFixed(0)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-[#1e293b] pt-2">
              <div className="flex justify-between text-white font-bold"><span>Total</span><span className="text-emerald-400">Rs. {(order.total_amount / 100).toFixed(0)}</span></div>
            </div>
          </CardContent>
        </Card>

        {order.serve_otp && (
          <Card className="bg-emerald-500/10 border-emerald-500/30" data-testid="serve-otp-card">
            <CardContent className="p-4 text-center">
              <p className="text-emerald-300 text-sm">Your serve OTP</p>
              <p className="text-3xl font-black text-white mt-1 tracking-[0.3em]">{order.serve_otp}</p>
              <p className="text-slate-400 text-xs mt-2">Share with waiter when food arrives</p>
            </CardContent>
          </Card>
        )}

        <Button onClick={() => navigate(`/${slug}/menu`)} variant="outline" className="w-full border-[#334155] text-slate-300 hover:text-white hover:bg-[#1e293b]" data-testid="order-more-button">Order More</Button>
      </div>
    </div>
  );
};

export default OrderTracking;
