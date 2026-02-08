export enum UserRole {
  ADMIN = 'ADMIN',
  MODERATOR = 'MODERATOR'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
}

export enum AppStatus {
  DRAFT = 'DRAFT',
  IN_REVIEW = 'IN_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED'
}

export interface Developer {
  id: string;
  name: string;
  email: string;
  joinedAt: string;
  status: 'ACTIVE' | 'SUSPENDED';
}

export interface AppManifest {
  name: string;
  version: string;
  description: string;
  permissions: string[];
  themeColor: string;
  icons: { src: string; sizes: string; type: string }[];
}

export interface AppSubmission {
  id: string;
  appId: string;
  appName: string;
  developerId: string;
  developerName: string;
  submittedAt: string;
  status: AppStatus;
  version: string;
  manifest: AppManifest;
  sourceUrl: string; // Mock URL
  previewUrl: string; // Mock URL for iframe
  securityChecklist: SecurityCheckItem[];
  rejectionReason?: string;
  reviewerId?: string;
}

export interface SecurityCheckItem {
  id: string;
  label: string;
  checked: boolean;
  required: boolean;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  requires2FA: boolean;
}