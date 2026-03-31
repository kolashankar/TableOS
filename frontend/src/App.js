import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from './components/ui/sonner';
import './App.css';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import SuperAdminDashboard from './pages/superadmin/Dashboard';
import TenantsList from './pages/superadmin/TenantsList';
import OnboardingWizard from './pages/onboarding/OnboardingWizard';
import AdminDashboard from './pages/admin/Dashboard';
import MenuManager from './pages/admin/MenuManager';
import OrdersManager from './pages/admin/OrdersManager';
import TablesManager from './pages/admin/TablesManager';
import StaffManager from './pages/admin/StaffManager';
import Analytics from './pages/admin/Analytics';
import AdminSettings from './pages/admin/Settings';
import TemplateManager from './pages/admin/Templates';
import ReviewsManager from './pages/admin/Reviews';
import CouponsManager from './pages/admin/Coupons';
import LoyaltyManager from './pages/admin/Loyalty';
import CustomerHome from './pages/customer/Home';
import CustomerMenu from './pages/customer/Menu';
import Cart from './pages/customer/Cart';
import Checkout from './pages/customer/Checkout';
import OrderTracking from './pages/customer/OrderTracking';
import WaiterDashboard from './pages/waiter/Dashboard';
import KitchenDisplay from './pages/kitchen/KitchenDisplay';
import DeliveryDashboard from './pages/delivery/Dashboard';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem('access_token');
  if (!token) return <Navigate to="/login" />;
  if (allowedRoles) {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!allowedRoles.includes(user.role)) return <Navigate to="/login" />;
  }
  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/superadmin" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']}><SuperAdminDashboard /></ProtectedRoute>} />
        <Route path="/superadmin/tenants" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']}><TenantsList /></ProtectedRoute>} />

        <Route path="/onboarding" element={<ProtectedRoute><OnboardingWizard /></ProtectedRoute>} />

        <Route path="/admin" element={<ProtectedRoute allowedRoles={['ADMIN','MANAGER','SUPER_ADMIN']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/menu" element={<ProtectedRoute allowedRoles={['ADMIN','MANAGER','SUPER_ADMIN']}><MenuManager /></ProtectedRoute>} />
        <Route path="/admin/orders" element={<ProtectedRoute allowedRoles={['ADMIN','MANAGER','SUPER_ADMIN']}><OrdersManager /></ProtectedRoute>} />
        <Route path="/admin/tables" element={<ProtectedRoute allowedRoles={['ADMIN','MANAGER','SUPER_ADMIN']}><TablesManager /></ProtectedRoute>} />
        <Route path="/admin/staff" element={<ProtectedRoute allowedRoles={['ADMIN','SUPER_ADMIN']}><StaffManager /></ProtectedRoute>} />
        <Route path="/admin/analytics" element={<ProtectedRoute allowedRoles={['ADMIN','MANAGER','SUPER_ADMIN']}><Analytics /></ProtectedRoute>} />
        <Route path="/admin/settings" element={<ProtectedRoute allowedRoles={['ADMIN','SUPER_ADMIN']}><AdminSettings /></ProtectedRoute>} />
        <Route path="/admin/templates" element={<ProtectedRoute allowedRoles={['ADMIN','SUPER_ADMIN']}><TemplateManager /></ProtectedRoute>} />
        <Route path="/admin/reviews" element={<ProtectedRoute allowedRoles={['ADMIN','MANAGER','SUPER_ADMIN']}><ReviewsManager /></ProtectedRoute>} />
        <Route path="/admin/coupons" element={<ProtectedRoute allowedRoles={['ADMIN','MANAGER','SUPER_ADMIN']}><CouponsManager /></ProtectedRoute>} />
        <Route path="/admin/loyalty" element={<ProtectedRoute allowedRoles={['ADMIN','SUPER_ADMIN']}><LoyaltyManager /></ProtectedRoute>} />

        <Route path="/waiter" element={<ProtectedRoute allowedRoles={['WAITER','ADMIN','MANAGER','SUPER_ADMIN']}><WaiterDashboard /></ProtectedRoute>} />
        <Route path="/kitchen" element={<ProtectedRoute allowedRoles={['KITCHEN','ADMIN','MANAGER','SUPER_ADMIN']}><KitchenDisplay /></ProtectedRoute>} />
        <Route path="/delivery" element={<ProtectedRoute allowedRoles={['DELIVERY','ADMIN','SUPER_ADMIN']}><DeliveryDashboard /></ProtectedRoute>} />

        <Route path="/:slug" element={<CustomerHome />} />
        <Route path="/:slug/menu" element={<CustomerMenu />} />
        <Route path="/:slug/cart" element={<Cart />} />
        <Route path="/:slug/checkout" element={<Checkout />} />
        <Route path="/:slug/order/:orderId" element={<OrderTracking />} />

        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
      <Toaster position="top-right" richColors />
    </Router>
  );
}

export default App;
