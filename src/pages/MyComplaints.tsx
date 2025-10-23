import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { ChevronDown, ChevronUp, CheckCircle, Clock, AlertCircle, PlayCircle, Calendar } from 'lucide-react';
import { Complaint } from '@/types';




export const MyComplaints = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [expandedComplaint, setExpandedComplaint] = useState<string | null>(null);
  const [complaints, setComplaints] = useState<any[]>([]);

  // Debug: Log user and complaints after fetch
  useEffect(() => {
    if (user) {
      console.log('[MyComplaints] Logged in user:', user);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const token = localStorage.getItem('token');
    const fetchComplaints = async () => {
      try {
        const res = await axios.get('/api/complaints/my', {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('[MyComplaints] fetch /api/complaints/my response', res.data);
        // Map backend fields to frontend expectations
        const mapped = res.data.map((c: any) => ({
          id: c._id || c.id,
          title: c.title ? c.title : (c.description?.slice(0, 30) || 'Complaint'),
          description: c.description,
          images: c.imageUrl ? [c.imageUrl] : (c.images || []),
          category: c.category || c.severity || '',
          department: c.departmentName || (typeof c.department === 'object' ? c.department.departmentName : c.department) || '',
          status: c.status === 'Received' ? 'reported' : c.status === 'Accepted' || c.status === 'In Progress' ? 'in-progress' : c.status === 'Resolved' ? 'solved' : (c.status || 'reported'),
          priority: c.priority || 0,
          upvotes: c.upvotes || 0,
          upvotedBy: c.upvotedBy || [],
          location: {
            pincode: c.location?.pincode || c.pincode,
            wardNumber: c.location?.ward || c.ward
          },
          citizenId: String(c.citizen?._id || c.citizen || ''),
          citizenName: c.citizen?.name || '',
          assignedTo: c.assignedTo,
          createdAt: c.submittedAt ? new Date(c.submittedAt) : (c.createdAt ? new Date(c.createdAt) : new Date()),
          updatedAt: c.updatedAt ? new Date(c.updatedAt) : new Date(),
          statusHistory: c.statusHistory || [],
        }));
  setComplaints(mapped);
  // Debug: Log fetched complaints
  console.log('[MyComplaints] Complaints fetched from /api/complaints/my:', mapped);
      } catch (err) {
        // Optionally show error toast
      }
    };
    fetchComplaints();

    // Real-time status updates
    import('@/lib/socket').then(({ connectSocket, getSocket }) => {
      const socket = connectSocket(token || '');
      socket.emit('join', `${user.id}`);
      socket.on('notification', (data: any) => {
        if (data.type === 'complaint-status' && data.complaintId) {
          setComplaints((prev) => prev.map((c) =>
            c.id === data.complaintId && data.statusHistory
              ? { ...c, status: data.status, statusHistory: data.statusHistory }
              : c
          ));
        } else if (data.type === 'new-complaint-personal' && data.complaint) {
          // Prepend the new complaint for the owner
          const c = data.complaint;
          const mapped = {
            id: c._id || c.id,
            title: c.title ? c.title : (c.description?.slice(0, 30) || 'Complaint'),
            description: c.description,
            images: c.imageUrl ? [c.imageUrl] : (c.images || []),
            category: c.category || c.severity || '',
            department: c.departmentName || (typeof c.department === 'object' ? c.department.departmentName : c.department) || '',
            status: c.status === 'Received' ? 'reported' : c.status === 'Accepted' || c.status === 'In Progress' ? 'in-progress' : c.status === 'Resolved' ? 'solved' : (c.status || 'reported'),
            priority: c.priority || 0,
            upvotes: c.upvotes || 0,
            upvotedBy: c.upvotedBy || [],
            location: { pincode: c.location?.pincode || c.pincode, wardNumber: c.location?.ward || c.ward },
            citizenId: c.citizen?._id || c.citizen,
            citizenName: c.citizen?.name || '',
            assignedTo: c.assignedTo,
            createdAt: c.submittedAt ? new Date(c.submittedAt) : (c.createdAt ? new Date(c.createdAt) : new Date()),
            updatedAt: c.updatedAt ? new Date(c.updatedAt) : new Date(),
            statusHistory: c.statusHistory || [],
          };
          setComplaints(prev => [mapped, ...prev]);
        }
      });
      // Cleanup
      return () => {
        const s = getSocket();
        if (s) s.off('notification');
      };
    });
  }, [user]);



  // Only show complaints raised by this user; compare as strings to avoid ObjectId mismatch
  const myComplaints = complaints.filter((c) => String(c.citizenId) === String(user?.id));
  if (!user) return null;

  // Generate a random sample issue (not from user)
  const randomSampleIssue = {
    id: 'sample-issue',
    title: 'Garbage Not Collected',
    description: 'Garbage has not been collected from the street for 3 days.',
    images: [
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=300',
    ],
    category: 'Sanitation',
    department: 'Municipal',
    status: 'in-progress',
    priority: 1,
    upvotes: 12,
    upvotedBy: [],
    location: { pincode: '834001', wardNumber: '5' },
    citizenId: 'demo-citizen',
    citizenName: 'Demo User',
    assignedTo: 'Sanitation Officer',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(),
    statusHistory: [
      {
        status: 'Complaint Raised',
        message: 'Complaint submitted by citizen.',
        updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        updatedBy: 'Demo User',
        images: [],
      },
      {
        status: 'Problem Accepted',
        message: 'Sanitation department accepted the complaint.',
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        updatedBy: 'Sanitation Officer',
        images: [],
      },
      {
        status: 'Work in Progress',
        message: 'Garbage collection scheduled.',
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        updatedBy: 'Sanitation Officer',
        images: [],
      },
    ],
  };

  const getStatusColor = (status: string) => {
    switch (status) {
  case 'solved': return 'text-green-600 bg-green-50 border-green-200';
      case 'in-progress': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'reported': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (statusName: string) => {
    switch (statusName) {
      case 'Complaint Raised': return <Calendar className="h-4 w-4 text-blue-500" />;
      case 'Problem Accepted': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'Work in Progress': return <PlayCircle className="h-4 w-4 text-blue-500" />;
      case 'Delayed': return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'Problem Solved': return <CheckCircle className="h-4 w-4 text-green-600" />;
      default: return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const toggleExpanded = (complaintId: string) => {
    setExpandedComplaint(expandedComplaint === complaintId ? null : complaintId);
  };

  return (
  <div className="min-h-screen" style={{ background: '#d8e5f9ff' }}>
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-foreground mb-8">My Complaints</h1>
            
            {/* Always show the random sample issue at the top */}
            <div className="space-y-4">
              <Card key={randomSampleIssue.id} className="overflow-hidden">
                <CardContent className="p-4">
                  {/* Main complaint info */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-4">
                      <img
                        src={randomSampleIssue.images[0]}
                        alt="Complaint"
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground">{randomSampleIssue.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          Ward {randomSampleIssue.location.wardNumber}, {randomSampleIssue.location.pincode}
                        </p>
                        <Badge variant="outline" className="mt-1">
                          {randomSampleIssue.category}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className={`px-3 py-1 rounded-full border text-sm font-medium ${getStatusColor(randomSampleIssue.status)}`}>
                        {randomSampleIssue.status === 'solved' && 'Solved'}
                        {randomSampleIssue.status === 'in-progress' && 'Ongoing'}
                        {randomSampleIssue.status === 'reported' && 'Pending'}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleExpanded(randomSampleIssue.id)}
                        className="flex items-center space-x-1"
                      >
                        <span>Track</span>
                        {expandedComplaint === randomSampleIssue.id ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                  {/* Expandable timeline */}
                  {expandedComplaint === randomSampleIssue.id && (
                    <div className="border-t pt-6 mt-4">
                      <h4 className="font-semibold mb-4 text-foreground">Complaint Timeline</h4>
                      <div className="space-y-4">
                        {randomSampleIssue.statusHistory.map((status, index) => (
                          <div key={index} className="flex items-start space-x-4">
                            <div className="flex flex-col items-center">
                              <div className="w-8 h-8 rounded-full bg-card border-2 border-primary flex items-center justify-center">
                                {getStatusIcon(status.status)}
                              </div>
                              {index < randomSampleIssue.statusHistory.length - 1 && (
                                <div className="w-0.5 h-12 bg-border mt-2"></div>
                              )}
                            </div>
                            <div className="flex-1 pb-4">
                              <div className="flex items-center justify-between mb-1">
                                <h5 className="font-medium text-foreground">{status.status}</h5>
                                <span className="text-xs text-muted-foreground">
                                  {status.updatedAt.toLocaleDateString()} {status.updatedAt.toLocaleTimeString()}
                                </span>
                              </div>
                              <p className="text-sm text-muted-foreground mb-2">{status.message}</p>
                              <p className="text-xs text-muted-foreground">Updated by: {status.updatedBy}</p>
                              {status.images && status.images.length > 0 && (
                                <div className="flex space-x-2 mt-3">
                                  {status.images.map((image, imgIndex) => (
                                    <img
                                      key={imgIndex}
                                      src={image}
                                      alt={`${status.status} image`}
                                      className="w-20 h-20 rounded-lg object-cover border"
                                    />
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
              {/* User's own complaints */}
              {myComplaints.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <p className="text-muted-foreground">No complaints submitted yet.</p>
                  </CardContent>
                </Card>
              ) : (
                myComplaints.map((complaint) => (
                  <Card key={complaint.id} className="overflow-hidden">
                    <CardContent className="p-4">
                      {/* Main complaint info */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-4">
                          <img
                            src={complaint.images[0]}
                            alt="Complaint"
                            className="w-16 h-16 rounded-lg object-cover"
                          />
                          <div className="flex-1">
                            <h3 className="font-semibold text-foreground">{complaint.title}</h3>
                            <p className="text-sm text-muted-foreground">
                              Ward {complaint.location.wardNumber}, {complaint.location.pincode}
                            </p>
                            <Badge variant="outline" className="mt-1">
                              {complaint.category && complaint.department
                                ? `${complaint.category} | ${complaint.department}`
                                : complaint.category || complaint.department}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <div className={`px-3 py-1 rounded-full border text-sm font-medium ${getStatusColor(complaint.status)}`}>
                            {complaint.status === 'solved' && 'Solved'}
                            {complaint.status === 'in-progress' && 'Ongoing'}
                            {complaint.status === 'reported' && 'Pending'}
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleExpanded(complaint.id)}
                            className="flex items-center space-x-1"
                          >
                            <span>Track</span>
                            {expandedComplaint === complaint.id ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </Button>
                          {complaint.status !== 'solved' && (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={async () => {
                                if (!window.confirm('Are you sure you want to remove this complaint?')) return;
                                try {
                                  const token = localStorage.getItem('token');
                                  await axios.delete(`/api/complaints/${complaint.id}`, {
                                    headers: { Authorization: `Bearer ${token}` }
                                  });
                                  setComplaints((prev) => prev.filter((c) => c.id !== complaint.id));
                                } catch (err) {
                                  alert('Failed to remove complaint.');
                                }
                              }}
                            >
                              Remove
                            </Button>
                          )}
                        </div>
                      </div>
                      {/* Expandable timeline */}
                      {expandedComplaint === complaint.id && (
                        <div className="border-t pt-6 mt-4">
                          <h4 className="font-semibold mb-4 text-foreground">Complaint Timeline</h4>
                          <div className="space-y-4">
                            {complaint.statusHistory.map((status, index) => (
                              <div key={index} className="flex items-start space-x-4">
                                <div className="flex flex-col items-center">
                                  <div className="w-8 h-8 rounded-full bg-card border-2 border-primary flex items-center justify-center">
                                    {getStatusIcon(status.status)}
                                  </div>
                                  {index < complaint.statusHistory.length - 1 && (
                                    <div className="w-0.5 h-12 bg-border mt-2"></div>
                                  )}
                                </div>
                                <div className="flex-1 pb-4">
                                  <div className="flex items-center justify-between mb-1">
                                    <h5 className="font-medium text-foreground">{status.status}</h5>
                                    <span className="text-xs text-muted-foreground">
                                      {status.updatedAt && (new Date(status.updatedAt)).toLocaleDateString()} {status.updatedAt && (new Date(status.updatedAt)).toLocaleTimeString()}
                                    </span>
                                  </div>
                                  <p className="text-sm text-muted-foreground mb-2">{status.message}</p>
                                  <p className="text-xs text-muted-foreground">Updated by: {status.updatedBy}</p>
                                  {status.images && status.images.length > 0 && (
                                    <div className="flex space-x-2 mt-3">
                                      {status.images.map((image, imgIndex) => (
                                        <img
                                          key={imgIndex}
                                          src={image}
                                          alt={`${status.status} image`}
                                          className="w-20 h-20 rounded-lg object-cover border"
                                        />
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};