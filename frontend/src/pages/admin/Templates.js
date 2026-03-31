import React, { useEffect, useState } from 'react';
import AppShell from '../../layouts/AppShell';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { toast } from 'sonner';
import { LayoutDashboard, UtensilsCrossed, ClipboardList, Armchair, UserCog, Settings, BarChart3, Star, Gift, Ticket, Palette, Check } from 'lucide-react';

const navItems = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { label: 'Menu Manager', path: '/admin/menu', icon: UtensilsCrossed },
  { label: 'Orders', path: '/admin/orders', icon: ClipboardList },
  { label: 'Tables', path: '/admin/tables', icon: Armchair },
  { label: 'Staff', path: '/admin/staff', icon: UserCog },
  { label: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
  { label: 'Reviews', path: '/admin/reviews', icon: Star },
  { label: 'Coupons', path: '/admin/coupons', icon: Ticket },
  { label: 'Loyalty', path: '/admin/loyalty', icon: Gift },
  { label: 'Templates', path: '/admin/templates', icon: Palette },
  { label: 'Settings', path: '/admin/settings', icon: Settings },
];

const TemplateManager = () => {
  const [templates, setTemplates] = useState([]);
  const [currentTemplate, setCurrentTemplate] = useState(null);

  useEffect(() => {
    Promise.all([api.get('/templates/'), api.get('/settings/')]).then(([tRes, sRes]) => {
      setTemplates(tRes.data);
      setCurrentTemplate(sRes.data.layout_template_slug);
    });
  }, []);

  const selectTemplate = async (t) => {
    await api.post(`/templates/select/${t.id}`);
    setCurrentTemplate(t.slug);
    toast.success(`Template "${t.name}" activated!`);
  };

  return (
    <AppShell role="admin" navItems={navItems} title="Templates" accentColor="emerald" badgeText="Admin">
      <div className="max-w-5xl mx-auto p-6 space-y-6" data-testid="templates-page">
        <div>
          <h1 className="text-2xl font-bold text-white">Layout Templates</h1>
          <p className="text-slate-400 text-sm mt-1">Choose a design template for your customer-facing website</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {templates.map(t => (
            <Card key={t.id} className={`bg-[#111827] border-[#1e293b] overflow-hidden ${currentTemplate === t.slug ? 'ring-2 ring-emerald-500' : ''}`} data-testid={`template-card-${t.slug}`}>
              {/* Preview */}
              <div className="h-48 bg-gradient-to-br from-[#1e293b] to-[#334155] flex items-center justify-center relative">
                <div className="text-center">
                  <div className="text-4xl font-black text-white/20">{t.config?.layout === 'bold' ? '3D' : 'Aa'}</div>
                  <p className="text-slate-400 text-xs mt-2">{t.config?.layout === 'bold' ? 'Bold & Vibrant Design' : 'Clean & Minimal Design'}</p>
                </div>
                {currentTemplate === t.slug && <Badge className="absolute top-3 right-3 bg-emerald-500 text-white"><Check className="h-3 w-3 mr-1" />Active</Badge>}
              </div>
              <CardContent className="p-4">
                <h3 className="text-white font-semibold">{t.name}</h3>
                <p className="text-slate-400 text-xs mt-1">{t.description}</p>

                {/* Color Presets */}
                <div className="mt-3 space-y-2">
                  <p className="text-slate-400 text-xs">Color presets:</p>
                  <div className="flex gap-2">
                    {(t.color_presets || []).map((p, idx) => (
                      <div key={idx} className="flex items-center gap-1" title={p.name}>
                        {Object.values(p.colors || {}).slice(0, 5).map((c, ci) => (
                          <div key={ci} className="w-4 h-4 rounded-full border border-[#334155]" style={{ backgroundColor: c }} />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  {currentTemplate === t.slug ? (
                    <Button size="sm" disabled className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">Currently Active</Button>
                  ) : (
                    <Button size="sm" onClick={() => selectTemplate(t)} className="bg-emerald-500 hover:bg-emerald-600" data-testid={`select-template-${t.slug}`}>Activate Template</Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
};

export default TemplateManager;
