import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Switch } from '../../components/ui/switch';
import { toast } from 'sonner';

const MenuManager = () => {
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showItemModal, setShowItemModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [itemForm, setItemForm] = useState({
    name: '',
    description: '',
    base_price: '',
    fulfillment_types: ['dine_in', 'takeout', 'delivery'],
    is_veg: true,
    preparation_mins: 15,
  });
  const [categoryForm, setCategoryForm] = useState({ name: '', description: '' });

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      fetchItems(selectedCategory);
    }
  }, [selectedCategory]);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/menu/categories');
      setCategories(response.data);
      if (response.data.length > 0 && !selectedCategory) {
        setSelectedCategory(response.data[0].id);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchItems = async (categoryId) => {
    try {
      const response = await api.get(`/menu/items?category_id=${categoryId}`);
      setItems(response.data);
    } catch (error) {
      console.error('Error fetching items:', error);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      await api.post('/menu/categories', categoryForm);
      toast.success('Category created!');
      setShowCategoryModal(false);
      setCategoryForm({ name: '', description: '' });
      fetchCategories();
    } catch (error) {
      toast.error('Failed to create category');
    }
  };

  const handleCreateItem = async (e) => {
    e.preventDefault();
    try {
      await api.post('/menu/items', {
        ...itemForm,
        category_id: selectedCategory,
        base_price: parseInt(itemForm.base_price) * 100, // Convert to paise
      });
      toast.success('Menu item created!');
      setShowItemModal(false);
      setItemForm({
        name: '',
        description: '',
        base_price: '',
        fulfillment_types: ['dine_in', 'takeout', 'delivery'],
        is_veg: true,
        preparation_mins: 15,
      });
      fetchItems(selectedCategory);
    } catch (error) {
      toast.error('Failed to create item');
    }
  };

  const toggleFulfillment = (type) => {
    const current = itemForm.fulfillment_types;
    if (current.includes(type)) {
      setItemForm({
        ...itemForm,
        fulfillment_types: current.filter((t) => t !== type),
      });
    } else {
      setItemForm({
        ...itemForm,
        fulfillment_types: [...current, type],
      });
    }
  };

  const deleteItem = async (itemId) => {
    if (!window.confirm('Delete this item?')) return;
    try {
      await api.delete(`/menu/items/${itemId}`);
      toast.success('Item deleted');
      fetchItems(selectedCategory);
    } catch (error) {
      toast.error('Failed to delete item');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Link to="/admin" className="text-sm text-teal-600 hover:underline mb-2 inline-block">
            ← Back to Dashboard
          </Link>
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">Menu Manager</h1>
            <div className="flex gap-3">
              <Dialog open={showCategoryModal} onOpenChange={setShowCategoryModal}>
                <DialogTrigger asChild>
                  <Button variant="outline">+ Add Category</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create Category</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleCreateCategory} className="space-y-4">
                    <Input
                      placeholder="Category Name"
                      value={categoryForm.name}
                      onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                      required
                    />
                    <Input
                      placeholder="Description"
                      value={categoryForm.description}
                      onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                    />
                    <Button type="submit" className="w-full">Create</Button>
                  </form>
                </DialogContent>
              </Dialog>

              <Dialog open={showItemModal} onOpenChange={setShowItemModal}>
                <DialogTrigger asChild>
                  <Button data-testid="add-item-button">+ Add Item</Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Create Menu Item</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleCreateItem} className="space-y-4">
                    <Input
                      placeholder="Item Name"
                      value={itemForm.name}
                      onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                      required
                      data-testid="item-name-input"
                    />
                    <textarea
                      placeholder="Description"
                      value={itemForm.description}
                      onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
                      className="w-full p-3 border rounded-md"
                      rows="3"
                    />
                    <Input
                      type="number"
                      placeholder="Price (₹)"
                      value={itemForm.base_price}
                      onChange={(e) => setItemForm({ ...itemForm, base_price: e.target.value })}
                      required
                      data-testid="item-price-input"
                    />

                    {/* CRITICAL: Fulfillment Type Toggles */}
                    <div className="border p-4 rounded-lg bg-blue-50">
                      <h3 className="font-semibold mb-3 text-sm">🎯 Fulfillment Types (Item-Level)</h3>
                      <p className="text-xs text-gray-600 mb-3">
                        Select which order modes this item can be fulfilled through.
                        Example: Fresh coffee can't be delivered, but biryani can.
                      </p>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-white rounded border">
                          <div>
                            <label className="font-medium text-sm">🍽️ Dine-In</label>
                            <p className="text-xs text-gray-500">Serve at table</p>
                          </div>
                          <Switch
                            checked={itemForm.fulfillment_types.includes('dine_in')}
                            onCheckedChange={() => toggleFulfillment('dine_in')}
                            data-testid="fulfillment-dinein"
                          />
                        </div>
                        <div className="flex items-center justify-between p-3 bg-white rounded border">
                          <div>
                            <label className="font-medium text-sm">📦 Takeout</label>
                            <p className="text-xs text-gray-500">Pack for pickup</p>
                          </div>
                          <Switch
                            checked={itemForm.fulfillment_types.includes('takeout')}
                            onCheckedChange={() => toggleFulfillment('takeout')}
                            data-testid="fulfillment-takeout"
                          />
                        </div>
                        <div className="flex items-center justify-between p-3 bg-white rounded border">
                          <div>
                            <label className="font-medium text-sm">🚚 Delivery</label>
                            <p className="text-xs text-gray-500">Ship to customer</p>
                          </div>
                          <Switch
                            checked={itemForm.fulfillment_types.includes('delivery')}
                            onCheckedChange={() => toggleFulfillment('delivery')}
                            data-testid="fulfillment-delivery"
                          />
                        </div>
                      </div>
                      {itemForm.fulfillment_types.length === 0 && (
                        <p className="text-red-600 text-xs mt-2">⚠️ Select at least one fulfillment type</p>
                      )}
                    </div>

                    <div className="flex items-center justify-between p-3 border rounded">
                      <label className="font-medium text-sm">🌱 Vegetarian</label>
                      <Switch
                        checked={itemForm.is_veg}
                        onCheckedChange={(checked) => setItemForm({ ...itemForm, is_veg: checked })}
                      />
                    </div>

                    <Button type="submit" className="w-full" disabled={itemForm.fulfillment_types.length === 0}>
                      Create Item
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-8">
        <div className="grid grid-cols-12 gap-6">
          {/* Categories Sidebar */}
          <div className="col-span-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Categories</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`w-full text-left p-3 rounded-lg transition ${
                      selectedCategory === cat.id
                        ? 'bg-teal-100 text-teal-900 font-medium'
                        : 'hover:bg-gray-100'
                    }`}
                    data-testid={`category-${cat.id}`}
                  >
                    {cat.name}
                  </button>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Items Grid */}
          <div className="col-span-9">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {items.map((item) => {
                let fulfillment = [];
                try {
                  fulfillment = JSON.parse(item.fulfillment_types);
                } catch {
                  fulfillment = item.fulfillment_types || [];
                }

                return (
                  <Card key={item.id} data-testid={`menu-item-${item.id}`}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-semibold">{item.name}</h3>
                        <button
                          onClick={() => deleteItem(item.id)}
                          className="text-red-600 hover:text-red-800 text-xs"
                        >
                          Delete
                        </button>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                      <div className="text-lg font-bold text-teal-600 mb-2">
                        ₹{(item.base_price / 100).toFixed(2)}
                      </div>
                      <div className="flex flex-wrap gap-1 mb-2">
                        {Array.isArray(fulfillment) && fulfillment.map((mode) => (
                          <span
                            key={mode}
                            className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded"
                          >
                            {mode.replace('_', '-')}
                          </span>
                        ))}
                      </div>
                      <div className="text-xs text-gray-500">
                        {item.is_veg ? '🌱 Veg' : '🍖 Non-Veg'}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MenuManager;