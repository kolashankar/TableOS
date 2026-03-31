import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent } from '../../components/ui/card';

const CustomerHome = () => {
  const { slug } = useParams();
  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchTenant();
  }, [slug]);

  const fetchTenant = async () => {
    try {
      const response = await api.get(`/public/config/${slug || 'demo'}`);
      setTenant(response.data);
    } catch (error) {
      console.error('Error fetching tenant:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!tenant) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Restaurant Not Found</h1>
          <p className="text-gray-600">This restaurant doesn't exist or is not active.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div 
        className="relative h-96 bg-gradient-to-r from-teal-600 to-blue-600 flex items-center justify-center"
        style={{
          backgroundImage: tenant.banner_url ? `url(${tenant.banner_url})` : 'none',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="absolute inset-0 bg-black bg-opacity-40"></div>
        <div className="relative z-10 text-center text-white px-4">
          {tenant.logo_url && (
            <img src={tenant.logo_url} alt="Logo" className="w-24 h-24 mx-auto mb-4 rounded-full" />
          )}
          <h1 className="text-5xl font-bold mb-4">{tenant.business_name}</h1>
          <p className="text-xl mb-8">{tenant.tagline || 'Delicious food, delivered to you'}</p>
          <div className="flex gap-4 justify-center">
            {tenant.order_modes.dine_in && (
              <Button size="lg" onClick={() => navigate(`/${slug}/menu?mode=dine_in`)}>
                🍽️ Dine In
              </Button>
            )}
            {tenant.order_modes.takeout && (
              <Button size="lg" variant="outline" className="bg-white text-gray-900" onClick={() => navigate(`/${slug}/menu?mode=takeout`)}>
                📦 Takeout
              </Button>
            )}
            {tenant.order_modes.delivery && (
              <Button size="lg" variant="outline" className="bg-white text-gray-900" onClick={() => navigate(`/${slug}/menu?mode=delivery`)}>
                🚚 Delivery
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* About Section */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 gap-12">
          <div>
            <h2 className="text-3xl font-bold mb-4">About Us</h2>
            <p className="text-gray-700 leading-relaxed">
              {tenant.description || `Welcome to ${tenant.business_name}! We serve the best food in town with love and care. Order online and enjoy our delicious meals.`}
            </p>
            
            {tenant.contact && (
              <div className="mt-6 space-y-2">
                {tenant.contact.phone && (
                  <p className="flex items-center gap-2">
                    <span className="font-semibold">📞 Phone:</span>
                    <a href={`tel:${tenant.contact.phone}`} className="text-teal-600 hover:underline">
                      {tenant.contact.phone}
                    </a>
                  </p>
                )}
                {tenant.contact.email && (
                  <p className="flex items-center gap-2">
                    <span className="font-semibold">✉️ Email:</span>
                    <a href={`mailto:${tenant.contact.email}`} className="text-teal-600 hover:underline">
                      {tenant.contact.email}
                    </a>
                  </p>
                )}
                {tenant.contact.address && (
                  <p className="flex items-center gap-2">
                    <span className="font-semibold">📍 Address:</span>
                    <span className="text-gray-700">{tenant.contact.address}</span>
                  </p>
                )}
              </div>
            )}
          </div>

          <div>
            <h2 className="text-3xl font-bold mb-4">Operating Hours</h2>
            {tenant.operating_hours ? (
              <div className="space-y-2">
                {Object.entries(tenant.operating_hours).map(([day, hours]) => (
                  <div key={day} className="flex justify-between items-center border-b pb-2">
                    <span className="font-medium capitalize">{day}</span>
                    <span className="text-gray-600">
                      {hours.closed ? 'Closed' : `${hours.open} - ${hours.close}`}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600">Open daily: 9:00 AM - 10:00 PM</p>
            )}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
          <Button size="lg" onClick={() => navigate(`/${slug}/menu`)} className="text-lg px-8 py-6">
            View Full Menu →
          </Button>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p>© 2026 {tenant.business_name}. All rights reserved.</p>
          <p className="text-sm text-gray-400 mt-2">Powered by TableOS</p>
        </div>
      </footer>
    </div>
  );
};

export default CustomerHome;