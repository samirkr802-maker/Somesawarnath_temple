import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, BookOpen, Eye } from 'lucide-react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const BlogManagement = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    title_hi: '',
    content: '',
    content_hi: '',
    excerpt: '',
    excerpt_hi: '',
    featured_image: '',
    category: '',
    tags: '',
    meta_description: '',
    status: 'draft'
  });

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/admin/blogs`);
      if (response.data.success) {
        setBlogs(response.data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch blogs');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const payload = {
        ...formData,
        tags: formData.tags.split(',').map(t => t.trim()).filter(t => t)
      };

      if (editingBlog) {
        await axios.put(`${BACKEND_URL}/api/admin/blogs/${editingBlog.id}`, payload);
        toast.success('Blog updated successfully');
      } else {
        await axios.post(`${BACKEND_URL}/api/admin/blogs`, payload);
        toast.success('Blog created successfully');
      }
      
      fetchBlogs();
      handleCloseDialog();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to save blog');
    }
  };

  const handleDelete = async (blogId) => {
    if (!window.confirm('Are you sure you want to delete this blog post?')) return;
    
    try {
      await axios.delete(`${BACKEND_URL}/api/admin/blogs/${blogId}`);
      toast.success('Blog deleted successfully');
      fetchBlogs();
    } catch (error) {
      toast.error('Failed to delete blog');
    }
  };

  const handleEdit = (blog) => {
    setEditingBlog(blog);
    setFormData({
      title: blog.title,
      title_hi: blog.title_hi,
      content: blog.content,
      content_hi: blog.content_hi,
      excerpt: blog.excerpt || '',
      excerpt_hi: blog.excerpt_hi || '',
      featured_image: blog.featured_image || '',
      category: blog.category || '',
      tags: blog.tags.join(', '),
      meta_description: blog.meta_description || '',
      status: blog.status
    });
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingBlog(null);
    setFormData({
      title: '',
      title_hi: '',
      content: '',
      content_hi: '',
      excerpt: '',
      excerpt_hi: '',
      featured_image: '',
      category: '',
      tags: '',
      meta_description: '',
      status: 'draft'
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Blog Management</h1>
          <p className="text-gray-600">Create and manage spiritual blog posts</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-orange-500 to-amber-500 text-white">
              <Plus className="h-5 w-5 mr-2" />
              Create Blog Post
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingBlog ? 'Edit Blog Post' : 'Create New Blog Post'}</DialogTitle>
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
                    placeholder="Blog title in English"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Title (Hindi) *</label>
                  <Input
                    name="title_hi"
                    value={formData.title_hi}
                    onChange={handleChange}
                    required
                    placeholder="शीर्षक हिंदी में"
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
                  rows={6}
                  placeholder="Blog content in English"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Content (Hindi) *</label>
                <Textarea
                  name="content_hi"
                  value={formData.content_hi}
                  onChange={handleChange}
                  required
                  rows={6}
                  placeholder="सामग्री हिंदी में"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Excerpt (English)</label>
                  <Textarea
                    name="excerpt"
                    value={formData.excerpt}
                    onChange={handleChange}
                    rows={2}
                    placeholder="Brief excerpt..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Excerpt (Hindi)</label>
                  <Textarea
                    name="excerpt_hi"
                    value={formData.excerpt_hi}
                    onChange={handleChange}
                    rows={2}
                    placeholder="संक्षिप्त विवरण..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Featured Image URL</label>
                  <Input
                    name="featured_image"
                    value={formData.featured_image}
                    onChange={handleChange}
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Category</label>
                  <Input
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    placeholder="Festival, Spiritual, News..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Tags (comma separated)</label>
                <Input
                  name="tags"
                  value={formData.tags}
                  onChange={handleChange}
                  placeholder="shiva, festival, mahashivratri"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Meta Description (SEO)</label>
                <Textarea
                  name="meta_description"
                  value={formData.meta_description}
                  onChange={handleChange}
                  rows={2}
                  placeholder="SEO meta description..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Status *</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  required
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div className="flex space-x-3 pt-4">
                <Button type="submit" className="flex-1 bg-gradient-to-r from-orange-500 to-amber-500">
                  {editingBlog ? 'Update Blog' : 'Create Blog'}
                </Button>
                <Button type="button" variant="outline" onClick={handleCloseDialog}>
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Blogs List */}
      <div className="grid grid-cols-1 gap-6">
        {blogs.map((blog) => (
          <div key={blog.id} className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow border border-gray-100 p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-3">
                  <h3 className="text-2xl font-bold text-gray-900">{blog.title}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    blog.status === 'published' ? 'bg-green-100 text-green-700' :
                    blog.status === 'draft' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {blog.status}
                  </span>
                </div>
                
                {blog.excerpt && (
                  <p className="text-gray-600 mb-4">{blog.excerpt}</p>
                )}
                
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  {blog.category && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
                      {blog.category}
                    </span>
                  )}
                  <span className="flex items-center">
                    <Eye className="h-4 w-4 mr-1" />
                    {blog.views} views
                  </span>
                  <span>{new Date(blog.created_at).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="flex space-x-2 ml-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEdit(blog)}
                >
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-red-600 hover:bg-red-50"
                  onClick={() => handleDelete(blog.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {blogs.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl shadow">
          <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No blog posts yet</h3>
          <p className="text-gray-600 mb-4">Create your first blog post to get started</p>
          <Button
            onClick={() => setIsDialogOpen(true)}
            className="bg-gradient-to-r from-orange-500 to-amber-500"
          >
            <Plus className="h-5 w-5 mr-2" />
            Create First Blog Post
          </Button>
        </div>
      )}
    </div>
  );
};

export default BlogManagement;
