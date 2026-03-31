import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent } from '../../components/ui/card';
import { toast } from 'sonner';

const CustomerMenu = () => {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState(searchParams.get('mode') || 'dine_in');
  const [cart, setCart] = useState([]);

  useEffect(() => {
    fetchMenu();
  }, [mode]);

  const fetchMenu = async () => {
    try {
      const response = await api.get(`/menu/public/${slug}?mode=${mode}`);
      setItems(response.data);
    } catch (error) {
      console.error('Error fetching menu:', error);
    } finally {
      setLoading(false);
    }
  };

  const changeMode = (newMode) => {
    setMode(newMode);
    setSearchParams({ mode: newMode });
  };

  const addToCart = (item) => {
    setCart([...cart, item]);
    toast.success(`${item.name} added to cart!`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <button onClick={() => navigate(`/${slug}`)} className="text-sm text-teal-600 hover:underline">
              ← Back to Home
            </button>
            <h1 className="text-2xl font-bold">Menu</h1>
            <Button onClick={() => navigate(`/${slug}/cart`)} variant="outline">
              🛒 Cart ({cart.length})
            </Button>
          </div>
        </div>
      </div>

      {/* Mode Selector */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex gap-2">
            <Button
              variant={mode === 'dine_in' ? 'default' : 'outline'}
              onClick={() => changeMode('dine_in')}
              data-testid="mode-dine-in"
            >
              🍽️ Dine-In
            </Button>
            <Button
              variant={mode === 'takeout' ? 'default' : 'outline'}
              onClick={() => changeMode('takeout')}
              data-testid="mode-takeout"
            >
              📦 Takeout
            </Button>
            <Button
              variant={mode === 'delivery' ? 'default' : 'outline'}
              onClick={() => changeMode('delivery')}
              data-testid="mode-delivery"
            >
              🚚 Delivery
            </Button>
          </div>
          <p className="text-sm text-gray-600 mt-2">
            Showing items available for <strong>{mode.replace('_', '-')}</strong>
          </p>
        </div>
      </div>

      {/* Menu Items */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="text-center py-12">Loading menu...</div>
        ) : items.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">No items available for {mode.replace('_', '-')} mode.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <Card key={item.id} data-testid={`menu-item-${item.id}`}>
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg">{item.name}</h3>
                    <Badge variant={item.is_veg ? 'success' : 'destructive'}>
                      {item.is_veg ? '🌱 Veg' : '🍖 Non-Veg'}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">{item.description}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold text-teal-600">
                      ₹{(item.base_price / 100).toFixed(2)}
                    </span>
                    <Button onClick={() => addToCart(item)} size="sm">
                      Add to Cart
                    </Button>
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

export default CustomerMenu;