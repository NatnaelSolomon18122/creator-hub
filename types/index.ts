export type BuiltInRole = 
  | 'creator'
  | 'manager'
  | 'editor'
  | 'camera_operator'
  | 'financial_advisor'
  | 'custom'

export type UserRole = BuiltInRole

export type Resource = 
  'ideas' | 'content' | 'tasks' | 'assets' | 
  'deals' | 'revenue' | 'settings' | 'roles' | 'calendar'

export type Action = 'read' | 'write' | 'delete' | 'approve'

export type ContentStage = 
  'ideation' | 'scripting' | 'filming' | 'editing' | 
  'thumbnail' | 'caption' | 'approval' | 'scheduled' | 'published'

export type DealStage =
  'outreach' | 'negotiation' | 'contract_sent' |
  'active' | 'delivered' | 'invoiced' | 'paid' | 'rejected'

export interface Profile {
  id: string
  full_name: string
  role: UserRole
  custom_role_id?: string
  avatar_url?: string
  business_name?: string
  business_address?: string
  timezone: string
  invited_by?: string
  created_at: string
}

export interface CustomRole {
  id: string
  name: string
  description?: string
  created_by: string
  created_at: string
  permissions?: CustomRolePermission[]
}

export interface CustomRolePermission {
  id: string
  role_id: string
  resource: Resource
  can_read: boolean
  can_write: boolean
  can_delete: boolean
  can_approve: boolean
  allowed_stages?: ContentStage[]
  allowed_deal_stages?: DealStage[]
}

export interface ResolvedPermissions {
  role: UserRole
  permissions: Record<string, boolean>
  allowedStages: ContentStage[] | 'all'
  allowedDealStages: DealStage[] | 'all'
  visibleNavItems: string[]
}

export interface Idea {
  id: string
  title: string
  topic?: string
  platforms?: string[]
  content_type?: string
  effort_score?: number
  potential_reach?: 'low' | 'medium' | 'high' | 'viral'
  tags?: string[]
  status: 'draft' | 'approved' | 'archived'
  notes?: string
  inspiration_url?: string
  created_by: string
  expires_at: string
  created_at: string
}

export interface Content {
  id: string
  title: string
  idea_id?: string
  platform?: string[]
  content_type?: string
  stage: ContentStage
  publish_date?: string
  notes?: string
  checklist: ChecklistItem[]
  progress: number
  assigned_editor?: string
  assigned_camera?: string
  created_by: string
  created_at: string
  updated_at: string
}

export interface ChecklistItem {
  id: string
  label: string
  done: boolean
}

export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'overdue'

export interface Task {
  id: string
  content_id: string
  title: string
  description?: string
  assigned_to?: string
  role?: string
  status: TaskStatus
  due_date?: string
  checklist: ChecklistItem[]
  subtasks?: ChecklistItem[]
  progress: number
  sort_order: number
  created_at: string
  updated_at: string
}

export type AssetCategory = 'script' | 'footage' | 'thumbnail' | 'caption' | 'export' | 'other'

export interface Asset {
  id: string
  content_id: string
  file_name: string
  file_type?: string
  file_url: string
  file_size?: number
  version: number
  tags?: string[]
  category: AssetCategory
  uploaded_by: string
  created_at: string
}

export interface BrandDeal {
  id: string
  brand_name: string
  contact_name?: string
  contact_email?: string
  deal_value?: number
  currency: string
  commission_rate: number
  stage: DealStage
  platform?: string[]
  deliverables?: string
  deadline?: string
  notes?: string
  content_id?: string
  created_by: string
  created_at: string
}

export interface Notification {
  id: string
  user_id: string
  title: string
  body?: string
  type?: string
  link?: string
  read: boolean
  created_at: string
}

export interface RevenueEntry {
  id: string
  date: string
  source: string
  category: string
  amount: number
  currency: string
  deal_id?: string
  notes?: string
  created_by: string
  created_at: string
}
