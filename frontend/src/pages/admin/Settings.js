import React, { useEffect, useState } from 'react';
import AppShell from '../../layouts/AppShell';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { HexColorPicker } from 'react-colorful';
import { toast } from 'sonner';
import { LayoutDashboard, UtensilsCrossed, ClipboardList, Armchair, UserCog, Settings as SettingsIcon, BarChart3, Star, Gift, Ticket, Palette, Save } from 'lucide-react';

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
  { label: 'Settings', path: '/admin/settings', icon: SettingsIcon },
];

const COLOR_FIELDS = [
  { key: 'primary', label: 'Primary' },
  { key: 'secondary', label: 'Secondary' },
  { key: 'accent', label: 'Accent' },
  { key: 'background', label: 'Background' },
  { key: 'surface', label: 'Surface' },
  { key: 'text_primary', label: 'Text Primary' },
  { key: 'text_secondary', label: 'Text Secondary' },
  { key: 'header_bg', label: 'Header BG' },
  { key: 'footer_bg', label: 'Footer BG' },
  { key: 'button', label: 'Button' },
];

const FONTS = ['Inter', 'Playfair Display', 'Nunito', 'Montserrat', 'Lato', 'Poppins', 'Raleway', 'Josefin Sans'];

const AdminSettings = () => {
  const [settings, setSettings] = useState(null);
  const [activeTab, setActiveTab] = useState('profile');
  const [theme, setTheme] = useState({});
  const [font, setFont] = useState('Inter');
  const [activeColorPicker, setActiveColorPicker] = useState(null);
  const [profile, setProfile] = useState({});
  const [modes, setModes] = useState({});
  const [tax, setTax] = useState({});
  const [hours, setHours] = useState({});

  useEffect(() => {
    api.get('/settings/').then(r => {
      const d = r.data;
      setSettings(d);
      setTheme(d.theme_tokens || {});
      setFont(d.theme_font || 'Inter');
      setProfile({ business_name: d.business_name || '', tagline: d.tagline || '', description: d.description || '', phone: d.phone || '', email: d.email || '', address: d.address || '' });
      setModes({ dine_in_enabled: d.dine_in_enabled ?? true, takeout_enabled: d.takeout_enabled ?? true, delivery_enabled: d.delivery_enabled ?? true });
      setTax({ tax_rate: d.tax_rate || 0, tax_name: d.tax_name || 'GST', gst_number: d.gst_number || '' });
      setHours(d.operating_hours || {});
    }).catch(console.error);
  }, []);

  const saveTheme = async () => {
    await api.patch('/settings/theme', { theme_tokens: theme, theme_font: font });
    toast.success('Theme saved! Changes will reflect on your customer site.');
  };

  const saveProfile = async () => {
    await api.patch('/settings/profile', profile);
    toast.success('Profile updated');
  };

  const saveModes = async () => {
    await api.patch('/settings/order-modes', modes);
    toast.success('Order modes updated');
  };

  const saveTax = async () => {
    await api.patch('/settings/tax', tax);
    toast.success('Tax settings updated');
  };

  const tabs = ['profile', 'theme', 'order-modes', 'tax', 'hours'];

  return (
    <AppShell role="admin" navItems={navItems} title="Settings" accentColor="emerald" badgeText="Admin">
      <div className="max-w-5xl mx-auto p-6 space-y-6" data-testid="settings-page">
        <h1 className="text-2xl font-bold text-white">Settings</h1>

        <div className="flex gap-2 flex-wrap">
          {tabs.map(t => (
            <Button key={t} size="sm" onClick={() => setActiveTab(t)} className={activeTab === t ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-[#1e293b] text-slate-300 hover:text-white'} data-testid={`tab-${t}`}>
              {t.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </Button>
          ))}
        </div>

        {activeTab === 'profile' && (
          <Card className="bg-[#111827] border-[#1e293b]">
            <CardHeader><CardTitle className="text-white text-base">Business Profile</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Input placeholder="Business Name" value={profile.business_name} onChange={e => setProfile({...profile, business_name: e.target.value})} className="bg-[#1e293b] border-[#334155] text-white" data-testid="settings-business-name" />
              <Input placeholder="Tagline" value={profile.tagline} onChange={e => setProfile({...profile, tagline: e.target.value})} className="bg-[#1e293b] border-[#334155] text-white" />
              <Input placeholder="Description" value={profile.description} onChange={e => setProfile({...profile, description: e.target.value})} className="bg-[#1e293b] border-[#334155] text-white" />
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Phone" value={profile.phone} onChange={e => setProfile({...profile, phone: e.target.value})} className="bg-[#1e293b] border-[#334155] text-white" />
                <Input placeholder="Email" value={profile.email} onChange={e => setProfile({...profile, email: e.target.value})} className="bg-[#1e293b] border-[#334155] text-white" />
              </div>
              <Input placeholder="Address" value={profile.address} onChange={e => setProfile({...profile, address: e.target.value})} className="bg-[#1e293b] border-[#334155] text-white" />
              <Button onClick={saveProfile} className="bg-emerald-500 hover:bg-emerald-600" data-testid="save-profile-btn"><Save className="h-4 w-4 mr-2" />Save Profile</Button>
            </CardContent>
          </Card>
        )}

        {activeTab === 'theme' && (
          <div className="space-y-6">
            <Card className="bg-[#111827] border-[#1e293b]">
              <CardHeader><CardTitle className="text-white text-base">Color Customization</CardTitle></CardHeader>
              <CardContent>
                <p className="text-slate-400 text-xs mb-4">Click any color swatch to open the picker. Changes will apply to your customer-facing website.</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                  {COLOR_FIELDS.map(f => (
                    <div key={f.key} className="relative" data-testid={`color-field-${f.key}`}>
                      <p className="text-slate-300 text-xs mb-1">{f.label}</p>
                      <div className="flex items-center gap-2">
                        <button onClick={() => setActiveColorPicker(activeColorPicker === f.key ? null : f.key)}
                          className="w-8 h-8 rounded-lg border-2 border-[#334155] cursor-pointer hover:scale-110 transition-transform"
                          style={{ backgroundColor: theme[f.key] || '#10b981' }}
                          data-testid={`color-swatch-${f.key}`} />
                        <Input value={theme[f.key] || ''} onChange={e => setTheme({...theme, [f.key]: e.target.value})}
                          className="bg-[#1e293b] border-[#334155] text-white text-xs h-8 w-24" placeholder="#hex" />
                      </div>
                      {activeColorPicker === f.key && (
                        <div className="absolute z-50 mt-2 p-3 bg-[#1e293b] rounded-lg border border-[#334155] shadow-xl">
                          <HexColorPicker color={theme[f.key] || '#10b981'} onChange={c => setTheme({...theme, [f.key]: c})} />
                          <button onClick={() => setActiveColorPicker(null)} className="mt-2 text-xs text-slate-400 hover:text-white w-full text-center">Close</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-[#111827] border-[#1e293b]">
              <CardHeader><CardTitle className="text-white text-base">Font Selection</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {FONTS.map(f => (
                    <button key={f} onClick={() => setFont(f)}
                      className={`p-3 rounded-lg border text-sm transition-colors ${font === f ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-300' : 'bg-[#1e293b] border-[#334155] text-slate-300 hover:text-white'}`}
                      style={{ fontFamily: f }} data-testid={`font-${f.toLowerCase().replace(/\s/g,'-')}`}>
                      {f}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Live Preview */}
            <Card className="bg-[#111827] border-[#1e293b]">
              <CardHeader><CardTitle className="text-white text-base">Live Preview</CardTitle></CardHeader>
              <CardContent>
                <div className="rounded-lg overflow-hidden border border-[#334155]" style={{ backgroundColor: theme.background || '#0a0f1c', fontFamily: font }}>
                  <div className="p-4" style={{ backgroundColor: theme.header_bg || '#111827' }}>
                    <span style={{ color: theme.text_primary || '#fff', fontWeight: 'bold' }}>Your Restaurant</span>
                  </div>
                  <div className="p-6 space-y-3">
                    <h2 style={{ color: theme.primary || '#10b981', fontSize: '1.25rem', fontWeight: 'bold' }}>Welcome!</h2>
                    <p style={{ color: theme.text_secondary || '#94a3b8', fontSize: '0.875rem' }}>This is how your customer site will look with these colors.</p>
                    <div className="flex gap-2">
                      <button style={{ backgroundColor: theme.button || '#10b981', color: '#fff', padding: '8px 16px', borderRadius: '8px', fontSize: '0.875rem' }}>Order Now</button>
                      <button style={{ backgroundColor: theme.secondary || '#6366f1', color: '#fff', padding: '8px 16px', borderRadius: '8px', fontSize: '0.875rem' }}>View Menu</button>
                    </div>
                    <div className="p-3 rounded-lg" style={{ backgroundColor: theme.surface || '#111827' }}>
                      <span style={{ color: theme.accent || '#f59e0b', fontWeight: '600', fontSize: '0.875rem' }}>Featured Item</span>
                      <p style={{ color: theme.text_secondary || '#94a3b8', fontSize: '0.75rem' }}>A delicious sample menu card</p>
                    </div>
                  </div>
                  <div className="p-4" style={{ backgroundColor: theme.footer_bg || '#0a0f1c' }}>
                    <span style={{ color: theme.text_secondary || '#94a3b8', fontSize: '0.75rem' }}>Powered by TableOS</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button onClick={saveTheme} className="bg-emerald-500 hover:bg-emerald-600" data-testid="save-theme-btn"><Save className="h-4 w-4 mr-2" />Save Theme</Button>
          </div>
        )}

        {activeTab === 'order-modes' && (
          <Card className="bg-[#111827] border-[#1e293b]">
            <CardHeader><CardTitle className="text-white text-base">Order Modes</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {[{ key: 'dine_in_enabled', label: 'Dine In' }, { key: 'takeout_enabled', label: 'Takeout' }, { key: 'delivery_enabled', label: 'Delivery' }].map(m => (
                <label key={m.key} className="flex items-center justify-between p-3 rounded-lg bg-[#1e293b]/50 cursor-pointer" data-testid={`mode-toggle-${m.key}`}>
                  <span className="text-white text-sm">{m.label}</span>
                  <input type="checkbox" checked={modes[m.key] ?? true} onChange={e => setModes({...modes, [m.key]: e.target.checked})} className="rounded w-5 h-5" />
                </label>
              ))}
              <Button onClick={saveModes} className="bg-emerald-500 hover:bg-emerald-600"><Save className="h-4 w-4 mr-2" />Save Modes</Button>
            </CardContent>
          </Card>
        )}

        {activeTab === 'tax' && (
          <Card className="bg-[#111827] border-[#1e293b]">
            <CardHeader><CardTitle className="text-white text-base">Tax Configuration</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Input placeholder="Tax Name (e.g. GST)" value={tax.tax_name} onChange={e => setTax({...tax, tax_name: e.target.value})} className="bg-[#1e293b] border-[#334155] text-white" />
              <Input type="number" step="0.01" placeholder="Tax Rate (e.g. 0.05 for 5%)" value={tax.tax_rate} onChange={e => setTax({...tax, tax_rate: parseFloat(e.target.value) || 0})} className="bg-[#1e293b] border-[#334155] text-white" />
              <Input placeholder="GST Number" value={tax.gst_number} onChange={e => setTax({...tax, gst_number: e.target.value})} className="bg-[#1e293b] border-[#334155] text-white" />
              <Button onClick={saveTax} className="bg-emerald-500 hover:bg-emerald-600"><Save className="h-4 w-4 mr-2" />Save Tax Settings</Button>
            </CardContent>
          </Card>
        )}

        {activeTab === 'hours' && (
          <Card className="bg-[#111827] border-[#1e293b]">
            <CardHeader><CardTitle className="text-white text-base">Operating Hours</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {['monday','tuesday','wednesday','thursday','friday','saturday','sunday'].map(day => {
                const d = hours[day] || { open: '09:00', close: '22:00', closed: false };
                return (
                  <div key={day} className="flex items-center gap-3 p-2 rounded bg-[#1e293b]/30" data-testid={`hours-${day}`}>
                    <span className="text-white text-sm capitalize w-24">{day}</span>
                    <label className="flex items-center gap-1 text-slate-400 text-xs"><input type="checkbox" checked={!d.closed} onChange={e => setHours({...hours, [day]: {...d, closed: !e.target.checked}})} className="rounded" />Open</label>
                    <Input type="time" value={d.open} onChange={e => setHours({...hours, [day]: {...d, open: e.target.value}})} disabled={d.closed} className="bg-[#1e293b] border-[#334155] text-white w-28 h-8 text-xs" />
                    <span className="text-slate-400 text-xs">to</span>
                    <Input type="time" value={d.close} onChange={e => setHours({...hours, [day]: {...d, close: e.target.value}})} disabled={d.closed} className="bg-[#1e293b] border-[#334155] text-white w-28 h-8 text-xs" />
                  </div>
                );
              })}
              <Button onClick={async () => { await api.patch('/settings/hours', { operating_hours: hours }); toast.success('Hours updated'); }} className="bg-emerald-500 hover:bg-emerald-600"><Save className="h-4 w-4 mr-2" />Save Hours</Button>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
};

export default AdminSettings;
