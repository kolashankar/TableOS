import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';
import { MapPin, Phone, Mail, Clock, UtensilsCrossed, Truck, ShoppingBag } from 'lucide-react';

const CustomerHome = () => {
  const { slug } = useParams();
  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/public/config/${slug || 'demo'}`).then(res => setTenant(res.data)).catch(console.error).finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-[#0a0f1c] text-white">Loading...</div>;
  if (!tenant) return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0f1c]">
      <div className="text-center"><h1 className="text-3xl font-bold text-white mb-2">Restaurant Not Found</h1><p className="text-slate-400">This restaurant doesn't exist.</p></div>
    </div>
  );

  const modeButtons = [
    { mode: 'dine_in', label: 'Dine In', icon: UtensilsCrossed, enabled: tenant.order_modes?.dine_in },
    { mode: 'takeout', label: 'Takeout', icon: ShoppingBag, enabled: tenant.order_modes?.takeout },
    { mode: 'delivery', label: 'Delivery', icon: Truck, enabled: tenant.order_modes?.delivery },
  ];

  return (
    <div className="min-h-screen bg-[#0a0f1c]" data-testid="customer-home-page">
      {/* Hero */}
      <div className="relative h-[50vh] min-h-[360px] bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djZoNnYtNmgtNnptMC0xMHY2aDZ2LTZoLTZ6bTEwIDB2Nmg2di02aC02em0wIDEwdjZoNnYtNmgtNnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30" />
        <div className="relative z-10 text-center text-white px-6">
          <h1 className="text-4xl sm:text-5xl font-black mb-3 tracking-tight">{tenant.business_name}</h1>
          <p className="text-lg sm:text-xl text-white/80 mb-8 max-w-lg mx-auto">{tenant.tagline || 'Delicious food, made with love'}</p>
          <div className="flex gap-3 justify-center flex-wrap">
            {modeButtons.filter(m => m.enabled).map(m => (
              <Button key={m.mode} size="lg" onClick={() => navigate(`/${slug}/menu?mode=${m.mode}`)} className="bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 text-white h-12 px-6 text-base" data-testid={`mode-${m.mode}`}>
                <m.icon className="h-5 w-5 mr-2" /> {m.label}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="max-w-5xl mx-auto px-6 py-12 space-y-10">
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h2 className="text-xl font-bold text-white mb-4">About Us</h2>
            <p className="text-slate-300 leading-relaxed">{tenant.description || `Welcome to ${tenant.business_name}!`}</p>
            {tenant.contact && (
              <div className="mt-6 space-y-3">
                {tenant.contact.phone && <div className="flex items-center gap-3 text-slate-300"><Phone className="h-4 w-4 text-emerald-400" /><a href={`tel:${tenant.contact.phone}`} className="hover:text-emerald-400">{tenant.contact.phone}</a></div>}
                {tenant.contact.email && <div className="flex items-center gap-3 text-slate-300"><Mail className="h-4 w-4 text-emerald-400" /><a href={`mailto:${tenant.contact.email}`} className="hover:text-emerald-400">{tenant.contact.email}</a></div>}
                {tenant.contact.address && <div className="flex items-center gap-3 text-slate-300"><MapPin className="h-4 w-4 text-emerald-400" /><span>{tenant.contact.address}</span></div>}
              </div>
            )}
          </div>

          <div>
            <h2 className="text-xl font-bold text-white mb-4">Hours</h2>
            {tenant.operating_hours ? (
              <div className="space-y-2">
                {Object.entries(tenant.operating_hours).map(([day, hours]) => (
                  <div key={day} className="flex justify-between items-center py-2 border-b border-[#1e293b]">
                    <span className="text-white capitalize text-sm">{day}</span>
                    <span className="text-slate-400 text-sm">{hours.closed ? 'Closed' : `${hours.open} - ${hours.close}`}</span>
                  </div>
                ))}
              </div>
            ) : <p className="text-slate-400">Open daily: 9:00 AM - 10:00 PM</p>}
          </div>
        </div>

        <div className="text-center">
          <Button size="lg" onClick={() => navigate(`/${slug}/menu`)} className="bg-emerald-500 hover:bg-emerald-600 text-white h-12 px-8 text-base" data-testid="view-full-menu-button">
            View Full Menu
          </Button>
        </div>
      </div>

      <footer className="bg-[#111827] border-t border-[#1e293b] py-6 text-center">
        <p className="text-slate-400 text-sm">&copy; 2026 {tenant.business_name}</p>
        <p className="text-slate-500 text-xs mt-1">Powered by TableOS</p>
      </footer>
    </div>
  );
};

export default CustomerHome;
