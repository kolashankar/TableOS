import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { toast } from 'sonner';

const TablesManager = () => {
  const [tables, setTables] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [qrModal, setQrModal] = useState(null);
  const [formData, setFormData] = useState({ name: '', section: 'Indoor', capacity: 4 });

  useEffect(() => {
    fetchTables();
  }, []);

  const fetchTables = async () => {
    try {
      const response = await api.get('/tables');
      setTables(response.data);
    } catch (error) {
      console.error('Error fetching tables:', error);
    }
  };

  const handleCreateTable = async (e) => {
    e.preventDefault();
    try {
      await api.post('/tables', formData);
      toast.success('Table created with QR code!');
      setShowModal(false);
      setFormData({ name: '', section: 'Indoor', capacity: 4 });
      fetchTables();
    } catch (error) {
      toast.error('Failed to create table');
    }
  };

  const showQR = async (tableId) => {
    try {
      const response = await api.get(`/tables/${tableId}/qr`);
      setQrModal(response.data);
    } catch (error) {
      toast.error('Failed to generate QR code');
    }
  };

  const deleteTable = async (tableId) => {
    if (!window.confirm('Delete this table?')) return;
    try {
      await api.delete(`/tables/${tableId}`);
      toast.success('Table deleted');
      fetchTables();
    } catch (error) {
      toast.error('Failed to delete table');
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
            <h1 className="text-2xl font-bold text-gray-900">Tables & QR Codes</h1>
            <Dialog open={showModal} onOpenChange={setShowModal}>
              <DialogTrigger asChild>
                <Button>+ Add Table</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Table</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateTable} className="space-y-4">
                  <Input
                    placeholder="Table Name (e.g., Table 1)"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                  <Input
                    placeholder="Section (e.g., Indoor, Outdoor)"
                    value={formData.section}
                    onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                  />
                  <Input
                    type="number"
                    placeholder="Capacity"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
                    min="1"
                  />
                  <Button type="submit" className="w-full">
                    Create Table
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tables.map((table) => (
            <Card key={table.id}>
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold">{table.name}</h3>
                    <p className="text-sm text-gray-600">{table.section}</p>
                    <p className="text-xs text-gray-500">Capacity: {table.capacity}</p>
                  </div>
                  <button
                    onClick={() => deleteTable(table.id)}
                    className="text-red-600 hover:text-red-800 text-xs"
                  >
                    Delete
                  </button>
                </div>
                <Button
                  onClick={() => showQR(table.id)}
                  variant="outline"
                  className="w-full"
                  size="sm"
                >
                  📱 Show QR Code
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* QR Code Modal */}
      {qrModal && (
        <Dialog open={!!qrModal} onOpenChange={() => setQrModal(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{qrModal.table_name} - QR Code</DialogTitle>
            </DialogHeader>
            <div className="text-center">
              <img
                src={qrModal.qr_image}
                alt="QR Code"
                className="mx-auto mb-4"
                style={{ width: '300px', height: '300px' }}
              />
              <p className="text-sm text-gray-600 mb-2">Scan to order</p>
              <p className="text-xs text-gray-400 break-all">{qrModal.qr_url}</p>
              <Button
                className="mt-4"
                onClick={() => {
                  const link = document.createElement('a');
                  link.href = qrModal.qr_image;
                  link.download = `${qrModal.table_name}-QR.png`;
                  link.click();
                }}
              >
                Download QR Code
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default TablesManager;