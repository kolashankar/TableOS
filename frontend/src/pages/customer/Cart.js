import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { ArrowLeft, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';

const Cart = () => {
  const { slug } = useParams();
  const [cart, setCart] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem(`cart_${slug}`) || '[]');
    setCart(saved);
  }, [slug]);

  const save = (updated) => { setCart(updated); localStorage.setItem(`cart_${slug}`, JSON.stringify(updated)); };
  const updateQty = (id, delta) => save(cart.map(c => c.id === id ? { ...c, qty: Math.max(0, c.qty + delta) } : c).filter(c => c.qty > 0));
  const removeItem = (id) => save(cart.filter(c => c.id !== id));
  const clearCart = () => save([]);

  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + tax;

  return (
    <div className="min-h-screen bg-[#0a0f1c]" data-testid="cart-page">
      <nav className="bg-[#111827] border-b border-[#1e293b] px-4 py-3 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate(`/${slug}/menu`)} className="text-slate-300 hover:text-white hover:bg-[#1e293b]"><ArrowLeft className="h-4 w-4" /></Button>
          <span className="text-white font-bold text-sm">Your Cart</span>
        </div>
        {cart.length > 0 && <Button variant="ghost" size="sm" onClick={clearCart} className="text-red-400 hover:text-red-300 text-xs" data-testid="clear-cart-button">Clear All</Button>}
      </nav>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        {cart.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingBag className="h-12 w-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 text-lg">Your cart is empty</p>
            <Button onClick={() => navigate(`/${slug}/menu`)} className="mt-4 bg-emerald-500 hover:bg-emerald-600" data-testid="browse-menu-button">Browse Menu</Button>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              {cart.map(item => (
                <Card key={item.id} className="bg-[#111827] border-[#1e293b]" data-testid={`cart-item-${item.id}`}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${item.is_veg ? 'bg-green-400' : 'bg-red-400'}`} />
                        <span className="text-white text-sm font-medium">{item.name}</span>
                      </div>
                      <p className="text-emerald-400 text-sm mt-1">Rs. {(item.price / 100).toFixed(0)} each</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => updateQty(item.id, -1)} className="w-7 h-7 rounded bg-[#1e293b] text-white flex items-center justify-center hover:bg-[#334155]" data-testid={`cart-decrease-${item.id}`}><Minus className="h-3 w-3" /></button>
                        <span className="text-white font-bold text-sm w-6 text-center">{item.qty}</span>
                        <button onClick={() => updateQty(item.id, 1)} className="w-7 h-7 rounded bg-[#1e293b] text-white flex items-center justify-center hover:bg-[#334155]" data-testid={`cart-increase-${item.id}`}><Plus className="h-3 w-3" /></button>
                      </div>
                      <span className="text-white font-semibold text-sm w-16 text-right">Rs. {(item.price * item.qty / 100).toFixed(0)}</span>
                      <button onClick={() => removeItem(item.id)} className="text-red-400 hover:text-red-300" data-testid={`cart-remove-${item.id}`}><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="bg-[#111827] border-[#1e293b]" data-testid="cart-summary">
              <CardContent className="p-4 space-y-2">
                <div className="flex justify-between text-slate-300 text-sm"><span>Subtotal</span><span>Rs. {(subtotal / 100).toFixed(0)}</span></div>
                <div className="flex justify-between text-slate-300 text-sm"><span>GST (5%)</span><span>Rs. {(tax / 100).toFixed(0)}</span></div>
                <div className="border-t border-[#1e293b] pt-2 flex justify-between text-white font-bold"><span>Total</span><span className="text-emerald-400">Rs. {(total / 100).toFixed(0)}</span></div>
              </CardContent>
            </Card>

            <Button onClick={() => navigate(`/${slug}/checkout`)} className="w-full bg-emerald-500 hover:bg-emerald-600 h-12 text-base" data-testid="proceed-to-checkout-button">
              Proceed to Checkout &middot; Rs. {(total / 100).toFixed(0)}
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

export default Cart;
