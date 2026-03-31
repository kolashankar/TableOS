import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';
import { toast } from 'sonner';

const Cart = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [cart, setCart] = useState([]);

  const removeItem = (index) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    setCart(newCart);
    toast.success('Item removed from cart');
  };

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + item.base_price, 0);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <button onClick={() => navigate(-1)} className="text-sm text-teal-600 hover:underline">
            ← Back to Menu
          </button>
          <h1 className="text-2xl font-bold mt-2">Your Cart</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {cart.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-gray-500 mb-4">Your cart is empty</p>
              <Button onClick={() => navigate(`/${slug}/menu`)}>Browse Menu</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {cart.map((item, index) => (
              <Card key={index}>
                <CardContent className="p-4 flex justify-between items-center">
                  <div>
                    <h3 className="font-bold">{item.name}</h3>
                    <p className="text-sm text-gray-600">{item.description}</p>
                    <p className="text-teal-600 font-bold mt-1">
                      ₹{(item.base_price / 100).toFixed(2)}
                    </p>
                  </div>
                  <Button onClick={() => removeItem(index)} variant="outline" size="sm">
                    Remove
                  </Button>
                </CardContent>
              </Card>
            ))}

            <Card>
              <CardContent className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-lg">Subtotal:</span>
                  <span className="text-2xl font-bold text-teal-600">
                    ₹{(calculateTotal() / 100).toFixed(2)}
                  </span>
                </div>
                <Button onClick={() => navigate(`/${slug}/checkout`)} className="w-full" size="lg">
                  Proceed to Checkout
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;