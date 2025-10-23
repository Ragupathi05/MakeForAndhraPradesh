import React, { createContext, useContext, useState } from 'react';

interface LanguageContextType {
  language: 'en' | 'hi';
  setLanguage: (lang: 'en' | 'hi') => void;
  t: (key: string) => string;
}

const translations = {
  en: {
    // Auth
    citizenLogin: 'Citizen Login',
    employeeLogin: 'Department Employee Login',
    signUp: 'Sign Up',
    login: 'Login',
    name: 'Name',
    email: 'Email',
    password: 'Password',
    pincode: 'Pincode',
    wardNumber: 'Ward Number',
    departmentName: 'Department Name',
    
    // Navigation
    home: 'Home',
    myComplaints: 'My Complaints',
    profile: 'Profile',
    changeLanguage: 'Change Language',
    
    // Actions
    raiseComplaint: 'Raise Complaint',
    viewComplaints: 'View Complaints',
    submit: 'Submit',
    upvote: 'Upvote',
    
    // Status
    reported: 'Reported',
    inProgress: 'In Progress',
  solved: 'Solved',
    
    // Complaint Form
    captureImage: 'Capture Image',
    typeComplaint: 'Type your complaint',
    recordComplaint: 'Record complaint',
    selectDepartment: 'Select Department',
    
    // Profile
    badgesEarned: 'Badges Earned',
    complaintsReported: 'Complaints Reported',
    
    // Department Dashboard
    departmentDashboard: 'Department Dashboard',
    complaintManagement: 'Complaint Management',
    totalComplaints: 'Total Complaints',
    pending: 'Pending',
    acceptComplaint: 'Accept Complaint',
    accepted: 'Accepted',
    updateStatus: 'Update Status',
    viewLocation: 'View Location',
    priority: 'Priority',
  },
  hi: {
    // Auth
    citizenLogin: 'नागरिक लॉगिन',
    employeeLogin: 'विभागीय कर्मचारी लॉगिन',
    signUp: 'साइन अप करें',
    login: 'लॉगिन',
    name: 'नाम',
    email: 'ईमेल',
    password: 'पासवर्ड',
    pincode: 'पिनकोड',
    wardNumber: 'वार्ड संख्या',
    departmentName: 'विभाग का नाम',
    
    // Navigation
    home: 'होम',
    myComplaints: 'मेरी शिकायतें',
    profile: 'प्रोफाइल',
    changeLanguage: 'भाषा बदलें',
    
    // Actions
    raiseComplaint: 'शिकायत दर्ज करें',
    viewComplaints: 'शिकायतें देखें',
    submit: 'सबमिट करें',
    upvote: 'समर्थन दें',
    
    // Status
    reported: 'दर्ज',
    inProgress: 'प्रगति में',
  solved: 'हल हो गया',
    
    // Complaint Form
    captureImage: 'फोटो लें',
    typeComplaint: 'अपनी शिकायत लिखें',
    recordComplaint: 'शिकायत रिकॉर्ड करें',
    selectDepartment: 'विभाग चुनें',
    
    // Profile
    badgesEarned: 'प्राप्त बैज',
    complaintsReported: 'दर्ज की गई शिकायतें',
    
    // Department Dashboard
    departmentDashboard: 'विभागीय डैशबोर्ड',
    complaintManagement: 'शिकायत प्रबंधन',
    totalComplaints: 'कुल शिकायतें',
    pending: 'लंबित',
    acceptComplaint: 'शिकायत स्वीकार करें',
    accepted: 'स्वीकृत',
    updateStatus: 'स्थिति अपडेट करें',
    viewLocation: 'स्थान देखें',
    priority: 'प्राथमिकता',
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<'en' | 'hi'>(() => {
    const saved = localStorage.getItem('language');
    return (saved as 'en' | 'hi') || 'en';
  });

  const handleSetLanguage = (lang: 'en' | 'hi') => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
  };

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations['en']] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};