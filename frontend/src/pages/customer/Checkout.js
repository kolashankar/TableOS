import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { toast } from 'sonner';
import api from '../../services/api';

const Checkout = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [orderType, setOrderType] = useState('DINE_IN');
  const [formData, setFormData] = useState({
    guest_name: '',
    guest_phone: '',
    delivery_address: '',
    special_instructions: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Mock order placement
      const orderData = {
        type: orderType,
        items: [], // Would come from cart
        guest_name: formData.guest_name,
        guest_phone: formData.guest_phone,
        delivery_address: orderType === 'DELIVERY' ? { line1: formData.delivery_address } : null,
        special_instructions: formData.special_instructions,
        payment_method: 'cash'
      };

      const response = await api.post(`/orders?tenant_slug=${slug}`, orderData);
      toast.success('Order placed successfully!');
      navigate(`/${slug}/order/${response.data.id}`);
    } catch (error) {
      toast.error('Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <button onClick={() => navigate(-1)} className="text-sm text-teal-600 hover:underline">
            ← Back to Cart
          </button>
          <h1 className="text-2xl font-bold mt-2">Checkout</h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Order Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Order Type */}
              <div>
                <label className="block text-sm font-medium mb-2">Order Type</label>
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    type="button"
                    variant={orderType === 'DINE_IN' ? 'default' : 'outline'}
                    onClick={() => setOrderType('DINE_IN')}
                  >
                    Dine-In
                  </Button>
                  <Button
                    type="button"
                    variant={orderType === 'TAKEOUT' ? 'default' : 'outline'}
                    onClick={() => setOrderType('TAKEOUT')}
                  >
                    Takeout
                  </Button>
                  <Button
                    type="button"
                    variant={orderType === 'DELIVERY' ? 'default' : 'outline'}
                    onClick={() => setOrderType('DELIVERY')}
                  >
                    Delivery
                  </Button>
                </div>
              </div>

              <Input
                placeholder="Your Name"
                value={formData.guest_name}
                onChange={(e) => setFormData({ ...formData, guest_name: e.target.value })}
                required
              />

              <Input
                placeholder="Phone Number"
                value={formData.guest_phone}
                onChange={(e) => setFormData({ ...formData, guest_phone: e.target.value })}
                required
              />

              {orderType === 'DELIVERY' && (
                <textarea
                  placeholder="Delivery Address"
                  value={formData.delivery_address}
                  onChange={(e) => setFormData({ ...formData, delivery_address: e.target.value })}
                  className="w-full p-3 border rounded-md"
                  rows="3"
                  required
                />
              )}

              <textarea
                placeholder="Special Instructions (optional)"
                value={formData.special_instructions}
                onChange={(e) => setFormData({ ...formData, special_instructions: e.target.value })}
                className="w-full p-3 border rounded-md"
                rows="2"
              />

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? 'Placing Order...' : 'Place Order'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Checkout;