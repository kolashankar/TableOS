import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Input } from '../../components/ui/input';
import { ArrowLeft, Search, Building2 } from 'lucide-react';

const TenantsList = () => {
  const [tenants, setTenants] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => { fetchTenants(); }, []);

  const fetchTenants = async (q = '') => {
    try {
      const params = q ? { search: q } : {};
      const res = await api.get('/superadmin/tenants', { params });
      setTenants(res.data);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
    fetchTenants(e.target.value);
  };

  const toggleStatus = async (id, current) => {
    const next = current === 'active' ? 'suspended' : 'active';
    await api.patch(`/superadmin/tenants/${id}/status?status=${next}`);
    fetchTenants(search);
  };

  return (
    <div className="min-h-screen bg-[#0a0f1c]" data-testid="tenants-list-page">
      <nav className="bg-[#111827] border-b border-[#1e293b] px-6 py-3 flex items-center gap-4 sticky top-0 z-50">
        <Button variant="ghost" size="sm" onClick={() => navigate('/superadmin')} className="text-slate-300 hover:text-white hover:bg-[#1e293b]" data-testid="back-to-dashboard"><ArrowLeft className="h-4 w-4" /></Button>
        <span className="text-white font-bold">Tenants Management</span>
      </nav>

      <div className="max-w-5xl mx-auto p-6 space-y-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input placeholder="Search tenants..." value={search} onChange={handleSearch} className="bg-[#1e293b] border-[#334155] text-white pl-10 placeholder:text-slate-500" data-testid="tenant-search-input" />
        </div>

        {loading ? <p className="text-slate-400">Loading...</p> : tenants.length === 0 ? (
          <Card className="bg-[#111827] border-[#1e293b]">
            <CardContent className="p-8 text-center text-slate-400">No tenants found</CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {tenants.map((t) => (
              <Card key={t.id} className="bg-[#111827] border-[#1e293b] hover:border-emerald-500/30 transition-colors" data-testid={`tenant-card-${t.slug}`}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                      <Building2 className="h-5 w-5 text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-white font-medium">{t.business_name}</p>
                      <p className="text-slate-400 text-xs">/{t.slug} &middot; {t.business_type || 'restaurant'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={t.status === 'active' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-red-500/20 text-red-300 border-red-500/30'}>{t.status}</Badge>
                    <Button variant="outline" size="sm" onClick={() => toggleStatus(t.id, t.status)} className="border-[#334155] text-slate-300 hover:text-white hover:bg-[#1e293b]" data-testid={`toggle-status-${t.slug}`}>
                      {t.status === 'active' ? 'Suspend' : 'Activate'}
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

export default TenantsList;
