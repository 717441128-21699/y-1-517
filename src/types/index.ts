export interface User {
  id: string
  username: string
  realName: string
  role: UserRole
  avatar?: string
  phone?: string
  email?: string
  department?: string
  region?: string
  skills?: string[]
  taskCount?: number
}

export type UserRole = 'admin' | 'leader' | 'inspector' | 'enterprise' | 'maintenance'

export interface Enterprise {
  id: string
  name: string
  industry: string
  region: string
  address: string
  contact: string
  phone: string
  longitude: number
  latitude: number
  monitorDevices: MonitorDevice[]
  violationRecords: ViolationRecord[]
  status: 'normal' | 'warning' | 'violation' | 'rectification'
}

export interface MonitorDevice {
  id: string
  name: string
  type: 'wastewater' | 'wastegas'
  status: 'running' | 'stopped' | 'fault'
  installTime: string
  lastMaintenanceTime: string
  runningHours: number
  nextMaintenanceHours: number
  indicators: MonitorIndicator[]
}

export interface MonitorIndicator {
  code: string
  name: string
  unit: string
  value: number
  standardValue: number | string
  standardLevel: string
  overproofRate: number
  status: 'normal' | 'warning' | 'overproof'
}

export interface MonitorData {
  id: string
  enterpriseId: string
  enterpriseName: string
  deviceId: string
  deviceName: string
  monitorTime: string
  indicators: MonitorIndicator[]
  isOverproof: boolean
  overproofLevel?: 'mild' | 'moderate' | 'severe'
}

export interface Warning {
  id: string
  enterpriseId: string
  enterpriseName: string
  deviceId: string
  indicatorCode: string
  indicatorName: string
  overproofRate: number
  level: 'mild' | 'moderate' | 'severe'
  monitorTime: string
  status: 'pending' | 'processing' | 'resolved'
  workOrderId?: string
  createTime: string
}

export interface WorkOrder {
  id: string
  warningId?: string
  enterpriseId: string
  enterpriseName: string
  type: 'site-inspection' | 'rectification' | 'verification'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: WorkOrderStatus
  description: string
  siteRequirements: string
  penaltySuggestion: string
  assigneeId?: string
  assigneeName?: string
  teamId?: string
  teamName?: string
  violationRecords: ViolationRecord[]
  createTime: string
  deadline: string
  startTime?: string
  endTime?: string
  evidenceList?: Evidence[]
  rectificationReport?: RectificationReport
  escalationLevel: number
  isEscalated: boolean
}

export type WorkOrderStatus = 'pending' | 'inspecting' | 'evidence-done' | 'rectifying' | 'reviewing' | 'closed'

export interface ViolationRecord {
  id: string
  enterpriseId: string
  enterpriseName: string
  type: string
  description: string
  penaltyType: string
  penaltyAmount: number
  occurrenceTime: string
  handleTime?: string
  status: 'pending' | 'processing' | 'processed' | 'rectified'
}

export interface Evidence {
  id: string
  type: 'photo' | 'video' | 'document'
  url: string
  name: string
  uploadTime: string
  uploader: string
}

export interface RectificationReport {
  id: string
  workOrderId: string
  enterpriseId: string
  title: string
  content: string
  measures: string[]
  attachments: string[]
  submitTime: string
  reviewerId?: string
  reviewerName?: string
  reviewOpinion?: string
  reviewTime?: string
  status: 'pending' | 'approved' | 'rejected'
}

export interface EnforcementTeam {
  id: string
  name: string
  region: string
  leader: string
  members: string[]
  memberCount: number
  skills: string[]
  currentTaskCount: number
  maxTaskCount: number
}

export interface MaintenanceTask {
  id: string
  deviceId: string
  deviceName: string
  enterpriseId: string
  enterpriseName: string
  type: 'routine' | 'fault' | 'calibration'
  status: 'pending' | 'processing' | 'completed'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  assigneeTeam?: string
  description: string
  createTime: string
  planTime: string
  completeTime?: string
  runningHours: number
}

export interface MaintenanceTeam {
  id: string
  name: string
  members: string[]
  skills: string[]
  currentTaskCount: number
}

export interface RegionStatistics {
  region: string
  overproofCount: number
  penaltyAmount: number
  rectificationRate: number
  workOrderCount: number
  closedCount: number
}

export interface IndustryStatistics {
  industry: string
  overproofCount: number
  penaltyAmount: number
  rectificationRate: number
  workOrderCount: number
  closedCount: number
}

export type StatisticsData = RegionStatistics | IndustryStatistics

export interface EnforcementTrajectory {
  id: string
  workOrderId: string
  inspectorId: string
  inspectorName: string
  longitude: number
  latitude: number
  timestamp: string
  status: string
}
