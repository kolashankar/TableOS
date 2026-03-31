import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import api from '../../services/api';

const OrderTracking = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
    // In production, set up Socket.io for real-time updates
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      const response = await api.get(`/orders/${orderId}`);
      setOrder(response.data);
    } catch (error) {
      console.error('Error fetching order:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Order Not Found</h1>
          <p className="text-gray-600">We couldn't find this order.</p>
        </div>
      </div>
    );
  }

  const statusSteps = {
    DINE_IN: ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED'],
    TAKEOUT: ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'PICKED_UP'],
    DELIVERY: ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY', 'DELIVERED']
  };

  const steps = statusSteps[order.type] || [];
  const currentStepIndex = steps.indexOf(order.status);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold">Order Tracking</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <Card className="mb-6">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-2xl">Order {order.order_number}</CardTitle>
                <p className="text-sm text-gray-600 mt-1">
                  {new Date(order.created_at).toLocaleString()}
                </p>
              </div>
              <Badge>{order.status}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <p className="text-3xl font-bold text-teal-600">
                ₹{(order.total_amount / 100).toFixed(2)}
              </p>
            </div>

            {/* Order Progress */}
            <div className="mt-8">
              <h3 className="font-semibold mb-4">Order Status</h3>
              <div className="space-y-4">
                {steps.map((step, index) => {
                  const isCompleted = index <= currentStepIndex;
                  const isCurrent = index === currentStepIndex;

                  return (
                    <div key={step} className="flex items-center gap-4">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          isCompleted
                            ? 'bg-green-600 text-white'
                            : 'bg-gray-300 text-gray-600'
                        }`}
                      >
                        {isCompleted ? '✓' : index + 1}
                      </div>
                      <div className="flex-1">
                        <p
                          className={`font-medium ${
                            isCurrent ? 'text-teal-600' : isCompleted ? 'text-gray-900' : 'text-gray-400'
                          }`}
                        >
                          {step.replace('_', ' ')}
                        </p>
                        {isCurrent && (
                          <p className="text-sm text-gray-600">In progress...</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {order.type === 'DINE_IN' && order.serve_otp && (
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <p className="font-semibold mb-2">Your OTP:</p>
                <p className="text-3xl font-mono font-bold text-teal-600">{order.serve_otp}</p>
                <p className="text-sm text-gray-600 mt-2">
                  Show this OTP to your waiter when your order is ready.
                </p>
              </div>
            )}

            {order.type === 'TAKEOUT' && order.pickup_token && (
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <p className="font-semibold mb-2">Your Pickup Token:</p>
                <p className="text-3xl font-mono font-bold text-teal-600">{order.pickup_token}</p>
                <p className="text-sm text-gray-600 mt-2">
                  Show this at the counter when collecting your order.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default OrderTracking;