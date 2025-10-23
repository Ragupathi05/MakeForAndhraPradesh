import { useState } from 'react';
import { useRef } from 'react';
import axios from 'axios';
import { Camera, Mic, Send, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { toast } from '@/hooks/use-toast';

const departments = [
  { id: 'roads', name: 'Roads & Infrastructure', nameHi: 'सड़क और बुनियादी ढांचा' },
  { id: 'water', name: 'Water Supply', nameHi: 'जल आपूर्ति' },
  { id: 'electricity', name: 'Electricity', nameHi: 'बिजली' },
  { id: 'sanitation', name: 'Sanitation', nameHi: 'स्वच्छता' },
  { id: 'street-lights', name: 'Street Lights', nameHi: 'स्ट्रीट लाइट' },
];

export const RaiseComplaint = () => {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<'capture' | 'details'>('capture');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [complaint, setComplaint] = useState({
    title: '',
    description: '',
    department: '',
  });
  const [isRecording, setIsRecording] = useState(false);

  if (!user) {
    navigate('/');
    return null;
  }

  const simulateCamera = () => {
    // Simulate camera capture
    setCapturedImage('/api/placeholder/400/300');
    setStep('details');
    toast({
      title: "Image Captured",
      description: "Proceeding to complaint details",
    });
  };

  const simulateVoiceRecording = () => {
    setIsRecording(!isRecording);
    if (!isRecording) {
      // Simulate recording
      setTimeout(() => {
        setIsRecording(false);
        setComplaint(prev => ({
          ...prev,
          description: prev.description + " [Voice recording transcribed]"
        }));
        toast({
          title: "Voice Recording Complete",
          description: "Your voice message has been transcribed",
        });
      }, 3000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Debug: Log user object before submitting
      console.log('[RaiseComplaint] Submitting complaint with user:', user);
      // Prepare form data for submission
      const formData = new FormData();
  formData.append('title', String(complaint.title || '').trim());
  formData.append('description', String(complaint.description || '').trim());
  formData.append('pincode', String(user.pincode || '').trim());
  formData.append('ward', String(user.wardNumber || '').trim());
  formData.append('severity', '');
  formData.append('department', String(complaint.department || '').trim());
      if (imageFile) formData.append('image', imageFile);
      const token = localStorage.getItem('token');
      await axios.post('/api/complaints', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      toast({
        title: "Complaint Submitted Successfully!",
        description: "Your complaint has been forwarded to the relevant department",
      });
      navigate('/my-complaints');
    } catch (err: any) {
      // Show full error details for debugging
      let errorMsg = 'Failed to submit complaint';
      if (err?.response?.data) {
        errorMsg = JSON.stringify(err.response.data);
      } else if (err?.message) {
        errorMsg = err.message;
      }
      toast({
        title: "Error",
        description: errorMsg,
        variant: 'destructive',
      });
      // Also log error to console for developer
      console.error('[RaiseComplaint] Submission error:', err);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setCapturedImage(URL.createObjectURL(file));
      setStep('details');
      toast({
        title: "Image Captured",
        description: "Proceeding to complaint details",
      });
    }
  };

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };


  if (step === 'capture') {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#d8e5f9ff' }}>
        <Header />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 p-6">
            <div className="max-w-2xl mx-auto">
              <div className="flex items-center gap-4 mb-6">
                <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <h1 className="text-2xl font-bold">{t('raiseComplaint')}</h1>
              </div>

              <Card className="shadow-medium">
                <CardHeader className="text-center">
                  <CardTitle>Capture Evidence</CardTitle>
                  <CardDescription>
                    Take a photo of the issue to support your complaint
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-center space-y-6">
                  <div className="w-full h-64 bg-muted rounded-lg flex items-center justify-center">
                    <Camera className="h-16 w-16 text-muted-foreground" />
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    ref={fileInputRef}
                    style={{ display: 'none' }}
                    onChange={handleFileChange}
                  />
                  <Button variant="citizen" size="lg" className="w-full" onClick={openFilePicker}>
                    <Camera className="h-5 w-5" /> {t('captureImage')}
                  </Button>
                  <p className="text-sm text-muted-foreground">
                    Clear photos help departments understand and resolve issues faster
                  </p>
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
  <div className="min-h-screen" style={{ backgroundColor: '#d8e5f9ff' }}>
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-4 mb-6">
              <Button variant="ghost" size="icon" onClick={() => setStep('capture')}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <h1 className="text-2xl font-bold">Complaint Details</h1>
            </div>

            <Card className="shadow-medium">
              <CardHeader>
                <CardTitle>Describe the Issue</CardTitle>
                <CardDescription>
                  Provide details about the issue you want to report
                </CardDescription>
              </CardHeader>
              <CardContent>
                {capturedImage && (
                  <div className="mb-6">
                    <img 
                      src={capturedImage} 
                      alt="Captured evidence" 
                      className="w-full h-48 object-cover rounded-lg"
                    />
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="title">Complaint Title</Label>
                    <Input
                      id="title"
                      value={complaint.title}
                      onChange={(e) => setComplaint(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="Brief description of the issue"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="department">{t('selectDepartment')}</Label>
                    <Select 
                      value={complaint.department} 
                      onValueChange={(value) => setComplaint(prev => ({ ...prev, department: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Choose relevant department" />
                      </SelectTrigger>
                      <SelectContent>
                        {departments.map((dept) => (
                          <SelectItem key={dept.id} value={dept.id}>
                            {language === 'en' ? dept.name : dept.nameHi}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="description">Description</Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={simulateVoiceRecording}
                        className={isRecording ? "bg-destructive text-destructive-foreground" : ""}
                      >
                        <Mic className="h-4 w-4" />
                        {isRecording ? "Recording..." : "Voice Input"}
                      </Button>
                    </div>
                    <Textarea
                      id="description"
                      value={complaint.description}
                      onChange={(e) => setComplaint(prev => ({ ...prev, description: e.target.value }))}
                      placeholder={t('typeComplaint')}
                      rows={4}
                      required
                    />
                  </div>

                  <Button 
                    type="submit" 
                    variant="citizen" 
                    size="lg" 
                    className="w-full"
                    disabled={!complaint.title || !complaint.description || !complaint.department}
                  >
                    <Send className="h-5 w-5" />
                    {t('submit')} Complaint
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
};