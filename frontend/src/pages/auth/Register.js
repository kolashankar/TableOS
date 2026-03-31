import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { toast } from 'sonner';
import { UserPlus } from 'lucide-react';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await api.post('/auth/register', form);
      const { access_token, refresh_token, user } = response.data;
      localStorage.setItem('access_token', access_token);
      localStorage.setItem('refresh_token', refresh_token);
      localStorage.setItem('user', JSON.stringify(user));
      toast.success('Registration successful!');
      navigate('/onboarding');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0f1c] p-4" data-testid="register-page">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,#1a2744,transparent_50%),radial-gradient(circle_at_70%_60%,#162033,transparent_50%)]" />
      <Card className="w-full max-w-md relative z-10 bg-[#111827]/90 border-[#1e293b] backdrop-blur-xl shadow-2xl" data-testid="register-card">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-3">
            <div className="text-3xl font-black tracking-tight text-white">Table<span className="text-emerald-400">OS</span></div>
          </div>
          <CardTitle className="text-white text-lg">Create Account</CardTitle>
          <CardDescription className="text-slate-400">Register your restaurant</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="space-y-4">
            <Input placeholder="Full Name" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} required data-testid="register-name-input" className="bg-[#1e293b] border-[#334155] text-white placeholder:text-slate-500" />
            <Input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} required data-testid="register-email-input" className="bg-[#1e293b] border-[#334155] text-white placeholder:text-slate-500" />
            <Input placeholder="Phone" value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} data-testid="register-phone-input" className="bg-[#1e293b] border-[#334155] text-white placeholder:text-slate-500" />
            <Input type="password" placeholder="Password (min 8 characters)" value={form.password} onChange={(e) => setForm({...form, password: e.target.value})} required minLength={8} data-testid="register-password-input" className="bg-[#1e293b] border-[#334155] text-white placeholder:text-slate-500" />
            <Button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 text-white h-11" disabled={loading} data-testid="register-submit-button">
              {loading ? 'Creating...' : <span className="flex items-center gap-2"><UserPlus className="h-4 w-4" />Create Account</span>}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            <span className="text-slate-400">Already have an account? </span>
            <Link to="/login" className="text-emerald-400 hover:text-emerald-300 font-medium">Sign In</Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Register;
