import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, Clock } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const AartiTimingsManagement = () => {
  const [timings, setTimings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTiming, setEditingTiming] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    name_hi: '',
    time: '',
    description: '',
    description_hi: '',
    is_active: true,
    order: 0
  });

  useEffect(() => {
    fetchTimings();
  }, []);

  const fetchTimings = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/admin/aarti-timings`);
      if (response.data.success) {
        setTimings(response.data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch aarti timings');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const payload = {
        ...formData,
        order: parseInt(formData.order)
      };

      if (editingTiming) {
        await axios.put(`${BACKEND_URL}/api/admin/aarti-timings/${editingTiming.id}`, payload);
        toast.success('Aarti timing updated successfully');
      } else {
        await axios.post(`${BACKEND_URL}/api/admin/aarti-timings`, payload);
        toast.success('Aarti timing created successfully');
      }
      
      fetchTimings();
      handleCloseDialog();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to save aarti timing');
    }
  };

  const handleDelete = async (timingId) => {
    if (!window.confirm('Are you sure you want to delete this aarti timing?')) return;
    
    try {
      await axios.delete(`${BACKEND_URL}/api/admin/aarti-timings/${timingId}`);
      toast.success('Aarti timing deleted successfully');
      fetchTimings();
    } catch (error) {
      toast.error('Failed to delete aarti timing');
    }
  };

  const handleEdit = (timing) => {
    setEditingTiming(timing);
    setFormData({
      name: timing.name,
      name_hi: timing.name_hi,
      time: timing.time,
      description: timing.description || '',
      description_hi: timing.description_hi || '',
      is_active: timing.is_active,
      order: timing.order
    });
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingTiming(null);
    setFormData({
      name: '',
      name_hi: '',
      time: '',
      description: '',
      description_hi: '',
      is_active: true,
      order: 0
    });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Aarti Timings Management</h1>
          <p className="text-gray-600">Manage daily aarti schedule and darshan timings</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-orange-500 to-amber-500 text-white">
              <Plus className="h-5 w-5 mr-2" />
              Add Aarti Time
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingTiming ? 'Edit Aarti Timing' : 'Add New Aarti Timing'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Name (English) *</label>
                  <Input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="Morning Aarti"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Name (Hindi) *</label>
                  <Input
                    name="name_hi"
                    value={formData.name_hi}
                    onChange={handleChange}
                    required
                    placeholder="प्रातः आरती"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Time *</label>
                <Input
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  required
                  placeholder="6:00 AM"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Description (English)</label>
                  <Textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={2}
                    placeholder="Optional description"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Description (Hindi)</label>
                  <Textarea
                    name="description_hi"
                    value={formData.description_hi}
                    onChange={handleChange}
                    rows={2}
                    placeholder="वैकल्पिक विवरण"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Display Order</label>
                  <Input
                    type="number"
                    name="order"
                    value={formData.order}
                    onChange={handleChange}
                    placeholder="0"
                  />
                </div>
                <div className="flex items-center space-x-2 pt-8">
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={formData.is_active}
                    onChange={handleChange}
                    className="w-4 h-4"
                  />
                  <label className="text-sm font-medium">Active</label>
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                <Button type="submit" className="flex-1 bg-gradient-to-r from-orange-500 to-amber-500">
                  {editingTiming ? 'Update Timing' : 'Add Timing'}
                </Button>
                <Button type="button" variant="outline" onClick={handleCloseDialog}>
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Timings List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {timings.map((timing) => (
          <div key={timing.id} className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow border border-gray-100 p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-amber-400 rounded-full flex items-center justify-center">
                  <Clock className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{timing.name}</h3>
                  <p className="text-sm text-gray-600">{timing.name_hi}</p>
                </div>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                timing.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
              }`}>
                {timing.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
            
            <div className="mb-4">
              <p className="text-2xl font-bold text-orange-600">{timing.time}</p>
              {timing.description && (
                <p className="text-sm text-gray-600 mt-2">{timing.description}</p>
              )}
            </div>

            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => handleEdit(timing)}
              >
                <Edit className="h-4 w-4 mr-1" />
                Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-red-600 hover:bg-red-50"
                onClick={() => handleDelete(timing.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {timings.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl shadow">
          <Clock className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No aarti timings yet</h3>
          <p className="text-gray-600 mb-4">Add your first aarti timing schedule</p>
          <Button
            onClick={() => setIsDialogOpen(true)}
            className="bg-gradient-to-r from-orange-500 to-amber-500"
          >
            <Plus className="h-5 w-5 mr-2" />
            Add First Timing
          </Button>
        </div>
      )}
    </div>
  );
};

export default AartiTimingsManagement;
