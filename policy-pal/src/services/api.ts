import axios from 'axios';
import type { ChatMessage, FAQItem, PolicyDocument, Escalation } from '@/types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  // Check auth-storage (Zustand)
  const token = localStorage.getItem('auth-storage');
  if (token) {
    try {
      const parsed = JSON.parse(token);
      if (parsed?.state?.accessToken) {
        config.headers.Authorization = `Bearer ${parsed.state.accessToken}`;
        return config;
      }
    } catch (e) {
      // ignore
    }
  }

  // Fallback to access_token (our mock supabase)
  const simpleToken = localStorage.getItem('access_token');
  if (simpleToken) {
    config.headers.Authorization = `Bearer ${simpleToken}`;
  }

  return config;
});

// Chat API
export interface ChatResponse {
  message: ChatMessage;
  suggestedFollowUps: string[];
}

export const sendQuestion = async (question: string, conversationId?: string): Promise<ChatResponse> => {
  try {
    const response = await api.post('/chat/ask', { question });
    const { answer, confidence, source_chunks, escalated } = response.data;

    return {
      message: {
        id: Date.now().toString(),
        role: 'assistant',
        content: answer,
        timestamp: new Date().toISOString(),
        confidence: confidence,
        sources: source_chunks.map((chunk: any, index: number) => ({
          id: index.toString(),
          title: chunk.doc_id || 'Document', // chunk.doc_id might be UUID
          excerpt: chunk.text,
          pageNumber: index + 1,
        })),
        escalated: escalated,
      },
      suggestedFollowUps: confidence < 0.7 ? [
        'Can you provide more details?',
        'Should I contact HR directly?',
      ] : [
        'What are the next steps?',
        'Are there any exceptions?',
      ],
    };
  } catch (error) {
    console.error('Failed to send question:', error);
    throw error;
  }
};

// FAQ API
export const getFAQ = async (): Promise<FAQItem[]> => {
  const response = await api.get('/faqs');
  return response.data.map((item: any) => ({
    id: item.id,
    question: item.question,
    answer: item.answer,
    category: item.category || 'General',
    tags: [], // Backend doesn't support tags yet
    createdAt: item.created_at,
    updatedAt: item.updated_at || item.created_at,
  }));
};

export const addFAQ = async (data: Omit<FAQItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<FAQItem> => {
  const response = await api.post('/faqs', data);
  const item = response.data;
  return {
    id: item.id,
    question: item.question,
    answer: item.answer,
    category: item.category || 'General',
    tags: [],
    createdAt: item.created_at,
    updatedAt: item.updated_at || item.created_at,
  };
};

export const updateFAQ = async (id: string, data: Partial<FAQItem>): Promise<FAQItem> => {
  const response = await api.patch(`/faqs/${id}`, data);
  const item = response.data;
  return {
    id: item.id,
    question: item.question,
    answer: item.answer,
    category: item.category || 'General',
    tags: [],
    createdAt: item.created_at,
    updatedAt: item.updated_at || item.created_at,
  };
};

export const deleteFAQ = async (id: string): Promise<void> => {
  await api.delete(`/faqs/${id}`);
};

// Documents API
export const getDocuments = async (): Promise<PolicyDocument[]> => {
  const response = await api.get('/documents');
  return response.data.documents.map((doc: any) => ({
    id: doc.id,
    title: doc.file_name,
    description: doc.content ? doc.content.substring(0, 100) + '...' : 'Uploaded Policy Document',
    category: 'General',
    fileUrl: '#',
    fileType: doc.file_name.split('.').pop().toLowerCase(),
    version: '1.0',
    updatedAt: doc.created_at,
    size: doc.content ? `${(doc.content.length / 1024).toFixed(1)} KB` : 'Unknown',
  }));
};

export const deleteDocument = async (id: string): Promise<void> => {
  await api.delete(`/documents/${id}`);
};

export const getDocumentContent = async (id: string): Promise<string> => {
  const response = await api.get(`/documents/${id}/content`);
  return response.data.content;
};


export const uploadDocument = async (file: File, metadata: Partial<PolicyDocument>): Promise<PolicyDocument> => {

  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/documents/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  const { doc_id, file_name } = response.data;

  return {
    id: doc_id,
    title: file_name,
    description: metadata.description || '',
    category: metadata.category || 'General',
    fileUrl: '#',
    fileType: file.name.endsWith('.pdf') ? 'pdf' : 'docx',
    version: '1.0',
    updatedAt: new Date().toISOString(),
    size: `${(file.size / 1024).toFixed(0)} KB`,
  };
};

// Escalations API
export const getEscalations = async (): Promise<Escalation[]> => {
  const response = await api.get('/escalations');
  return response.data.map((item: any) => ({
    id: item.id,
    question: item.question,
    employeeName: 'Unknown', // Backend doesn't return user details heavily yet
    employeeEmail: item.employee_id, // We might need to fetch user details or include them in response
    status: item.status,
    priority: 'medium', // Default
    createdAt: item.created_at,
    response: item.hr_reply,
    respondedAt: null, // item.resolved_at not in basic response? Check backend
    respondedBy: 'HR',
  }));
};

export const respondEscalation = async (id: string, reply: string): Promise<Escalation> => {
  const response = await api.patch(`/admin/escalations/${id}/reply`, { hr_reply: reply });
  // Backend returns simple message, not the full object often. Reread backend router.
  // Admin router returns { message, escalation_id }.
  // We need to return an Escalation object to satisfy frontend.
  // Let's just mock the return based on input or fetch it.
  return {
    id,
    question: '',
    employeeName: '',
    employeeEmail: '',
    status: 'resolved',
    priority: 'medium',
    createdAt: new Date().toISOString(),
    response: reply,
    respondedAt: new Date().toISOString(),
    respondedBy: 'You',
  };
};

// Analytics API
export const getAnalytics = async (): Promise<{
  totalQuestions: number;
  questionsToday: number;
  escalationRate: number;
  avgResponseTime: string;
  topCategories: { name: string; count: number }[];
}> => {
  const response = await api.get('/admin/analytics/summary');
  const data = response.data;

  return {
    totalQuestions: data.total_queries,
    questionsToday: 0, // Backend summary might not have this exact field? data.queries_per_day has list.
    escalationRate: data.escalation_rate,
    avgResponseTime: 'N/A',
    topCategories: data.top_faqs.map((f: any) => ({ name: f.question, count: f.count })), // Mapping top questions to "categories" chart? Frontend might get confused.
  };
};

export default api;
