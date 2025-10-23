import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { WelcomePage } from "@/pages/WelcomePage";
import { Dashboard } from "@/pages/Dashboard";
import { RaiseComplaint } from "@/pages/RaiseComplaint";
import { ViewComplaints } from "@/pages/ViewComplaints";
import { MyComplaints } from "@/pages/MyComplaints";
import { DepartmentDashboard } from "@/pages/DepartmentDashboard";
import { Profile } from "@/pages/Profile";
import { ComplaintDetails } from "@/pages/ComplaintDetails";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <LanguageProvider>
        <AuthProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<WelcomePage />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/department-dashboard" element={<DepartmentDashboard />} />
              <Route path="/raise-complaint" element={<RaiseComplaint />} />
              <Route path="/complaints" element={<ViewComplaints />} />
              <Route path="/my-complaints" element={<MyComplaints />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/complaint/:id" element={<ComplaintDetails />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
