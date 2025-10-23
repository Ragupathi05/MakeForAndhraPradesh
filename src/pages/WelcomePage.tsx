import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { AuthForm } from '@/components/auth/AuthForm';

export const WelcomePage = () => {
  const { t } = useLanguage();
  const [authMode, setAuthMode] = useState<'citizen' | 'employee' | null>(null);

  if (authMode) {
    return <AuthForm userType={authMode} onBack={() => setAuthMode(null)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-primary-foreground mb-4">
            CivicLink
          </h1>
          <p className="text-xl text-primary-foreground/90 mb-8">
            Track and resolve community issues efficiently
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          <Card className="bg-card/95 backdrop-blur-sm hover:scale-105 transition-all duration-300 shadow-medium hover:shadow-strong h-full">
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-2xl text-card-foreground mb-2">
                {t('citizenLogin')}
              </CardTitle>
              <CardDescription className="text-muted-foreground min-h-[48px] flex items-center justify-center">
                Report issues and track complaints
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Button 
                variant="citizen" 
                size="lg" 
                className="w-full h-12"
                onClick={() => setAuthMode('citizen')}
              >
                {t('citizenLogin')}
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-card/95 backdrop-blur-sm hover:scale-105 transition-all duration-300 shadow-medium hover:shadow-strong h-full">
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-2xl text-card-foreground mb-2">
                {t('employeeLogin')}
              </CardTitle>
              <CardDescription className="text-muted-foreground min-h-[48px] flex items-center justify-center">
                Manage and resolve community issues
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Button 
                variant="citizen" 
                size="lg" 
                className="w-full h-12"
                onClick={() => setAuthMode('employee')}
              >
                {t('employeeLogin')}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};