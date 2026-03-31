import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../../layouts/AppShell';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { toast } from 'sonner';
import { LayoutDashboard, UtensilsCrossed, ClipboardList, Armchair, UserCog, Settings, BarChart3, Star, Gift, Ticket, Palette, Plus, Trash2, Edit, Leaf, Drumstick, X } from 'lucide-react';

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

const MenuManager = () => {
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [showAddItem, setShowAddItem] = useState(false);
  const [catForm, setCatForm] = useState({ name: '', description: '' });
  const [itemForm, setItemForm] = useState({ name: '', description: '', category_id: '', base_price: '', fulfillment_types: ['dine_in', 'takeout', 'delivery'], is_veg: false, preparation_mins: 15 });
  const navigate = useNavigate();

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [catsRes, itemsRes] = await Promise.all([api.get('/menu/categories'), api.get('/menu/items')]);
      setCategories(catsRes.data);
      setItems(itemsRes.data);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const addCategory = async (e) => {
    e.preventDefault();
    try {
      await api.post('/menu/categories', catForm);
      toast.success('Category added');
      setCatForm({ name: '', description: '' });
      setShowAddCategory(false);
      fetchData();
    } catch (e) { toast.error('Failed to add category'); }
  };

  const addItem = async (e) => {
    e.preventDefault();
    try {
      await api.post('/menu/items', { ...itemForm, base_price: parseInt(itemForm.base_price) * 100 });
      toast.success('Item added');
      setItemForm({ name: '', description: '', category_id: '', base_price: '', fulfillment_types: ['dine_in', 'takeout', 'delivery'], is_veg: false, preparation_mins: 15 });
      setShowAddItem(false);
      fetchData();
    } catch (e) { toast.error('Failed to add item'); }
  };

  const deleteItem = async (id) => {
    await api.delete(`/menu/items/${id}`);
    toast.success('Item deleted');
    fetchData();
  };

  const deleteCategory = async (id) => {
    await api.delete(`/menu/categories/${id}`);
    toast.success('Category deleted');
    fetchData();
  };

  const toggleAvailability = async (item) => {
    await api.patch(`/menu/items/${item.id}`, { is_available: !item.is_available });
    fetchData();
  };

  const fulfillmentToggle = (type) => {
    setItemForm(prev => ({
      ...prev,
      fulfillment_types: prev.fulfillment_types.includes(type) ? prev.fulfillment_types.filter(t => t !== type) : [...prev.fulfillment_types, type]
    }));
  };

  return (
    <AppShell role="admin" navItems={navItems} title="Menu" accentColor="emerald" badgeText="Admin">
      <div className="max-w-6xl mx-auto p-6 space-y-6" data-testid="menu-manager-page">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-white">Menu Manager</h1>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setShowAddCategory(true)} className="border-[#334155] text-slate-300 hover:bg-[#1e293b]" data-testid="add-category-button"><Plus className="h-4 w-4 mr-1" />Category</Button>
            <Button size="sm" onClick={() => setShowAddItem(true)} className="bg-emerald-500 hover:bg-emerald-600" data-testid="add-item-button"><Plus className="h-4 w-4 mr-1" />Item</Button>
          </div>
        </div>
        {/* Add Category Modal */}
        {showAddCategory && (
          <Card className="bg-[#111827] border-emerald-500/30">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-white text-base">Add Category</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setShowAddCategory(false)} className="text-slate-400"><X className="h-4 w-4" /></Button>
            </CardHeader>
            <CardContent>
              <form onSubmit={addCategory} className="flex gap-3">
                <Input placeholder="Category name" value={catForm.name} onChange={e => setCatForm({...catForm, name: e.target.value})} required className="bg-[#1e293b] border-[#334155] text-white flex-1" data-testid="category-name-input" />
                <Input placeholder="Description" value={catForm.description} onChange={e => setCatForm({...catForm, description: e.target.value})} className="bg-[#1e293b] border-[#334155] text-white flex-1" />
                <Button type="submit" className="bg-emerald-500 hover:bg-emerald-600" data-testid="save-category-button">Save</Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Add Item Modal */}
        {showAddItem && (
          <Card className="bg-[#111827] border-emerald-500/30">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-white text-base">Add Menu Item</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setShowAddItem(false)} className="text-slate-400"><X className="h-4 w-4" /></Button>
            </CardHeader>
            <CardContent>
              <form onSubmit={addItem} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <Input placeholder="Item name" value={itemForm.name} onChange={e => setItemForm({...itemForm, name: e.target.value})} required className="bg-[#1e293b] border-[#334155] text-white" data-testid="item-name-input" />
                  <Input placeholder="Price (Rs)" type="number" value={itemForm.base_price} onChange={e => setItemForm({...itemForm, base_price: e.target.value})} required className="bg-[#1e293b] border-[#334155] text-white" data-testid="item-price-input" />
                </div>
                <Input placeholder="Description" value={itemForm.description} onChange={e => setItemForm({...itemForm, description: e.target.value})} className="bg-[#1e293b] border-[#334155] text-white" />
                <select value={itemForm.category_id} onChange={e => setItemForm({...itemForm, category_id: e.target.value})} required className="w-full bg-[#1e293b] border border-[#334155] text-white rounded-md px-3 py-2 text-sm" data-testid="item-category-select">
                  <option value="">Select category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <div className="flex gap-2 items-center">
                  <span className="text-slate-400 text-sm">Fulfillment:</span>
                  {['dine_in', 'takeout', 'delivery'].map(t => (
                    <Badge key={t} onClick={() => fulfillmentToggle(t)} className={`cursor-pointer ${itemForm.fulfillment_types.includes(t) ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-[#1e293b] text-slate-400 border-[#334155]'}`}>{t.replace('_', ' ')}</Badge>
                  ))}
                </div>
                <div className="flex gap-3 items-center">
                  <label className="flex items-center gap-2 text-slate-300 text-sm cursor-pointer">
                    <input type="checkbox" checked={itemForm.is_veg} onChange={e => setItemForm({...itemForm, is_veg: e.target.checked})} className="rounded" />
                    <Leaf className="h-4 w-4 text-green-400" /> Vegetarian
                  </label>
                  <Input type="number" placeholder="Prep time (mins)" value={itemForm.preparation_mins} onChange={e => setItemForm({...itemForm, preparation_mins: parseInt(e.target.value) || 15})} className="bg-[#1e293b] border-[#334155] text-white w-40" />
                </div>
                <Button type="submit" className="bg-emerald-500 hover:bg-emerald-600" data-testid="save-item-button">Add Item</Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Categories & Items */}
        {loading ? <p className="text-slate-400">Loading...</p> : categories.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-slate-400 text-lg">No menu categories yet</p>
            <p className="text-slate-500 text-sm mt-2">Start by adding a category, then add items to it</p>
          </div>
        ) : categories.map(cat => {
          const catItems = items.filter(i => i.category_id === cat.id);
          return (
            <Card key={cat.id} className="bg-[#111827] border-[#1e293b]" data-testid={`category-section-${cat.id}`}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div>
                  <CardTitle className="text-white text-base">{cat.name}</CardTitle>
                  {cat.description && <p className="text-slate-400 text-xs mt-0.5">{cat.description}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="bg-[#1e293b] text-slate-300 border-[#334155]">{catItems.length} items</Badge>
                  <Button variant="ghost" size="sm" onClick={() => deleteCategory(cat.id)} className="text-red-400 hover:text-red-300 hover:bg-red-500/10" data-testid={`delete-category-${cat.id}`}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </CardHeader>
              <CardContent>
                {catItems.length === 0 ? <p className="text-slate-500 text-sm">No items in this category</p> : (
                  <div className="space-y-2">
                    {catItems.map(item => (
                      <div key={item.id} className="flex items-center justify-between p-3 rounded-lg bg-[#1e293b]/40 hover:bg-[#1e293b] transition-colors" data-testid={`menu-item-${item.id}`}>
                        <div className="flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full ${item.is_veg ? 'bg-green-400' : 'bg-red-400'}`} />
                          <div>
                            <p className="text-white text-sm font-medium">{item.name}</p>
                            <p className="text-slate-400 text-xs">{item.description}</p>
                            <div className="flex gap-1 mt-1">
                              {(item.fulfillment_types || []).map(ft => (
                                <Badge key={ft} className="bg-[#0a0f1c] text-slate-400 border-[#334155] text-[10px] px-1.5 py-0">{ft.replace('_',' ')}</Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-emerald-400 font-semibold text-sm">Rs. {(item.base_price / 100).toFixed(0)}</span>
                          <Button variant="ghost" size="sm" onClick={() => toggleAvailability(item)} className={item.is_available ? 'text-emerald-400 hover:text-emerald-300' : 'text-red-400 hover:text-red-300'} data-testid={`toggle-availability-${item.id}`}>
                            {item.is_available ? 'Available' : 'Unavailable'}
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => deleteItem(item.id)} className="text-red-400 hover:text-red-300 hover:bg-red-500/10" data-testid={`delete-item-${item.id}`}><Trash2 className="h-3 w-3" /></Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </AppShell>
  );
};

export default MenuManager;
