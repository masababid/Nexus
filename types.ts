
export enum LeadStatus {
  UNQUALIFIED = 'unqualified',
  QUALIFYING = 'qualifying',
  QUEUED = 'queued', // Waiting for approval
  APPROVED = 'approved',
  REJECTED = 'rejected',
  SENT = 'sent'
}

export interface Lead {
  id: string;
  name: string;
  title: string;
  company: string;
  industry: string;
  linkedInUrl: string;
  location: string;
  recentActivity?: string; // e.g. snippet from a recent post
  profileSummary?: string;
  score?: number;
  reasoning?: string;
  status: LeadStatus;
  generatedMessage?: string;
  engagementHistory?: string[];
  createdAt: string;
}

export interface OutreachCampaign {
  id: string;
  name: string;
  targetIndustry: string;
  targetRoles: string[];
  tone: 'professional' | 'casual' | 'curious' | 'helpful';
  valueProp: string;
}

export interface DashboardStats {
  totalLeads: number;
  avgScore: number;
  approvalRate: number;
  messagesSent: number;
}
