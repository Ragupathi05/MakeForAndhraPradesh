import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { ArrowLeft, ArrowUp } from 'lucide-react';

export const ComplaintDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchComplaint = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`/api/complaints/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setComplaint(res.data);
      } catch (err) {
        // Optionally show error toast
      } finally {
        setLoading(false);
      }
    };
    fetchComplaint();
  }, [id]);

  if (loading) return <div>Loading...</div>;
  if (!complaint) return <div>Complaint not found.</div>;

  return (
  <div className="min-h-screen" style={{ background: '#d8e5f9ff' }}>
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-3xl mx-auto">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="mb-4">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>{complaint.title}</CardTitle>
                <CardDescription>{complaint.description}</CardDescription>
                <div className="flex items-center gap-4 mt-2">
                  <Badge variant="outline">{complaint.category || complaint.severity}</Badge>
                  <span className="text-sm text-muted-foreground">Upvotes: {complaint.upvotes}</span>
                </div>
              </CardHeader>
              <CardContent>
                {complaint.images && complaint.images.length > 0 && (
                  <div className="flex gap-2 mb-4">
                    {complaint.images.map((img: string, idx: number) => (
                      <img key={idx} src={img} alt="Complaint" className="w-32 h-32 object-cover rounded-lg border" />
                    ))}
                  </div>
                )}
                <div className="mt-4">
                  <h4 className="font-semibold mb-2">Status Timeline</h4>
                  <div className="space-y-4">
                    {complaint.statusHistory && complaint.statusHistory.length > 0 ? (
                      complaint.statusHistory.map((status: any, idx: number) => (
                        <div key={idx} className="flex items-start space-x-4">
                          <div className="flex flex-col items-center">
                            <div className="w-8 h-8 rounded-full bg-card border-2 border-primary flex items-center justify-center">
                              {/* You can add a status icon here if desired */}
                            </div>
                            {idx < complaint.statusHistory.length - 1 && (
                              <div className="w-0.5 h-12 bg-border mt-2"></div>
                            )}
                          </div>
                          <div className="flex-1 pb-4">
                            <div className="flex items-center justify-between mb-1">
                              <h5 className="font-medium text-foreground">{status.status}</h5>
                              <span className="text-xs text-muted-foreground">
                                {new Date(status.updatedAt).toLocaleDateString()} {new Date(status.updatedAt).toLocaleTimeString()}
                              </span>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">{status.message}</p>
                            <p className="text-xs text-muted-foreground">Updated by: {status.updatedBy}</p>
                            {status.images && status.images.length > 0 && (
                              <div className="flex space-x-2 mt-3">
                                {status.images.map((image: string, imgIdx: number) => (
                                  <img
                                    key={imgIdx}
                                    src={image}
                                    alt={`${status.status} image`}
                                    className="w-20 h-20 rounded-lg object-cover border"
                                  />
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-muted-foreground">No status updates yet.</div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ComplaintDetails;
