import React, { useState, useEffect } from 'react';
import { connectSocket, getSocket } from '@/lib/socket';
import axios from 'axios';
import { ArrowLeft, MapPin, ArrowUp, Check, Clock, User as UserIcon, Filter, ListChecks, BarChart2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from '@/components/ui/use-toast';

export const DepartmentDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [complaints, setComplaints] = useState<any[]>([]);
  const [statusUpdate, setStatusUpdate] = useState<Record<string, { status: string; file: File | null }>>({});
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('/api/complaints/department', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const mapped = res.data.map((c: any) => ({
          id: c._id || c.id,
          title: c.title,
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
          citizenId: c.citizen?._id || c.citizen,
          citizenName: c.citizen?.name || '',
          assignedTo: c.assignedTo,
          createdAt: c.submittedAt ? new Date(c.submittedAt) : (c.createdAt ? new Date(c.createdAt) : new Date()),
          updatedAt: c.updatedAt ? new Date(c.updatedAt) : new Date(),
          statusHistory: c.statusHistory || [],
          accepted: c.status === 'Accepted' || c.status === 'In Progress' || c.status === 'Resolved',
        }));
        setComplaints(mapped);
      } catch (err) {
        toast({
          title: 'Error',
          description: 'Failed to fetch complaints.',
          variant: 'destructive',
        });
      }
    };
    fetchComplaints();
  }, []);

  const handleAcceptComplaint = async (complaintId: string) => {
    try {
      const token = localStorage.getItem('token');
      // Use the correct endpoint and payload for accepting a complaint
      await axios.patch(`/api/complaints/${complaintId}/status`, { status: 'Accepted' }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Refetch complaints
      const res = await axios.get('/api/complaints/department', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const mapped = res.data.map((c: any) => ({
        id: c._id || c.id,
        title: c.title || c.description?.slice(0, 30) || 'Complaint',
        description: c.description,
        images: c.imageUrl ? [c.imageUrl] : (c.images || []),
        category: c.category || c.severity || '',
        department: c.departmentName || (typeof c.department === 'object' ? c.department.departmentName : c.department) || '',
        status: c.status === 'Received' ? 'reported' : c.status === 'Accepted' || c.status === 'In Progress' ? 'in-progress' : c.status === 'Resolved' ? 'resolved' : (c.status || 'reported'),
        priority: c.priority || 0,
        upvotes: c.upvotes || 0,
        upvotedBy: c.upvotedBy || [],
        location: {
          pincode: c.location?.pincode || c.pincode,
          wardNumber: c.location?.ward || c.ward
        },
        citizenId: c.citizen?._id || c.citizen,
        citizenName: c.citizen?.name || '',
        assignedTo: c.assignedTo,
        createdAt: c.submittedAt ? new Date(c.submittedAt) : (c.createdAt ? new Date(c.createdAt) : new Date()),
        updatedAt: c.updatedAt ? new Date(c.updatedAt) : new Date(),
        statusHistory: c.statusHistory || [],
        accepted: c.status === 'Accepted' || c.status === 'In Progress' || c.status === 'Resolved',
      }));
      setComplaints(mapped);
      toast({
        title: t('acceptComplaint'),
        description: 'The complaint has been accepted and the citizen has been notified.',
      });
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to accept complaint.',
        variant: 'destructive',
      });
    }
  };

  const handleUpdateStatus = async (complaintId: string, newStatus: string, message: string = '') => {
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('status', newStatus);
    formData.append('message', message);
    const file = statusUpdate[complaintId]?.file;
    if ((newStatus === 'In Progress' || newStatus === 'Resolved') && file) {
      formData.append('photo', file);
    }
    try {
      await axios.patch(`/api/complaints/${complaintId}/status`, formData, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
      });
      // Refetch complaints to get latest status from backend
      const res = await axios.get('/api/complaints/department', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const mapped = res.data.map((c: any) => ({
        id: c._id || c.id,
        title: c.title || c.description?.slice(0, 30) || 'Complaint',
        description: c.description,
        images: c.imageUrl ? [c.imageUrl] : (c.images || []),
        category: c.category || c.severity || '',
        department: c.departmentName || (typeof c.department === 'object' ? c.department.departmentName : c.department) || '',
        status: c.status === 'Received' ? 'reported' : c.status === 'Accepted' || c.status === 'In Progress' ? 'in-progress' : c.status === 'Resolved' ? 'resolved' : (c.status || 'reported'),
        priority: c.priority || 0,
        upvotes: c.upvotes || 0,
        upvotedBy: c.upvotedBy || [],
        location: {
          pincode: c.location?.pincode || c.pincode,
          wardNumber: c.location?.ward || c.ward
        },
        citizenId: c.citizen?._id || c.citizen,
        citizenName: c.citizen?.name || '',
        assignedTo: c.assignedTo,
        createdAt: c.submittedAt ? new Date(c.submittedAt) : (c.createdAt ? new Date(c.createdAt) : new Date()),
        updatedAt: c.updatedAt ? new Date(c.updatedAt) : new Date(),
        statusHistory: c.statusHistory || [],
        accepted: c.status === 'Accepted' || c.status === 'In Progress' || c.status === 'Resolved',
      }));
      setComplaints(mapped);
      toast({
        title: 'Status Updated',
        description: `Complaint status updated to ${newStatus}`,
      });
      setStatusUpdate((prev) => ({ ...prev, [complaintId]: { status: '', file: null } }));
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to update status.',
        variant: 'destructive',
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'reported': return 'bg-warning text-warning-foreground';
      case 'in-progress': return 'bg-status-progress text-primary-foreground';
  case 'solved': return 'bg-success text-success-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'reported': return t('reported');
      case 'in-progress': return t('inProgress');
  case 'solved': return t('solved');
      default: return status;
    }
  };

  if (!user) return null;

  // Show all complaints for this department's ward/pincode
  const departmentComplaints = complaints.filter(
    complaint =>
      complaint.location?.pincode === user.pincode &&
      complaint.location?.wardNumber === user.wardNumber
  );
  const filteredComplaints = statusFilter === 'all'
    ? departmentComplaints
    : departmentComplaints.filter(c => c.status === statusFilter);

  return (
  <div className="min-h-screen" style={{ background: '#d8e5f9ff' }}>
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-6xl mx-auto">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card className="shadow-medium p-4 flex flex-col items-center">
                <BarChart2 className="h-8 w-8 text-primary mb-2" />
                <div className="text-lg font-bold">{departmentComplaints.length}</div>
                <div className="text-muted-foreground text-sm">Total Complaints</div>
              </Card>
              <Card className="shadow-medium p-4 flex flex-col items-center">
                <ListChecks className="h-8 w-8 text-warning mb-2" />
                <div className="text-lg font-bold">{departmentComplaints.filter(c => c.status === 'reported').length}</div>
                <div className="text-muted-foreground text-sm">Pending</div>
              </Card>
              <Card className="shadow-medium p-4 flex flex-col items-center">
                <Check className="h-8 w-8 text-success mb-2" />
                <div className="text-lg font-bold">{departmentComplaints.filter(c => c.status === 'solved').length}</div>
                <div className="text-muted-foreground text-sm">Solved</div>
              </Card>
            </div>

            {/* Filter Bar */}
            <div className="flex items-center gap-4 mb-6">
              <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                {user.departmentName} Department
                <span className="text-base font-normal text-muted-foreground">Dashboard</span>
              </h1>
              <div className="ml-auto flex gap-2">
                <Button
                  variant={statusFilter === 'all' ? 'default' : 'outline'}
                  onClick={() => setStatusFilter('all')}
                  size="sm"
                  className="flex items-center gap-1"
                >
                  <Filter className="h-4 w-4" /> All
                </Button>
                <Button
                  variant={statusFilter === 'reported' ? 'default' : 'outline'}
                  onClick={() => setStatusFilter('reported')}
                  size="sm"
                >
                  Pending
                </Button>
                <Button
                  variant={statusFilter === 'in-progress' ? 'default' : 'outline'}
                  onClick={() => setStatusFilter('in-progress')}
                  size="sm"
                >
                  In Progress
                </Button>
                <Button
                  variant={statusFilter === 'solved' ? 'default' : 'outline'}
                  onClick={() => setStatusFilter('solved')}
                  size="sm"
                >
                  Solved
                </Button>
              </div>
            </div>

            {/* Complaints List */}
            <div className="space-y-6">
              {filteredComplaints.map((complaint) => (
                <Card key={complaint.id} className="shadow-soft hover:shadow-medium transition-all duration-300 border-l-4 border-primary">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-2">{complaint.title}</CardTitle>
                        <CardDescription className="flex items-center gap-4 text-sm">
                          <span className="flex items-center gap-1">
                            <UserIcon className="h-4 w-4" />
                            {complaint.citizenName}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            Ward {complaint.location.wardNumber}, {complaint.location.pincode}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {complaint.createdAt.toLocaleDateString()}
                          </span>
                        </CardDescription>
                      </div>
                      <Badge className={getStatusColor(complaint.status)}>
                        {getStatusText(complaint.status)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-4 gap-6">
                      <div className="md:col-span-1">
                        {complaint.images[0] && (
                          <img 
                            src={complaint.images[0]} 
                            alt="Complaint evidence"
                            className="w-full h-32 object-cover rounded-lg border"
                          />
                        )}
                      </div>
                      <div className="md:col-span-2 space-y-4">
                        <p className="text-foreground">{complaint.description}</p>
                        <div className="flex items-center gap-4">
                          <Badge variant="outline">
                            {complaint.category}
                          </Badge>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <ArrowUp className="h-4 w-4 text-primary" />
                            <span className="font-medium">{complaint.upvotes} upvotes</span>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {t('priority')}: {complaint.priority}
                          </div>
                        </div>
                      </div>
                      <div className="md:col-span-1 flex flex-col justify-center gap-3">
                        {!complaint.accepted ? (
                          <Button
                            onClick={() => handleAcceptComplaint(complaint.id)}
                            className="w-full"
                          >
                            <Check className="h-4 w-4 mr-2" />
                            {t('acceptComplaint')}
                          </Button>
                        ) : (
                          <div className="space-y-2">
                            <Badge variant="secondary" className="w-full justify-center">
                              <Check className="h-4 w-4 mr-2" />
                              {t('accepted')}
                            </Badge>
                            {/* Status update dropdown and file upload */}
                            <Select
                              onValueChange={(value) => setStatusUpdate((prev) => ({ ...prev, [complaint.id]: { status: value, file: prev[complaint.id]?.file || null } }))}
                              value={statusUpdate[complaint.id]?.status || ''}
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Update Status" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="In Progress">In Progress</SelectItem>
                                <SelectItem value="Delayed">Delayed</SelectItem>
                                <SelectItem value="Resolved">Solved</SelectItem>
                              </SelectContent>
                            </Select>
                            {statusUpdate[complaint.id]?.status && (
                              <Input
                                type="file"
                                accept="image/*"
                                className="mt-2"
                                onChange={(e) => {
                                  const file = e.target.files?.[0] || null;
                                  setStatusUpdate((prev) => ({ ...prev, [complaint.id]: { ...prev[complaint.id], file } }));
                                }}
                              />
                            )}
                            {statusUpdate[complaint.id]?.status && (
                              <Button
                                className="w-full mt-2"
                                onClick={() => handleUpdateStatus(complaint.id, statusUpdate[complaint.id].status)}
                                disabled={
                                  statusUpdate[complaint.id]?.status && !statusUpdate[complaint.id].file
                                }
                              >
                                Update Status
                              </Button>
                            )}
                          </div>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/complaint/${complaint.id}`)}
                          className="w-full"
                        >
                          View Details
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            window.open(`https://maps.google.com/?q=${complaint.location.pincode}`, '_blank');
                          }}
                          className="w-full"
                        >
                          <MapPin className="h-4 w-4 mr-2" />
                          {t('viewLocation')}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}