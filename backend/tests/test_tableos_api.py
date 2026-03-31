"""
TableOS API Backend Tests
Tests for authentication, public APIs, superadmin, admin analytics, and role-based access
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Test credentials from test_credentials.md
SUPER_ADMIN = {"email": "admin@tableos.com", "password": "Admin@123"}
ADMIN = {"email": "owner@demo.com", "password": "Owner@123"}
WAITER = {"email": "waiter@demo.com", "password": "Waiter@123"}
KITCHEN = {"email": "kitchen@demo.com", "password": "Kitchen@123"}
DELIVERY = {"email": "delivery@demo.com", "password": "Delivery@123"}
CUSTOMER = {"email": "customer@test.com", "password": "Customer@123"}


class TestHealthAndRoot:
    """Health check and root endpoint tests"""
    
    def test_health_check(self):
        # Health endpoint is at /health (not /api/health) - internal only
        # For external testing, we use /api root endpoint
        response = requests.get(f"{BASE_URL}/api")
        assert response.status_code == 200
        data = response.json()
        assert "TableOS" in data.get("message", "")
        print("✓ Health check (via /api) passed")
    
    def test_api_root(self):
        response = requests.get(f"{BASE_URL}/api")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        assert "TableOS" in data["message"]
        print("✓ API root endpoint passed")


class TestAuthentication:
    """Authentication endpoint tests - login for all user roles"""
    
    def test_super_admin_login(self):
        """Test Super Admin login returns token and correct role"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json=SUPER_ADMIN)
        assert response.status_code == 200, f"Login failed: {response.text}"
        data = response.json()
        assert "access_token" in data
        assert "refresh_token" in data
        assert "user" in data
        assert data["user"]["role"] == "SUPER_ADMIN"
        assert data["user"]["email"] == SUPER_ADMIN["email"]
        print("✓ Super Admin login passed")
    
    def test_admin_login(self):
        """Test Restaurant Owner/Admin login"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json=ADMIN)
        assert response.status_code == 200, f"Login failed: {response.text}"
        data = response.json()
        assert "access_token" in data
        assert data["user"]["role"] == "ADMIN"
        assert data["user"]["tenant_id"] is not None
        print("✓ Admin login passed")
    
    def test_waiter_login(self):
        """Test Waiter login"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json=WAITER)
        assert response.status_code == 200, f"Login failed: {response.text}"
        data = response.json()
        assert data["user"]["role"] == "WAITER"
        print("✓ Waiter login passed")
    
    def test_kitchen_login(self):
        """Test Kitchen staff login"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json=KITCHEN)
        assert response.status_code == 200, f"Login failed: {response.text}"
        data = response.json()
        assert data["user"]["role"] == "KITCHEN"
        print("✓ Kitchen login passed")
    
    def test_delivery_login(self):
        """Test Delivery agent login"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json=DELIVERY)
        assert response.status_code == 200, f"Login failed: {response.text}"
        data = response.json()
        assert data["user"]["role"] == "DELIVERY"
        print("✓ Delivery login passed")
    
    def test_customer_login(self):
        """Test Customer login"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json=CUSTOMER)
        assert response.status_code == 200, f"Login failed: {response.text}"
        data = response.json()
        assert data["user"]["role"] == "CUSTOMER"
        print("✓ Customer login passed")
    
    def test_invalid_credentials(self):
        """Test login with invalid credentials returns 401"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "wrong@example.com",
            "password": "wrongpassword"
        })
        assert response.status_code == 401
        print("✓ Invalid credentials test passed")


