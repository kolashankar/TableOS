import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../../layouts/AppShell';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { toast } from 'sonner';
import { LayoutDashboard, UtensilsCrossed, ClipboardList, Armchair, UserCog, Settings, BarChart3, Star, Gift, Ticket, Palette, Plus, Trash2, QrCode, X } from 'lucide-react';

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

const TablesManager = () => {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [showQR, setShowQR] = useState(null);
  const [form, setForm] = useState({ name: '', section: 'Indoor', capacity: 4 });
  const navigate = useNavigate();

  useEffect(() => { fetchTables(); }, []);

  const fetchTables = async () => {
    try {
      const res = await api.get('/tables/');
      setTables(res.data);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const addTable = async (e) => {
    e.preventDefault();
    try {
      await api.post('/tables/', { ...form, capacity: parseInt(form.capacity) });
      toast.success('Table created');
      setForm({ name: '', section: 'Indoor', capacity: 4 });
      setShowAdd(false);
      fetchTables();
    } catch (e) { toast.error('Failed to create table'); }
  };

  const deleteTable = async (id) => {
    await api.delete(`/tables/${id}`);
    toast.success('Table deleted');
    fetchTables();
  };

  const viewQR = async (table) => {
    try {
      const res = await api.get(`/tables/${table.id}/qr`);
      setShowQR(res.data);
    } catch (e) { toast.error('Failed to load QR code'); }
  };

  const sections = [...new Set(tables.map(t => t.section))];

  return (
    <AppShell role="admin" navItems={navItems} title="Tables" accentColor="emerald" badgeText="Admin">
      <div className="max-w-6xl mx-auto p-6 space-y-6" data-testid="tables-manager-page">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-white">Tables Manager</h1>
          <Button size="sm" onClick={() => setShowAdd(true)} className="bg-emerald-500 hover:bg-emerald-600" data-testid="add-table-button"><Plus className="h-4 w-4 mr-1" />Add Table</Button>
        </div>
        {/* QR Modal */}
        {showQR && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={() => setShowQR(null)}>
            <Card className="bg-[#111827] border-[#1e293b] max-w-sm" onClick={e => e.stopPropagation()} data-testid="qr-modal">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-white text-base">{showQR.table_name} QR Code</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setShowQR(null)} className="text-slate-400"><X className="h-4 w-4" /></Button>
              </CardHeader>
              <CardContent className="text-center">
                <img src={showQR.qr_image} alt="QR Code" className="mx-auto w-48 h-48 rounded-lg" />
                <p className="text-slate-400 text-xs mt-3 break-all">{showQR.qr_url}</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Add Form */}
        {showAdd && (
          <Card className="bg-[#111827] border-emerald-500/30">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-white text-base">Add Table</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setShowAdd(false)} className="text-slate-400"><X className="h-4 w-4" /></Button>
            </CardHeader>
            <CardContent>
              <form onSubmit={addTable} className="flex gap-3 flex-wrap">
                <Input placeholder="Table name (e.g. Table 7)" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required className="bg-[#1e293b] border-[#334155] text-white flex-1 min-w-[150px]" data-testid="table-name-input" />
                <select value={form.section} onChange={e => setForm({...form, section: e.target.value})} className="bg-[#1e293b] border border-[#334155] text-white rounded-md px-3 py-2 text-sm" data-testid="table-section-select">
                  <option value="Indoor">Indoor</option>
                  <option value="Outdoor">Outdoor</option>
                  <option value="VIP">VIP</option>
                  <option value="Patio">Patio</option>
                </select>
                <Input type="number" placeholder="Capacity" value={form.capacity} onChange={e => setForm({...form, capacity: e.target.value})} className="bg-[#1e293b] border-[#334155] text-white w-24" data-testid="table-capacity-input" />
                <Button type="submit" className="bg-emerald-500 hover:bg-emerald-600" data-testid="save-table-button">Create</Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Tables Grid */}
        {loading ? <p className="text-slate-400">Loading...</p> : tables.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-slate-400 text-lg">No tables configured</p>
            <p className="text-slate-500 text-sm mt-2">Add tables to start managing your dining area</p>
          </div>
        ) : sections.map(section => (
          <div key={section}>
            <h3 className="text-white font-semibold mb-3">{section}</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
              {tables.filter(t => t.section === section).map(table => (
                <Card key={table.id} className={`bg-[#111827] border-[#1e293b] hover:border-emerald-500/30 transition-colors ${table.status === 'occupied' ? 'border-amber-500/30' : ''}`} data-testid={`table-card-${table.id}`}>
                  <CardContent className="p-4 text-center">
                    <p className="text-white font-medium text-sm">{table.name}</p>
                    <p className="text-slate-400 text-xs">Seats {table.capacity}</p>
                    <Badge className={`mt-2 ${table.status === 'available' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border-amber-500/30'}`}>{table.status}</Badge>
                    <div className="flex gap-1 mt-3 justify-center">
                      <Button variant="ghost" size="sm" onClick={() => viewQR(table)} className="text-cyan-400 hover:text-cyan-300 text-xs px-2" data-testid={`view-qr-${table.id}`}><QrCode className="h-3 w-3" /></Button>
                      <Button variant="ghost" size="sm" onClick={() => deleteTable(table.id)} className="text-red-400 hover:text-red-300 text-xs px-2" data-testid={`delete-table-${table.id}`}><Trash2 className="h-3 w-3" /></Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
};

export default TablesManager;
