import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Input } from '../../components/ui/input';
import { ArrowLeft, ShoppingCart, Plus, Minus, Search, Leaf } from 'lucide-react';

const CustomerMenu = () => {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const mode = searchParams.get('mode') || 'dine_in';
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem(`cart_${slug}`) || '[]'));
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/public/menu/${slug}?mode=${mode}`).then(res => {
      setCategories(res.data.categories || []);
      setItems(res.data.items || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, [slug, mode]);

  useEffect(() => { localStorage.setItem(`cart_${slug}`, JSON.stringify(cart)); }, [cart, slug]);

  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(c => c.id === item.id);
      if (existing) return prev.map(c => c.id === item.id ? { ...c, qty: c.qty + 1 } : c);
      return [...prev, { id: item.id, name: item.name, price: item.base_price, qty: 1, is_veg: item.is_veg }];
    });
  };

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(c => c.id === id ? { ...c, qty: Math.max(0, c.qty + delta) } : c).filter(c => c.qty > 0));
  };

  const getQty = (id) => cart.find(c => c.id === id)?.qty || 0;
  const totalItems = cart.reduce((s, c) => s + c.qty, 0);
  const totalAmount = cart.reduce((s, c) => s + c.price * c.qty, 0);

  const filtered = items.filter(i => {
    const matchSearch = !search || i.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = activeCategory === 'all' || i.category_id === activeCategory;
    return matchSearch && matchCat;
  });

  return (
    <div className="min-h-screen bg-[#0a0f1c] pb-24" data-testid="customer-menu-page">
      <nav className="bg-[#111827] border-b border-[#1e293b] px-4 py-3 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate(`/${slug}`)} className="text-slate-300 hover:text-white hover:bg-[#1e293b]" data-testid="back-to-home"><ArrowLeft className="h-4 w-4" /></Button>
          <div>
            <span className="text-white font-bold text-sm">Menu</span>
            <Badge className="ml-2 bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-xs">{mode.replace('_', ' ')}</Badge>
          </div>
        </div>
        {totalItems > 0 && (
          <Button size="sm" onClick={() => navigate(`/${slug}/cart`)} className="bg-emerald-500 hover:bg-emerald-600 relative" data-testid="go-to-cart-button">
            <ShoppingCart className="h-4 w-4 mr-1" /> Cart
            <span className="absolute -top-1 -right-1 bg-white text-emerald-600 text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">{totalItems}</span>
          </Button>
        )}
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-4 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input placeholder="Search menu..." value={search} onChange={e => setSearch(e.target.value)} className="bg-[#1e293b] border-[#334155] text-white pl-10 placeholder:text-slate-500" data-testid="menu-search-input" />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          <Badge onClick={() => setActiveCategory('all')} className={`cursor-pointer whitespace-nowrap ${activeCategory === 'all' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-[#1e293b] text-slate-400 border-[#334155]'}`} data-testid="cat-filter-all">All</Badge>
          {categories.map(c => (
            <Badge key={c.id} onClick={() => setActiveCategory(c.id)} className={`cursor-pointer whitespace-nowrap ${activeCategory === c.id ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-[#1e293b] text-slate-400 border-[#334155]'}`} data-testid={`cat-filter-${c.id}`}>{c.name}</Badge>
          ))}
        </div>

        {loading ? <p className="text-slate-400 text-center py-8">Loading menu...</p> : filtered.length === 0 ? (
          <p className="text-slate-400 text-center py-8">No items found</p>
        ) : (
          <div className="space-y-2">
            {filtered.map(item => {
              const qty = getQty(item.id);
              return (
                <Card key={item.id} className="bg-[#111827] border-[#1e293b]" data-testid={`menu-item-card-${item.id}`}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex-1 mr-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-2.5 h-2.5 rounded-sm border-2 ${item.is_veg ? 'border-green-400' : 'border-red-400'}`}>
                          <div className={`w-1 h-1 rounded-full m-[1px] ${item.is_veg ? 'bg-green-400' : 'bg-red-400'}`} />
                        </div>
                        <span className="text-white font-medium text-sm">{item.name}</span>
                      </div>
                      {item.description && <p className="text-slate-400 text-xs mt-1 line-clamp-1">{item.description}</p>}
                      <p className="text-emerald-400 font-semibold text-sm mt-1">Rs. {(item.base_price / 100).toFixed(0)}</p>
                    </div>
                    <div>
                      {qty === 0 ? (
                        <Button size="sm" onClick={() => addToCart(item)} className="bg-emerald-500 hover:bg-emerald-600 h-8 px-4" data-testid={`add-to-cart-${item.id}`}>
                          <Plus className="h-3 w-3 mr-1" /> ADD
                        </Button>
                      ) : (
                        <div className="flex items-center gap-2 bg-emerald-500 rounded-md h-8">
                          <button onClick={() => updateQty(item.id, -1)} className="px-2 h-full text-white hover:bg-emerald-600 rounded-l-md" data-testid={`decrease-${item.id}`}><Minus className="h-3 w-3" /></button>
                          <span className="text-white font-bold text-sm min-w-[20px] text-center">{qty}</span>
                          <button onClick={() => updateQty(item.id, 1)} className="px-2 h-full text-white hover:bg-emerald-600 rounded-r-md" data-testid={`increase-${item.id}`}><Plus className="h-3 w-3" /></button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Cart Footer */}
      {totalItems > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-[#111827] border-t border-[#1e293b] px-4 py-3 z-50" data-testid="cart-footer">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div>
              <span className="text-white font-medium text-sm">{totalItems} item{totalItems > 1 ? 's' : ''}</span>
              <span className="text-emerald-400 font-bold ml-3">Rs. {(totalAmount / 100).toFixed(0)}</span>
            </div>
            <Button onClick={() => navigate(`/${slug}/cart`)} className="bg-emerald-500 hover:bg-emerald-600" data-testid="view-cart-button">
              View Cart <ShoppingCart className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerMenu;