class TestPublicAPIs:
    """Public API tests - no authentication required"""
    
    def test_get_tenant_config(self):
        """Test GET /api/public/config/demo returns tenant configuration"""
        response = requests.get(f"{BASE_URL}/api/public/config/demo")
        assert response.status_code == 200
        data = response.json()
        assert data["slug"] == "demo"
        assert data["business_name"] == "Demo Restaurant"
        assert "order_modes" in data
        assert data["order_modes"]["dine_in"] == True
        assert data["order_modes"]["takeout"] == True
        assert data["order_modes"]["delivery"] == True
        print("✓ Tenant config API passed")
    
    def test_get_public_menu(self):
        """Test GET /api/public/menu/demo returns categories and items"""
        response = requests.get(f"{BASE_URL}/api/public/menu/demo")
        assert response.status_code == 200
        data = response.json()
        assert "categories" in data
        assert "items" in data
        assert len(data["categories"]) >= 4  # Starters, Main Course, Beverages, Desserts
        assert len(data["items"]) >= 11  # 11 menu items seeded
        
        # Verify category names
        cat_names = [c["name"] for c in data["categories"]]
        assert "Starters" in cat_names
        assert "Main Course" in cat_names
        assert "Beverages" in cat_names
        assert "Desserts" in cat_names
        print("✓ Public menu API passed")
    
    def test_get_public_menu_with_mode_filter(self):
        """Test menu filtering by fulfillment mode"""
        response = requests.get(f"{BASE_URL}/api/public/menu/demo?mode=delivery")
        assert response.status_code == 200
        data = response.json()
        # All returned items should support delivery
        for item in data["items"]:
            assert "delivery" in item.get("fulfillment_types", [])
        print("✓ Menu mode filter passed")
    
    def test_invalid_tenant_slug(self):
        """Test 404 for non-existent tenant"""
        response = requests.get(f"{BASE_URL}/api/public/config/nonexistent")
        assert response.status_code == 404
        print("✓ Invalid tenant returns 404")


class TestSuperAdminAPIs:
    """Super Admin API tests - requires SUPER_ADMIN role"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Get super admin token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json=SUPER_ADMIN)
        if response.status_code != 200:
            pytest.skip("Super Admin login failed")
        self.token = response.json()["access_token"]
        self.headers = {"Authorization": f"Bearer {self.token}"}
    
    def test_get_dashboard_stats(self):
        """Test GET /api/superadmin/dashboard/stats"""
        response = requests.get(f"{BASE_URL}/api/superadmin/dashboard/stats", headers=self.headers)
        assert response.status_code == 200
        data = response.json()
        assert "total_tenants" in data
        assert "active_tenants" in data
        assert "total_users" in data
        assert "total_orders" in data
        assert data["total_tenants"] >= 1  # At least demo tenant
        assert data["total_users"] >= 6  # 6 seeded users
        print("✓ Super Admin dashboard stats passed")
    
    def test_list_tenants(self):
        """Test GET /api/superadmin/tenants"""
        response = requests.get(f"{BASE_URL}/api/superadmin/tenants", headers=self.headers)
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 1
        # Find demo tenant
        demo = next((t for t in data if t["slug"] == "demo"), None)
        assert demo is not None
        assert demo["business_name"] == "Demo Restaurant"
        assert demo["status"] == "active"
        print("✓ Super Admin tenants list passed")
    
    def test_unauthorized_access(self):
        """Test that non-super-admin cannot access super admin endpoints"""
        # Login as regular admin
        admin_response = requests.post(f"{BASE_URL}/api/auth/login", json=ADMIN)
        admin_token = admin_response.json()["access_token"]
        admin_headers = {"Authorization": f"Bearer {admin_token}"}
        
        response = requests.get(f"{BASE_URL}/api/superadmin/dashboard/stats", headers=admin_headers)
        assert response.status_code in [401, 403]
        print("✓ Unauthorized access blocked")


class TestAdminAnalyticsAPIs:
    """Admin Analytics API tests - requires ADMIN role"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Get admin token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json=ADMIN)
        if response.status_code != 200:
            pytest.skip("Admin login failed")
        self.token = response.json()["access_token"]
        self.headers = {"Authorization": f"Bearer {self.token}"}
    
    def test_get_admin_dashboard_stats(self):
        """Test GET /api/analytics/dashboard"""
        response = requests.get(f"{BASE_URL}/api/analytics/dashboard", headers=self.headers)
        assert response.status_code == 200
        data = response.json()
        assert "total_orders" in data
        assert "pending_orders" in data
        assert "preparing_orders" in data
        assert "completed_orders" in data
        assert "total_menu_items" in data
        assert "total_tables" in data
        assert data["total_menu_items"] >= 11  # 11 seeded items
        assert data["total_tables"] >= 6  # 6 seeded tables
        print("✓ Admin dashboard stats passed")


