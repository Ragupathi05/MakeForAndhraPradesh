export interface User {
  id: string;
  name: string;
  email: string;
  pincode: string;
  wardNumber: string;
  type: 'citizen' | 'employee';
  departmentName?: string;
  badges: Badge[];
  complaintsCount: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earnedAt: Date;
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  images: string[];
  category: string;
  department: string;
  status: 'reported' | 'in-progress' | 'resolved';
  priority: number;
  upvotes: number;
  upvotedBy: string[];
  location: {
    pincode: string;
    wardNumber: string;
  };
  citizenId: string;
  citizenName: string;
  assignedTo?: string;
  createdAt: Date;
  updatedAt: Date;
  feedback?: Feedback;
  statusHistory: StatusUpdate[];
}

export interface StatusUpdate {
  status: string;
  message: string;
  images?: string[];
  updatedBy: string;
  updatedAt: Date;
}

export interface Feedback {
  rating: number;
  comment: string;
  createdAt: Date;
}

export interface Department {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface NotificationItem {
  id: string;
  type: 'status_update' | 'new_complaint' | 'feedback_request';
  title: string;
  message: string;
  complaintId?: string;
  read: boolean;
  createdAt: Date;
}