import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, Bell, AlertCircle } from 'lucide-react';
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

const AnnouncementsManagement = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    title_hi: '',
    content: '',
    content_hi: '',
    priority: 'medium',
    show_on_homepage: true,
    expires_at: ''
  });

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/admin/announcements`);
      if (response.data.success) {
        setAnnouncements(response.data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch announcements');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const payload = {
        ...formData,
        expires_at: formData.expires_at || null
      };

      if (editingAnnouncement) {
        await axios.put(`${BACKEND_URL}/api/admin/announcements/${editingAnnouncement.id}`, payload);
        toast.success('Announcement updated successfully');
      } else {
        await axios.post(`${BACKEND_URL}/api/admin/announcements`, payload);
        toast.success('Announcement created successfully');
      }
      
      fetchAnnouncements();
      handleCloseDialog();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to save announcement');
    }
  };

  const handleDelete = async (announcementId) => {
    if (!window.confirm('Are you sure you want to delete this announcement?')) return;
    
    try {
      await axios.delete(`${BACKEND_URL}/api/admin/announcements/${announcementId}`);
      toast.success('Announcement deleted successfully');
      fetchAnnouncements();
    } catch (error) {
      toast.error('Failed to delete announcement');
    }
  };

  const handleEdit = (announcement) => {
    setEditingAnnouncement(announcement);
    setFormData({
      title: announcement.title,
      title_hi: announcement.title_hi,
      content: announcement.content,
      content_hi: announcement.content_hi,
      priority: announcement.priority,
      show_on_homepage: announcement.show_on_homepage,
      expires_at: announcement.expires_at ? announcement.expires_at.split('T')[0] : ''
    });
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingAnnouncement(null);
    setFormData({
      title: '',
      title_hi: '',
      content: '',
      content_hi: '',
      priority: 'medium',
      show_on_homepage: true,
      expires_at: ''
    });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-700';
      case 'high': return 'bg-orange-100 text-orange-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'low': return 'bg-blue-100 text-blue-700';
      default: return 'bg-gray-100 text-gray-700';
    }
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Announcements Management</h1>
          <p className="text-gray-600">Create and manage temple announcements and notices</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-orange-500 to-amber-500 text-white">
              <Plus className="h-5 w-5 mr-2" />
              Create Announcement
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingAnnouncement ? 'Edit Announcement' : 'Create New Announcement'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Title (English) *</label>
                  <Input
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    placeholder="Announcement title"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Title (Hindi) *</label>
                  <Input
                    name="title_hi"
                    value={formData.title_hi}
                    onChange={handleChange}
                    required
                    placeholder="घोषणा शीर्षक"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Content (English) *</label>
                <Textarea
                  name="content"
                  value={formData.content}
                  onChange={handleChange}
                  required
                  rows={4}
                  placeholder="Announcement content"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Content (Hindi) *</label>
                <Textarea
                  name="content_hi"
                  value={formData.content_hi}
                  onChange={handleChange}
                  required
                  rows={4}
                  placeholder="घोषणा सामग्री"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Priority *</label>
                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    required
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Expires On</label>
                  <Input
                    type="date"
                    name="expires_at"
                    value={formData.expires_at}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  name="show_on_homepage"
                  checked={formData.show_on_homepage}
                  onChange={handleChange}
                  className="w-4 h-4"
                />
                <label className="text-sm font-medium">Show on Homepage</label>
              </div>

              <div className="flex space-x-3 pt-4">
                <Button type="submit" className="flex-1 bg-gradient-to-r from-orange-500 to-amber-500">
                  {editingAnnouncement ? 'Update Announcement' : 'Create Announcement'}
                </Button>
                <Button type="button" variant="outline" onClick={handleCloseDialog}>
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Announcements List */}
      <div className="space-y-4">
        {announcements.map((announcement) => (
          <div key={announcement.id} className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow border-l-4 border-orange-500 p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-3">
                  <AlertCircle className="h-5 w-5 text-orange-500" />
                  <h3 className="text-xl font-bold text-gray-900">{announcement.title}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getPriorityColor(announcement.priority)}`}>
                    {announcement.priority}
                  </span>
                  {announcement.show_on_homepage && (
                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                      Homepage
                    </span>
                  )}
                </div>
                
                <p className="text-gray-700 mb-4">{announcement.content}</p>
                
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <span>{new Date(announcement.created_at).toLocaleDateString()}</span>
                  {announcement.expires_at && (
                    <span>Expires: {new Date(announcement.expires_at).toLocaleDateString()}</span>
                  )}
                </div>
              </div>

              <div className="flex space-x-2 ml-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEdit(announcement)}
                >
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-red-600 hover:bg-red-50"
                  onClick={() => handleDelete(announcement.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {announcements.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl shadow">
          <Bell className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No announcements yet</h3>
          <p className="text-gray-600 mb-4">Create your first announcement</p>
          <Button
            onClick={() => setIsDialogOpen(true)}
            className="bg-gradient-to-r from-orange-500 to-amber-500"
          >
            <Plus className="h-5 w-5 mr-2" />
            Create First Announcement
          </Button>
        </div>
      )}
    </div>
  );
};

export default AnnouncementsManagement;
