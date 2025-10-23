
import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { connectSocket, getSocket } from '@/lib/socket';
import axios from 'axios';
import { ArrowLeft, ArrowUp, Eye, MapPin, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { toast } from '@/components/ui/use-toast';



export const ViewComplaints = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState<any[]>([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filter, setFilter] = useState({
    pincode: '',
    wardNumber: '',
    status: '',
  });
  
  // Compute filtered complaints (must be after complaints state is defined)
  const filteredComplaints = complaints.filter((c) => {
    const pinMatch = !filter.pincode || (c.location?.pincode + '' === filter.pincode);
    const wardMatch = !filter.wardNumber || (c.location?.wardNumber + '' === filter.wardNumber);
    const statusMatch = !filter.status || c.status === filter.status;
    return pinMatch && wardMatch && statusMatch;
  });

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    const token = localStorage.getItem('token');
    const fetchComplaints = async () => {
      try {
        const res = await axios.get('/api/complaints/public', {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('[ViewComplaints] fetched /api/complaints/public', res.data);
        // Map backend fields to frontend expectations and deduplicate by id
        const mapped = res.data.map((c: any) => ({
          id: c._id || c.id,
          title: c.title || c.description?.slice(0, 30) || 'Complaint',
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
        }));
  // Remove duplicates by id (if any)
  const unique = Array.from(new Map(mapped.map(c => [c.id, c])).values());
  setComplaints(unique);

  // Remove deleted complaints from state (in case of real-time deletion)
  // This ensures if a complaint is deleted elsewhere, it disappears here too
  setComplaints((prev) => prev.filter((c) => unique.find((u: any) => u.id === c.id)));
      } catch (err) {
        // Optionally show error toast
      }
    };
    fetchComplaints();

    // Real-time notifications for complaint status and upvotes
    if (user && user.id && user.pincode && user.wardNumber) {
      const socket = connectSocket(token || '');
      socket.emit('join', `${user.id}`); // For personal notifications
      socket.emit('join', `${user.pincode}-${user.wardNumber}`); // For area-wide updates
      socket.on('notification', (data: any) => {
        if (data.type === 'complaint-status') {
          toast({ title: 'Status Update', description: data.message });
          // Update status and statusHistory for the relevant complaint
          setComplaints((prev) => prev.map((c) =>
            c.id === data.complaintId && data.statusHistory
              ? { ...c, status: data.status, statusHistory: data.statusHistory }
              : c
          ));
        } else if (data.type === 'complaint-upvote' || data.type === 'complaint-upvote-personal') {
          // Update upvotes for the relevant complaint
          setComplaints((prev) => prev.map((c) =>
            c.id === data.complaintId
              ? { ...c, upvotes: data.upvotes, upvotedBy: data.upvotedBy }
              : c
          ));
        } else if (data.type === 'new-complaint' && data.complaint) {
          // Add new complaint to area list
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
    }
    // Cleanup
    return () => {
      const socket = getSocket();
      if (socket) socket.off('notification');
    };
  }, [user, navigate]);


  const handleUpvote = async (complaintId: string) => {
    const token = localStorage.getItem('token');
    try {
      console.log('[ViewComplaints] Attempting upvote for complaint:', complaintId);
      const res = await axios.post(`/api/complaints/${complaintId}/upvote`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('[ViewComplaints] Upvote response:', res.data);
      // Update the upvotes in UI
      setComplaints((prev) => prev.map((c) =>
        c.id === complaintId
          ? { ...c, upvotes: res.data.upvotes, upvotedBy: res.data.upvotedBy }
          : c
      ));
      toast({ title: 'Upvoted!', description: 'You have upvoted this complaint.' });
    } catch (err: any) {
      console.error('[ViewComplaints] Upvote error:', err);
      if (err.response && err.response.data && err.response.data.message) {
        toast({ title: 'Upvote Failed', description: err.response.data.message });
      } else {
        toast({ title: 'Upvote Failed', description: 'An error occurred while upvoting.' });
      }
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

  return (
  <div className="min-h-screen" style={{ background: '#d8e5f9ff' }}>
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-4xl mx-auto">

            <div className="flex items-center gap-4 mb-6">
              <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <h1 className="text-2xl font-bold">{t('viewComplaints')}</h1>
              <Button variant="outline" className="ml-auto" onClick={() => setFilterOpen(true)}>
                Filter
              </Button>
            </div>

            <Dialog open={filterOpen} onOpenChange={setFilterOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Filter Complaints</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <Input
                    placeholder="Pincode"
                    value={filter.pincode}
                    onChange={e => setFilter(f => ({ ...f, pincode: e.target.value }))}
                  />
                  <Input
                    placeholder="Ward Number"
                    value={filter.wardNumber}
                    onChange={e => setFilter(f => ({ ...f, wardNumber: e.target.value }))}
                  />
                  <Select value={filter.status || 'all'} onValueChange={val => setFilter(f => ({ ...f, status: val === 'all' ? '' : val }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="reported">Pending</SelectItem>
                      <SelectItem value="in-progress">In Process</SelectItem>
                      <SelectItem value="solved">Solved</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <DialogFooter>
                  <Button onClick={() => setFilterOpen(false)}>Apply Filter</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <div className="mb-6">
              <h2 className="text-lg font-semibold mb-2">Community Issues in Your Area</h2>
              <p className="text-muted-foreground">
                Ward {user.wardNumber}, Pincode {user.pincode}
              </p>
            </div>

            <div className="space-y-6">
              {filteredComplaints.map((complaint) => (
                <Card key={complaint.id} className="shadow-soft hover:shadow-medium transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-2">{complaint.title}</CardTitle>
                        <div className="text-sm text-muted-foreground mb-1">
                          Department: {complaint.department}
                        </div>
                        <CardDescription className="flex items-center gap-4 text-sm">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {complaint.citizenName}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {complaint.createdAt && (new Date(complaint.createdAt)).toLocaleDateString()}
                          </span>
                        </CardDescription>
                      </div>
                      <Badge className={getStatusColor(complaint.status)}>
                        {getStatusText(complaint.status)}
                      </Badge>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-6">
                      <div className="md:col-span-1">
                        {complaint.images[0] && (
                          <img 
                            src={complaint.images[0]} 
                            alt="Complaint evidence"
                            className="w-full h-48 object-cover rounded-lg"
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
                            <ArrowUp className="h-4 w-4" />
                            {complaint.upvotes} upvotes
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3">

                          <Button
                            variant="upvote"
                            size="sm"
                            onClick={() => handleUpvote(complaint.id)}
                            disabled={complaint.upvotedBy && complaint.upvotedBy.includes(user.id)}
                          >
                            <ArrowUp className="h-4 w-4" />
                            {complaint.upvotedBy && complaint.upvotedBy.includes(user.id) ? t('upvoted') : t('upvote')}
                          </Button>
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/complaint/${complaint.id}`)}
                          >
                            <Eye className="h-4 w-4" />
                            View Details
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {complaints.length === 0 && (
              <Card className="text-center py-12">
                <CardContent>
                  <h3 className="text-lg font-semibold mb-2">No Complaints Found</h3>
                  <p className="text-muted-foreground">
                    No issues have been reported in your area yet.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};