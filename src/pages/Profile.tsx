import { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { 
  User, 
  Mail, 
  MapPin, 
  Phone, 
  Calendar, 
  Award, 
  FileText, 
  Settings, 
  Edit3,
  Shield,
  Building
} from 'lucide-react';

export const Profile = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);

  if (!user) return null;


  // Professional government profile data
  const isDepartment = user.type === 'employee';
  const profileData = isDepartment
    ? {
        departmentId: user.id,
        departmentName: user.departmentName || 'Department',
        registrationDate: '2024-01-15',
        pincode: user.pincode || '834001',
        wardNumber: user.wardNumber || '12',
        email: user.email,
        phone: '+91 9876543210',
        address: 'Govt. Office, City Center',
        verificationStatus: 'Govt Verified',
        complaintsHandled: 42,
  complaintsSolved: 38,
        lastLogin: '2024-01-20',
      }
    : {
        citizenId: 'JH2024001234',
        registrationDate: '2024-01-15',
        wardNumber: user.wardNumber || '12',
        pincode: user.pincode || '834001',
        phone: '+91 9876543210',
        address: '123 Main Street, City Center',
        verificationStatus: 'Verified',
        complaintsSubmitted: 5,
  complaintsSolved: 3,
        badgesEarned: 2,
        lastLogin: '2024-01-20',
      };

  return (
  <div className="min-h-screen" style={{ background: '#d8e5f9ff' }}>
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Header Section */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-foreground">
                  {isDepartment ? 'Department Profile' : 'Citizen Profile'}
                </h1>
                <p className="text-muted-foreground">
                  {isDepartment
                    ? 'Manage your department account and view government activity'
                    : 'Manage your account information and view activity'}
                </p>
              </div>
              {!isDepartment && (
                <Button
                  variant="outline"
                  onClick={() => setIsEditing(!isEditing)}
                  className="flex items-center gap-2"
                >
                  <Edit3 className="h-4 w-4" />
                  {isEditing ? 'Save Changes' : 'Edit Profile'}
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Profile Card */}
              <div className="lg:col-span-1">
                <Card className="shadow-medium">
                  <CardHeader className="text-center pb-4">
                    <div className="flex justify-center mb-4">
                      <Avatar className="h-24 w-24">
                        <AvatarImage src="/placeholder.svg" />
                        <AvatarFallback className="text-xl bg-gradient-primary text-primary-foreground">
                          {user.name?.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                    <CardTitle className="text-xl">{isDepartment ? profileData.departmentName : user.name}</CardTitle>
                    <CardDescription className="flex items-center justify-center gap-2">
                      <span>
                        <Badge variant="secondary" className="flex items-center gap-1">
                          <Shield className="h-3 w-3" />
                          {profileData.verificationStatus}
                        </Badge>
                      </span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {isDepartment ? (
                      <>
                        <div className="flex items-center gap-3 text-sm">
                          <Building className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">Department ID:</span>
                          <span className="text-muted-foreground">{profileData.departmentId}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                          <Building className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">Department Name:</span>
                          <span className="text-muted-foreground">{profileData.departmentName}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">Registered:</span>
                          <span className="text-muted-foreground">{profileData.registrationDate}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">Ward:</span>
                          <span className="text-muted-foreground">{profileData.wardNumber}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">Pincode:</span>
                          <span className="text-muted-foreground">{profileData.pincode}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">Email:</span>
                          <span className="text-muted-foreground">{profileData.email}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">Phone:</span>
                          <span className="text-muted-foreground">{profileData.phone}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                          <Building className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">Address:</span>
                          <span className="text-muted-foreground">{profileData.address}</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center gap-3 text-sm">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">Citizen ID:</span>
                          <span className="text-muted-foreground">{profileData.citizenId}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">Registered:</span>
                          <span className="text-muted-foreground">{profileData.registrationDate}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                          <Building className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">Type:</span>
                          <span className="text-muted-foreground capitalize">{user.type}</span>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>

                {/* Statistics Card */}
                <Card className="shadow-medium mt-6">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Award className="h-5 w-5" />
                      {isDepartment ? 'Department Stats' : 'Activity Summary'}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {isDepartment ? (
                      <>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Complaints Handled</span>
                          <Badge variant="outline" className="bg-primary/10">
                            {profileData.complaintsHandled}
                          </Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Complaints Solved</span>
                          <Badge variant="outline" className="bg-green-100 text-green-700">
                            {profileData.complaintsSolved}
                          </Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Last Login</span>
                          <Badge variant="outline" className="bg-muted">
                            {profileData.lastLogin}
                          </Badge>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Complaints Submitted</span>
                          <Badge variant="outline" className="bg-primary/10">
                            {profileData.complaintsSubmitted}
                          </Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Complaints Solved</span>
                          <Badge variant="outline" className="bg-green-100 text-green-700">
                            {profileData.complaintsSolved}
                          </Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Badges Earned</span>
                          <Badge variant="outline" className="bg-yellow-100 text-yellow-700">
                            {profileData.badgesEarned}
                          </Badge>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Main Content */}
              <div className="lg:col-span-2 space-y-6">
                {/* Personal/Department Information */}
                <Card className="shadow-medium">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="h-5 w-5" />
                      {isDepartment ? 'Department Information' : 'Personal Information'}
                    </CardTitle>
                    <CardDescription>
                      {isDepartment
                        ? 'Official department details as registered with the government portal'
                        : 'Your basic information as registered with the civic portal'}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {isDepartment ? (
                      <>
                        <div className="space-y-2">
                          <Label htmlFor="departmentName">Department Name</Label>
                          <Input
                            id="departmentName"
                            value={profileData.departmentName}
                            disabled
                            className="bg-muted"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="email">Email Address</Label>
                          <Input
                            id="email"
                            type="email"
                            value={profileData.email}
                            disabled
                            className="bg-muted"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="ward">Ward Number</Label>
                          <Input
                            id="ward"
                            value={profileData.wardNumber}
                            disabled
                            className="bg-muted"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="pincode">Pincode</Label>
                          <Input
                            id="pincode"
                            value={profileData.pincode}
                            disabled
                            className="bg-muted"
                          />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <Label htmlFor="address">Address</Label>
                          <Input
                            id="address"
                            value={profileData.address}
                            disabled
                            className="bg-muted"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="phone">Phone Number</Label>
                          <Input
                            id="phone"
                            value={profileData.phone}
                            disabled
                            className="bg-muted"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="space-y-2">
                          <Label htmlFor="name">Full Name</Label>
                          <Input
                            id="name"
                            value={user.name || ''}
                            disabled={!isEditing}
                            className={!isEditing ? 'bg-muted' : ''}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="email">Email Address</Label>
                          <Input
                            id="email"
                            type="email"
                            value={user.email || ''}
                            disabled={!isEditing}
                            className={!isEditing ? 'bg-muted' : ''}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="phone">Phone Number</Label>
                          <Input
                            id="phone"
                            value={profileData.phone}
                            disabled={!isEditing}
                            className={!isEditing ? 'bg-muted' : ''}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="ward">Ward Number</Label>
                          <Input
                            id="ward"
                            value={profileData.wardNumber}
                            disabled={!isEditing}
                            className={!isEditing ? 'bg-muted' : ''}
                          />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <Label htmlFor="address">Address</Label>
                          <Input
                            id="address"
                            value={profileData.address}
                            disabled={!isEditing}
                            className={!isEditing ? 'bg-muted' : ''}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="pincode">Pincode</Label>
                          <Input
                            id="pincode"
                            value={profileData.pincode}
                            disabled={!isEditing}
                            className={!isEditing ? 'bg-muted' : ''}
                          />
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>

                {/* Government Services */}
                <Card className="shadow-medium">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Building className="h-5 w-5" />
                      Government Services
                    </CardTitle>
                    <CardDescription>
                      Access to various government services and departments
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-primary/10 rounded-full">
                            <FileText className="h-4 w-4 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium text-sm">Complaints</p>
                            <p className="text-xs text-muted-foreground">Raise & Track</p>
                          </div>
                        </div>
                      </div>
                      <div className="p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-green-100 rounded-full">
                            <Award className="h-4 w-4 text-green-600" />
                          </div>
                          <div>
                            <p className="font-medium text-sm">Certificates</p>
                            <p className="text-xs text-muted-foreground">View & Download</p>
                          </div>
                        </div>
                      </div>
                      <div className="p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-100 rounded-full">
                            <Settings className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-sm">Services</p>
                            <p className="text-xs text-muted-foreground">Apply Online</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Recent Activity */}
                <Card className="shadow-medium">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      Recent Activity
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-start gap-4 p-3 bg-muted/30 rounded-lg">
                        <div className="p-2 bg-primary/10 rounded-full">
                          <FileText className="h-4 w-4 text-primary" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-sm">Complaint Submitted</p>
                          <p className="text-xs text-muted-foreground">Street light not working - Ward 12</p>
                          <p className="text-xs text-muted-foreground mt-1">2 hours ago</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-4 p-3 bg-muted/30 rounded-lg">
                        <div className="p-2 bg-green-100 rounded-full">
                          <Award className="h-4 w-4 text-green-600" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-sm">Badge Earned</p>
                          <p className="text-xs text-muted-foreground">Active Citizen - For reporting 5 issues</p>
                          <p className="text-xs text-muted-foreground mt-1">Yesterday</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};