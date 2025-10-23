import { Home, FileText, User, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation, useNavigate } from 'react-router-dom';

export const Sidebar = () => {
  const { t } = useLanguage();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return null;

  // Show different menu for citizen and department
  let menuItems;
  if (user.type === 'citizen') {
    menuItems = [
      { icon: Home, label: t('home'), path: '/dashboard' },
      { icon: FileText, label: t('myComplaints'), path: '/my-complaints' },
      { icon: User, label: t('profile'), path: '/profile' },
    ];
  } else if (user.type === 'employee') {
    menuItems = [
      { icon: Home, label: t('dashboard'), path: '/department-dashboard' },
      { icon: User, label: t('profile'), path: '/profile' },
      // Add settings if needed
    ];
  } else {
    menuItems = [];
  }

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <aside className="w-64 border-r shadow-soft h-screen sticky top-0" style={{ background: '#f0f6ff' }}>
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-gradient-primary rounded-full flex items-center justify-center">
            <User className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h3 className="font-semibold text-card-foreground">{user.name}</h3>
            <p className="text-sm text-muted-foreground capitalize">{user.type}</p>
          </div>
        </div>

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Button
                key={item.path}
                variant={isActive ? 'default' : 'ghost'}
                className="w-full justify-start"
                onClick={() => navigate(item.path)}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Button>
            );
          })}
        </nav>

        <div className="absolute bottom-6 left-6 right-6">
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>
    </aside>
  );
};