class TestMenuAPIs:
    """Menu management API tests"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Get admin token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json=ADMIN)
        if response.status_code != 200:
            pytest.skip("Admin login failed")
        self.token = response.json()["access_token"]
        self.headers = {"Authorization": f"Bearer {self.token}"}
    
    def test_get_categories(self):
        """Test GET /api/menu/categories"""
        response = requests.get(f"{BASE_URL}/api/menu/categories", headers=self.headers)
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 4
        print("✓ Get categories passed")
    
    def test_get_items(self):
        """Test GET /api/menu/items"""
        response = requests.get(f"{BASE_URL}/api/menu/items", headers=self.headers)
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 11
        # Verify item structure
        item = data[0]
        assert "id" in item
        assert "name" in item
        assert "base_price" in item
        assert "is_veg" in item
        print("✓ Get menu items passed")


class TestTablesAPIs:
    """Tables management API tests"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Get admin token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json=ADMIN)
        if response.status_code != 200:
            pytest.skip("Admin login failed")
        self.token = response.json()["access_token"]
        self.headers = {"Authorization": f"Bearer {self.token}"}
    
    def test_get_tables(self):
        """Test GET /api/tables/"""
        response = requests.get(f"{BASE_URL}/api/tables/", headers=self.headers)
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 6  # 6 seeded tables
        
        # Verify sections
        sections = set(t["section"] for t in data)
        assert "Indoor" in sections
        assert "Outdoor" in sections
        assert "VIP" in sections
        print("✓ Get tables passed")


class TestWaiterAPIs:
    """Waiter API tests"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Get waiter token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json=WAITER)
        if response.status_code != 200:
            pytest.skip("Waiter login failed")
        self.token = response.json()["access_token"]
        self.headers = {"Authorization": f"Bearer {self.token}"}
    
    def test_get_waiter_tables(self):
        """Test GET /api/waiter/tables"""
        response = requests.get(f"{BASE_URL}/api/waiter/tables", headers=self.headers)
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print("✓ Waiter tables API passed")
    
    def test_get_waiter_orders(self):
        """Test GET /api/waiter/orders"""
        response = requests.get(f"{BASE_URL}/api/waiter/orders", headers=self.headers)
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print("✓ Waiter orders API passed")


class TestKitchenAPIs:
    """Kitchen API tests"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Get kitchen token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json=KITCHEN)
        if response.status_code != 200:
            pytest.skip("Kitchen login failed")
        self.token = response.json()["access_token"]
        self.headers = {"Authorization": f"Bearer {self.token}"}
    
    def test_get_kitchen_queue(self):
        """Test GET /api/kitchen/queue"""
        response = requests.get(f"{BASE_URL}/api/kitchen/queue", headers=self.headers)
        assert response.status_code == 200
        data = response.json()
        assert "pending" in data
        assert "preparing" in data
        assert "ready" in data
        print("✓ Kitchen queue API passed")


class TestDeliveryAPIs:
    """Delivery API tests"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Get delivery token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json=DELIVERY)
        if response.status_code != 200:
            pytest.skip("Delivery login failed")
        self.token = response.json()["access_token"]
        self.headers = {"Authorization": f"Bearer {self.token}"}
    
    def test_get_delivery_orders(self):
        """Test GET /api/delivery/orders"""
        response = requests.get(f"{BASE_URL}/api/delivery/orders", headers=self.headers)
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print("✓ Delivery orders API passed")
    
    def test_get_available_orders(self):
        """Test GET /api/delivery/available"""
        response = requests.get(f"{BASE_URL}/api/delivery/available", headers=self.headers)
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print("✓ Delivery available orders API passed")
    
    def test_get_delivery_history(self):
        """Test GET /api/delivery/history"""
        response = requests.get(f"{BASE_URL}/api/delivery/history", headers=self.headers)
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print("✓ Delivery history API passed")


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
