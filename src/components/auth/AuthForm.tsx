import { useState } from 'react';
import axios from 'axios';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';

interface AuthFormProps {
  userType: 'citizen' | 'employee';
  onBack: () => void;
}

export const AuthForm = ({ userType, onBack }: AuthFormProps) => {
  const { t } = useLanguage();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    pincode: '',
    wardNumber: '',
    departmentName: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isLogin) {
        // Login
        const res = await axios.post('/api/auth/login', {
          email: formData.email,
          password: formData.password
        });
        const { token, user } = res.data;
        localStorage.setItem('token', token);
        // Map backend user.role to frontend user.type and user.ward to wardNumber
        const mappedUser = {
          ...user,
          type: user.role === 'citizen' ? 'citizen' : user.role === 'department' ? 'employee' : undefined,
          wardNumber: user.ward
        };
        login(mappedUser);
        toast({
          title: "Welcome!",
          description: `Successfully logged in as ${userType}`,
        });
        navigate('/dashboard');
      } else {
        // Register
        const payload = {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: userType === 'employee' ? 'department' : 'citizen',
          pincode: formData.pincode,
          ward: formData.wardNumber,
          departmentName: userType === 'employee' ? formData.departmentName : undefined
        };
        await axios.post('/api/auth/register', payload);
        toast({
          title: "Registration successful!",
          description: "You can now log in.",
        });
        setIsLogin(true);
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: err?.response?.data?.message || 'Something went wrong',
        variant: 'destructive',
      });
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-card/95 backdrop-blur-sm shadow-strong">
        <CardHeader>
          <div className="flex items-center gap-3 mb-4">
            <Button variant="ghost" size="icon" onClick={onBack}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <CardTitle className="text-xl">
                {isLogin ? t('login') : t('signUp')}
              </CardTitle>
              <CardDescription>
                {userType === 'citizen' ? t('citizenLogin') : t('employeeLogin')}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="name">{t('name')}</Label>
                <Input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  required={!isLogin}
                />
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="email">{t('email')}</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">{t('password')}</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            
            {!isLogin && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="pincode">{t('pincode')}</Label>
                    <Input
                      id="pincode"
                      type="text"
                      value={formData.pincode}
                      onChange={(e) => handleInputChange('pincode', e.target.value)}
                      required={!isLogin}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wardNumber">{t('wardNumber')}</Label>
                    <Input
                      id="wardNumber"
                      type="text"
                      value={formData.wardNumber}
                      onChange={(e) => handleInputChange('wardNumber', e.target.value)}
                      required={!isLogin}
                    />
                  </div>
                </div>
                
                {userType === 'employee' && (
                  <div className="space-y-2">
                    <Label htmlFor="departmentName">{t('departmentName')}</Label>
                    <Input
                      id="departmentName"
                      type="text"
                      value={formData.departmentName}
                      onChange={(e) => handleInputChange('departmentName', e.target.value)}
                      required={!isLogin}
                    />
                  </div>
                )}
              </>
            )}
            
            <Button 
              type="submit" 
              variant={userType === 'citizen' ? 'citizen' : 'department'}
              size="lg" 
              className="w-full"
            >
              {isLogin ? t('login') : t('signUp')}
            </Button>
            
            <div className="text-center">
              <Button
                type="button"
                variant="link"
                onClick={() => setIsLogin(!isLogin)}
              >
                {isLogin 
                  ? `Don't have an account? ${t('signUp')}` 
                  : `Already have an account? ${t('login')}`
                }
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};