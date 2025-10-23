import { Plus, Eye, TrendingUp, Users, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';


export const Dashboard = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/');
    } else if (user.type === 'employee') {
      navigate('/department-dashboard');
    }
    // No return needed, just navigation
  }, [user, navigate]);

  if (!user || user.type === 'employee') {
    return null;
  }

  const citizenActions = [
    {
      icon: Plus,
      title: t('raiseComplaint'),
      description: 'Report a new issue',
      action: () => navigate('/raise-complaint'),
      variant: 'citizen' as const,
    },
    {
      icon: Eye,
      title: t('viewComplaints'),
      description: 'View community complaints',
      action: () => navigate('/complaints'),
      variant: 'outline' as const,
    },
  ];

  const stats = [
    {
      icon: TrendingUp,
      title: 'Total Complaints',
      value: '156',
      description: 'In your area',
      color: 'text-primary',
    },
    {
      icon: Users,
      title: 'Active Citizens',
      value: '89',
      description: 'This month',
      color: 'text-success',
    },
    {
      icon: CheckCircle,
      title: 'Resolved',
      value: '142',
      description: 'This quarter',
      color: 'text-success',
    },
  ];

  return (
    <div className="min-h-screen" style={{ background: '#d8e5f9ff' }}>
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-6xl mx-auto">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-foreground mb-2">
                Welcome back, {user.name}!
              </h1>
              <p className="text-muted-foreground">
                {user.type === 'citizen' 
                  ? 'Help improve your community by reporting issues'
                  : 'Manage and resolve community issues in your department'
                }
              </p>
            </div>

            {user.type === 'citizen' && (
              <div className="grid md:grid-cols-2 gap-6 mb-8">
                {citizenActions.map((action, index) => (
                  <Card 
                    key={index}
                    className="hover:scale-105 transition-all duration-300 shadow-soft hover:shadow-medium cursor-pointer bg-gradient-card"
                    onClick={action.action}
                  >
                    <CardHeader className="text-center">
                      <div className="mx-auto mb-4 w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center">
                        <action.icon className="h-8 w-8 text-primary-foreground" />
                      </div>
                      <CardTitle className="text-xl">{action.title}</CardTitle>
                      <CardDescription>{action.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button variant={action.variant} size="lg" className="w-full">
                        {action.title}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            <div className="grid md:grid-cols-3 gap-6 mb-8">
              {stats.map((stat, index) => (
                <Card key={index} className="shadow-soft hover:shadow-medium transition-all duration-300">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                    <stat.icon className={`h-4 w-4 ${stat.color}`} />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stat.value}</div>
                    <p className="text-xs text-muted-foreground">{stat.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="shadow-soft">
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest updates in your area</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[1, 2, 3].map((item) => (
                    <div key={item} className="flex items-center gap-4 p-4 border rounded-lg">
                      <div className="w-12 h-12 bg-gradient-primary rounded-full flex items-center justify-center">
                        <CheckCircle className="h-6 w-6 text-primary-foreground" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold">Road pothole fixed on Main Street</h4>
                        <p className="text-sm text-muted-foreground">Resolved by Roads Department • 2 hours ago</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
};