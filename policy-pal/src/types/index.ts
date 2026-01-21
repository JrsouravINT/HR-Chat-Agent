export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  sources?: SourceDocument[];
  confidence?: number;
  isLoading?: boolean;
  escalated?: boolean;
}

export interface SourceDocument {
  id: string;
  title: string;
  excerpt: string;
  pageNumber?: number;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PolicyDocument {
  id: string;
  title: string;
  description: string;
  category: string;
  fileUrl: string;
  fileType: string;
  version: string;
  updatedAt: string;
  size: string;
  content?: string;
}


export interface Escalation {
  id: string;
  question: string;
  employeeName: string;
  employeeEmail: string;
  status: 'pending' | 'in-progress' | 'resolved';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  response?: string;
  respondedAt?: string;
  respondedBy?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'hr_admin' | 'admin' | 'hr';

  avatar?: string;
}



export interface AnalyticsSummary {
  totalQuestions: number;
  questionsToday: number;
  escalationRate: number;
  avgResponseTime: string;
  topCategories: { name: string; count: number }[];
}

export type FAQCategory =
  | 'Payroll'
  | 'Leave'
  | 'Benefits'
  | 'Attendance'
  | 'ID Card'
  | 'Travel'
  | 'Training'
  | 'General';
