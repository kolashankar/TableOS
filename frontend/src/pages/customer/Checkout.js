import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { toast } from 'sonner';
import { ArrowLeft, CreditCard, Banknote, Wallet } from 'lucide-react';

const Checkout = () => {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const mode = searchParams.get('mode') || 'dine_in';
  const [cart, setCart] = useState([]);
  const [form, setForm] = useState({ guest_name: '', guest_phone: '', payment_method: 'cash', special_instructions: '', table_id: '', delivery_address: { line1: '', city: '', pincode: '' } });
  const [loading, setLoading] = useState(false);
  const [tables, setTables] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem(`cart_${slug}`) || '[]');
    setCart(saved);
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.name) setForm(prev => ({ ...prev, guest_name: user.name, guest_phone: user.phone || '' }));
  }, [slug]);

  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + tax;

  const placeOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return toast.error('Cart is empty');
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      if (!token) { toast.error('Please login first'); navigate('/login'); return; }

      const orderData = {
        items: cart.map(c => ({ menu_item_id: c.id, quantity: c.qty })),
        type: mode.toUpperCase(),
        guest_name: form.guest_name,
        guest_phone: form.guest_phone,
        payment_method: form.payment_method,
        special_instructions: form.special_instructions,
        table_id: form.table_id || null,
        delivery_address: mode === 'delivery' ? form.delivery_address : null,
      };

      const res = await api.post(`/orders/?tenant_slug=${slug}`, orderData);
      localStorage.removeItem(`cart_${slug}`);
      toast.success('Order placed successfully!');
      navigate(`/${slug}/order/${res.data.id}`);
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0f1c]" data-testid="checkout-page">
      <nav className="bg-[#111827] border-b border-[#1e293b] px-4 py-3 flex items-center gap-3 sticky top-0 z-50">
        <Button variant="ghost" size="sm" onClick={() => navigate(`/${slug}/cart`)} className="text-slate-300 hover:text-white hover:bg-[#1e293b]"><ArrowLeft className="h-4 w-4" /></Button>
        <span className="text-white font-bold text-sm">Checkout</span>
        <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-xs">{mode.replace('_', ' ')}</Badge>
      </nav>

      <div className="max-w-2xl mx-auto px-4 py-6">
        <form onSubmit={placeOrder} className="space-y-4">
          <Card className="bg-[#111827] border-[#1e293b]">
            <CardHeader><CardTitle className="text-white text-base">Your Details</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Input placeholder="Your Name" value={form.guest_name} onChange={e => setForm({...form, guest_name: e.target.value})} required className="bg-[#1e293b] border-[#334155] text-white" data-testid="checkout-name-input" />
              <Input placeholder="Phone Number" value={form.guest_phone} onChange={e => setForm({...form, guest_phone: e.target.value})} className="bg-[#1e293b] border-[#334155] text-white" data-testid="checkout-phone-input" />
            </CardContent>
          </Card>

          {mode === 'delivery' && (
            <Card className="bg-[#111827] border-[#1e293b]">
              <CardHeader><CardTitle className="text-white text-base">Delivery Address</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <Input placeholder="Address Line 1" value={form.delivery_address.line1} onChange={e => setForm({...form, delivery_address: {...form.delivery_address, line1: e.target.value}})} required className="bg-[#1e293b] border-[#334155] text-white" data-testid="checkout-address-input" />
                <div className="grid grid-cols-2 gap-3">
                  <Input placeholder="City" value={form.delivery_address.city} onChange={e => setForm({...form, delivery_address: {...form.delivery_address, city: e.target.value}})} className="bg-[#1e293b] border-[#334155] text-white" />
                  <Input placeholder="Pincode" value={form.delivery_address.pincode} onChange={e => setForm({...form, delivery_address: {...form.delivery_address, pincode: e.target.value}})} className="bg-[#1e293b] border-[#334155] text-white" />
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="bg-[#111827] border-[#1e293b]">
            <CardHeader><CardTitle className="text-white text-base">Payment Method</CardTitle></CardHeader>
            <CardContent>
              <div className="flex gap-2">
                {[{ val: 'cash', label: 'Cash', icon: Banknote }, { val: 'upi', label: 'UPI', icon: Wallet }, { val: 'card', label: 'Card', icon: CreditCard }].map(p => (
                  <Button key={p.val} type="button" onClick={() => setForm({...form, payment_method: p.val})} variant="outline" className={`flex-1 ${form.payment_method === p.val ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-300' : 'bg-[#1e293b] border-[#334155] text-slate-400'}`} data-testid={`payment-${p.val}`}>
                    <p.icon className="h-4 w-4 mr-2" />{p.label}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Input placeholder="Special instructions (optional)" value={form.special_instructions} onChange={e => setForm({...form, special_instructions: e.target.value})} className="bg-[#1e293b] border-[#334155] text-white" data-testid="checkout-instructions-input" />

          <Card className="bg-[#111827] border-[#1e293b]" data-testid="checkout-summary">
            <CardContent className="p-4 space-y-2">
              {cart.map(c => (
                <div key={c.id} className="flex justify-between text-slate-300 text-sm"><span>{c.qty}x {c.name}</span><span>Rs. {(c.price * c.qty / 100).toFixed(0)}</span></div>
              ))}
              <div className="border-t border-[#1e293b] pt-2 space-y-1">
                <div className="flex justify-between text-slate-300 text-sm"><span>Subtotal</span><span>Rs. {(subtotal / 100).toFixed(0)}</span></div>
                <div className="flex justify-between text-slate-300 text-sm"><span>Tax (5%)</span><span>Rs. {(tax / 100).toFixed(0)}</span></div>
                <div className="flex justify-between text-white font-bold"><span>Total</span><span className="text-emerald-400">Rs. {(total / 100).toFixed(0)}</span></div>
              </div>
            </CardContent>
          </Card>

          <Button type="submit" disabled={loading || cart.length === 0} className="w-full bg-emerald-500 hover:bg-emerald-600 h-12 text-base" data-testid="place-order-button">
            {loading ? 'Placing Order...' : `Place Order - Rs. ${(total / 100).toFixed(0)}`}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Checkout;
