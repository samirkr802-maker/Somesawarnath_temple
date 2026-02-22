import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, CheckCircle, XCircle, Clock } from 'lucide-react';
import { Button } from '../ui/button';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const VolunteersManagement = () => {
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchVolunteers();
  }, [filter]);

  const fetchVolunteers = async () => {
    try {
      const statusFilter = filter !== 'all' ? filter : null;
      const response = await axios.get(`${BACKEND_URL}/api/admin/volunteers`, {
        params: { status_filter: statusFilter }
      });
      if (response.data.success) {
        setVolunteers(response.data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch volunteers');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (volunteerId, newStatus) => {
    try {
      await axios.patch(`${BACKEND_URL}/api/admin/volunteers/${volunteerId}/status?new_status=${newStatus}`);
      toast.success(`Volunteer ${newStatus === 'approved' ? 'approved' : 'rejected'} successfully`);
      fetchVolunteers();
    } catch (error) {
      toast.error('Failed to update volunteer status');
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
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Volunteers Management</h1>
        <p className="text-gray-600">Manage volunteer applications and approvals</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-2 mb-6">
        {['all', 'pending', 'approved', 'rejected'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === status
                ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      {/* Volunteers List */}
      <div className="grid grid-cols-1 gap-6">
        {volunteers.map((volunteer) => (
          <div key={volunteer.id} className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow border border-gray-100 p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-3">
                  <h3 className="text-xl font-bold text-gray-900">{volunteer.name}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    volunteer.status === 'approved' ? 'bg-green-100 text-green-700' :
                    volunteer.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {volunteer.status}
                  </span>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-600">Email</p>
                    <p className="font-medium text-gray-900">{volunteer.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Phone</p>
                    <p className="font-medium text-gray-900">{volunteer.phone}</p>
                  </div>
                  {volunteer.address && (
                    <div className="md:col-span-2">
                      <p className="text-sm text-gray-600">Address</p>
                      <p className="font-medium text-gray-900">{volunteer.address}</p>
                    </div>
                  )}
                  {volunteer.skills && volunteer.skills.length > 0 && (
                    <div className="md:col-span-2">
                      <p className="text-sm text-gray-600 mb-2">Skills</p>
                      <div className="flex flex-wrap gap-2">
                        {volunteer.skills.map((skill, index) => (
                          <span key={index} className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {volunteer.message && (
                    <div className="md:col-span-2">
                      <p className="text-sm text-gray-600">Message</p>
                      <p className="text-gray-700">{volunteer.message}</p>
                    </div>
                  )}
                </div>
                
                <p className="text-sm text-gray-500">
                  Applied on: {new Date(volunteer.applied_at).toLocaleDateString()}
                </p>
              </div>

              {volunteer.status === 'pending' && (
                <div className="flex space-x-2 ml-4">
                  <Button
                    size="sm"
                    className="bg-green-600 hover:bg-green-700"
                    onClick={() => handleStatusUpdate(volunteer.id, 'approved')}
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-red-600 hover:bg-red-50"
                    onClick={() => handleStatusUpdate(volunteer.id, 'rejected')}
                  >
                    <XCircle className="h-4 w-4 mr-1" />
                    Reject
                  </Button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {volunteers.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl shadow">
          <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {filter === 'all' ? 'No volunteer applications yet' : `No ${filter} volunteers`}
          </h3>
          <p className="text-gray-600">Applications will appear here when submitted</p>
        </div>
      )}
    </div>
  );
};

export default VolunteersManagement;
