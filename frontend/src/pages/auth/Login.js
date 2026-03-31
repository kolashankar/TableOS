import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { toast } from 'sonner';
import { LogIn, Eye, EyeOff } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      const { access_token, refresh_token, user } = response.data;
      localStorage.setItem('access_token', access_token);
      localStorage.setItem('refresh_token', refresh_token);
      localStorage.setItem('user', JSON.stringify(user));
      toast.success(`Welcome back, ${user.name}!`);

      const routes = {
        SUPER_ADMIN: '/superadmin',
        ADMIN: user.tenant_id ? '/admin' : '/onboarding',
        MANAGER: '/admin',
        WAITER: '/waiter',
        KITCHEN: '/kitchen',
        DELIVERY: '/delivery',
        CUSTOMER: '/demo',
      };
      navigate(routes[user.role] || '/');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0f1c] p-4" data-testid="login-page">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,#1a2744,transparent_50%),radial-gradient(circle_at_70%_60%,#162033,transparent_50%)]" />
      <Card className="w-full max-w-md relative z-10 bg-[#111827]/90 border-[#1e293b] backdrop-blur-xl shadow-2xl" data-testid="login-card">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-3">
            <div className="text-3xl font-black tracking-tight text-white">Table<span className="text-emerald-400">OS</span></div>
            <div className="text-xs tracking-widest uppercase text-slate-400 mt-1">Restaurant Operating System</div>
          </div>
          <CardTitle className="text-white text-lg">Welcome Back</CardTitle>
          <CardDescription className="text-slate-400">Sign in to your account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                data-testid="login-email-input"
                className="bg-[#1e293b] border-[#334155] text-white placeholder:text-slate-500 focus:border-emerald-400 focus:ring-emerald-400/20"
              />
            </div>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                data-testid="login-password-input"
                className="bg-[#1e293b] border-[#334155] text-white placeholder:text-slate-500 focus:border-emerald-400 focus:ring-emerald-400/20 pr-10"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <Button
              type="submit"
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold h-11"
              disabled={loading}
              data-testid="login-submit-button"
            >
              {loading ? <span className="flex items-center gap-2"><span className="animate-spin h-4 w-4 border-2 border-white/30 border-t-white rounded-full" />Signing in...</span> : <span className="flex items-center gap-2"><LogIn className="h-4 w-4" />Sign In</span>}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            <span className="text-slate-400">Don't have an account? </span>
            <Link to="/register" className="text-emerald-400 hover:text-emerald-300 font-medium" data-testid="register-link">Register</Link>
          </div>
          <div className="mt-5 p-3 bg-[#1e293b]/60 rounded-lg border border-[#334155]">
            <p className="font-semibold text-slate-300 text-xs mb-2">Demo Accounts:</p>
            <div className="space-y-1 text-xs text-slate-400">
              <p>Super Admin: <code className="text-emerald-400">admin@tableos.com</code> / Admin@123</p>
              <p>Restaurant Owner: <code className="text-emerald-400">owner@demo.com</code> / Owner@123</p>
              <p>Waiter: <code className="text-emerald-400">waiter@demo.com</code> / Waiter@123</p>
              <p>Kitchen: <code className="text-emerald-400">kitchen@demo.com</code> / Kitchen@123</p>
              <p>Delivery: <code className="text-emerald-400">delivery@demo.com</code> / Delivery@123</p>
              <p>Customer: <code className="text-emerald-400">customer@test.com</code> / Customer@123</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
