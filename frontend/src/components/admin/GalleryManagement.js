import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, Image, Video, Upload, X } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const GalleryManagement = () => {
  const [galleryItems, setGalleryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    title_hi: '',
    description: '',
    description_hi: '',
    category: '',
    album: '',
    media_type: 'image'
  });

  useEffect(() => {
    fetchGalleryItems();
  }, []);

  const fetchGalleryItems = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/admin/gallery`);
      if (response.data.success) {
        setGalleryItems(response.data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch gallery items');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');

    if (!isImage && !isVideo) {
      toast.error('Please select an image or video file');
      return;
    }

    setSelectedFile(file);
    setFormData({
      ...formData,
      media_type: isImage ? 'image' : 'video'
    });

    // Create preview URL
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  const uploadToCloudinary = async () => {
    if (!selectedFile) {
      toast.error('Please select a file to upload');
      return null;
    }

    try {
      setUploading(true);
      setUploadProgress(10);

      // Get signed upload parameters from backend
      const resourceType = formData.media_type;
      const folder = resourceType === 'image' ? 'gallery/images' : 'gallery/videos';
      
      const sigResponse = await axios.get(
        `${BACKEND_URL}/api/cloudinary/signature`,
        { params: { resource_type: resourceType, folder } }
      );

      setUploadProgress(30);
      const { signature, timestamp, cloud_name, api_key } = sigResponse.data;

      // Upload to Cloudinary
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('api_key', api_key);
      formData.append('timestamp', timestamp);
      formData.append('signature', signature);
      formData.append('folder', folder);

      setUploadProgress(50);

      const uploadUrl = `https://api.cloudinary.com/v1_1/${cloud_name}/${resourceType}/upload`;
      const uploadResponse = await axios.post(uploadUrl, formData, {
        onUploadProgress: (progressEvent) => {
          const progress = 50 + Math.round((progressEvent.loaded * 50) / progressEvent.total);
          setUploadProgress(progress);
        }
      });

      setUploadProgress(100);

      return {
        media_url: uploadResponse.data.secure_url,
        public_id: uploadResponse.data.public_id,
        resource_type: resourceType
      };
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload file to Cloudinary');
      return null;
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedFile) {
      toast.error('Please select a file to upload');
      return;
    }

    try {
      // Upload to Cloudinary first
      const cloudinaryData = await uploadToCloudinary();
      if (!cloudinaryData) return;

      // Save to database
      const payload = {
        title: formData.title,
        title_hi: formData.title_hi,
        description: formData.description || null,
        description_hi: formData.description_hi || null,
        media_url: cloudinaryData.media_url,
        public_id: cloudinaryData.public_id,
        resource_type: cloudinaryData.resource_type,
        media_type: formData.media_type,
        category: formData.category || null,
        album: formData.album || null
      };

      await axios.post(`${BACKEND_URL}/api/admin/gallery`, payload);
      toast.success('Gallery item added successfully');

      fetchGalleryItems();
      handleCloseDialog();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to save gallery item');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Are you sure you want to delete "${item.title}"?`)) return;

    try {
      // Delete from database first
      const response = await axios.delete(`${BACKEND_URL}/api/admin/gallery/${item.id}`);

      // Delete from Cloudinary
      if (response.data.success && response.data.public_id) {
        try {
          await axios.delete(`${BACKEND_URL}/api/cloudinary/asset`, {
            params: {
              public_id: response.data.public_id,
              resource_type: response.data.resource_type || 'image'
            }
          });
        } catch (cloudinaryError) {
          console.error('Cloudinary deletion error:', cloudinaryError);
          // Continue even if Cloudinary deletion fails
        }
      }

      toast.success('Gallery item deleted successfully');
      fetchGalleryItems();
    } catch (error) {
      toast.error('Failed to delete gallery item');
    }
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedFile(null);
    setPreviewUrl(null);
    setFormData({
      title: '',
      title_hi: '',
      description: '',
      description_hi: '',
      category: '',
      album: '',
      media_type: 'image'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading gallery items...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gallery Management</h2>
          <p className="text-gray-600 mt-1">Manage temple photos and videos</p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Media
        </Button>
      </div>

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {galleryItems.map((item) => (
          <div key={item.id} className="bg-white rounded-lg shadow-md overflow-hidden group">
            {/* Media Preview */}
            <div className="relative aspect-video bg-gray-100">
              {item.media_type === 'image' ? (
                <img
                  src={item.media_url}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <video
                  src={item.media_url}
                  className="w-full h-full object-cover"
                  controls
                />
              )}
              
              {/* Media Type Badge */}
              <div className="absolute top-2 left-2">
                {item.media_type === 'image' ? (
                  <div className="bg-blue-500 text-white px-2 py-1 rounded-full text-xs flex items-center gap-1">
                    <Image className="h-3 w-3" />
                    Image
                  </div>
                ) : (
                  <div className="bg-purple-500 text-white px-2 py-1 rounded-full text-xs flex items-center gap-1">
                    <Video className="h-3 w-3" />
                    Video
                  </div>
                )}
              </div>

              {/* Delete Button */}
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDelete(item)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Content */}
            <div className="p-4">
              <h3 className="font-semibold text-gray-900 line-clamp-1">{item.title}</h3>
              <p className="text-sm text-gray-500 mt-1 line-clamp-1">{item.title_hi}</p>
              {item.description && (
                <p className="text-sm text-gray-600 mt-2 line-clamp-2">{item.description}</p>
              )}
              <div className="flex gap-2 mt-3">
                {item.category && (
                  <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded">
                    {item.category}
                  </span>
                )}
                {item.album && (
                  <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                    {item.album}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {galleryItems.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <Image className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No gallery items yet</h3>
          <p className="text-gray-600 mb-4">Start by uploading your first photo or video</p>
          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Media
          </Button>
        </div>
      )}

      {/* Upload Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Gallery Item</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* File Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload File *
              </label>
              
              {!previewUrl ? (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-orange-500 transition-colors">
                  <input
                    type="file"
                    accept="image/*,video/*"
                    onChange={handleFileChange}
                    className="hidden"
                    id="file-upload"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-2">Click to upload or drag and drop</p>
                    <p className="text-sm text-gray-500">Images or Videos (Max 100MB)</p>
                  </label>
                </div>
              ) : (
                <div className="relative">
                  {formData.media_type === 'image' ? (
                    <img src={previewUrl} alt="Preview" className="w-full h-64 object-cover rounded-lg" />
                  ) : (
                    <video src={previewUrl} className="w-full h-64 object-cover rounded-lg" controls />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFile(null);
                      setPreviewUrl(null);
                    }}
                    className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title (English) *</label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter title in English"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title (Hindi) *</label>
              <Input
                value={formData.title_hi}
                onChange={(e) => setFormData({ ...formData, title_hi: e.target.value })}
                placeholder="शीर्षक हिंदी में दर्ज करें"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description (English)</label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Optional description"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description (Hindi)</label>
              <Textarea
                value={formData.description_hi}
                onChange={(e) => setFormData({ ...formData, description_hi: e.target.value })}
                placeholder="वैकल्पिक विवरण"
                rows={3}
              />
            </div>

            {/* Category & Album */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <Input
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="e.g., Festival, Temple"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Album</label>
                <Input
                  value={formData.album}
                  onChange={(e) => setFormData({ ...formData, album: e.target.value })}
                  placeholder="e.g., 2024 Events"
                />
              </div>
            </div>

            {/* Upload Progress */}
            {uploading && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Uploading...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-orange-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                Cancel
              </Button>
              <Button type="submit" disabled={uploading || !selectedFile}>
                {uploading ? 'Uploading...' : 'Upload & Save'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default GalleryManagement;
