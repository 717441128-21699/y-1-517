import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { WorkOrder, EnforcementTeam, ViolationRecord, RectificationReport } from '@/types'
import { mockWorkOrders, mockEnforcementTeams, mockViolationRecords, mockRectificationReports } from '@/mock'

export const useWorkOrderStore = defineStore('workOrder', () => {
  const workOrderList = ref<WorkOrder[]>(mockWorkOrders)
  const enforcementTeams = ref<EnforcementTeam[]>(mockEnforcementTeams)
  const violationRecords = ref<ViolationRecord[]>(mockViolationRecords)
  const rectificationReports = ref<RectificationReport[]>(mockRectificationReports)

  const pendingCount = computed(() => workOrderList.value.filter(wo => wo.status === 'pending').length)
  const inspectingCount = computed(() => workOrderList.value.filter(wo => wo.status === 'inspecting').length)
  const rectifyingCount = computed(() => workOrderList.value.filter(wo => wo.status === 'rectifying').length)
  const closedCount = computed(() => workOrderList.value.filter(wo => wo.status === 'closed').length)

  function getWorkOrder(id: string) {
    return workOrderList.value.find(wo => wo.id === id)
  }

  function createWorkOrder(workOrder: Omit<WorkOrder, 'id'>) {
    const newWorkOrder: WorkOrder = {
      ...workOrder,
      id: `wo${Date.now()}`
    }
    workOrderList.value.unshift(newWorkOrder)
    return newWorkOrder
  }

  function updateWorkOrderStatus(id: string, status: WorkOrder['status']) {
    const wo = workOrderList.value.find(wo => wo.id === id)
    if (wo) {
      wo.status = status
      if (status === 'inspecting' && !wo.startTime) {
        wo.startTime = new Date().toISOString()
      }
      if (status === 'closed') {
        wo.endTime = new Date().toISOString()
      }
    }
  }

  function assignWorkOrder(workOrderId: string, teamId: string) {
    const wo = workOrderList.value.find(wo => wo.id === workOrderId)
    const team = enforcementTeams.value.find(t => t.id === teamId)
    
    if (wo && team) {
      wo.teamId = teamId
      wo.teamName = team.name
      wo.assigneeId = team.leader
      wo.assigneeName = team.leader
      team.currentTaskCount++
      
      const member = team.members[0]
      if (member) {
        wo.assigneeId = member
        wo.assigneeName = team.leader
      }
    }
  }

  function autoAssignWorkOrder(workOrder: WorkOrder): EnforcementTeam | null {
    const enterprise = workOrder.enterpriseId
    
    const regionTeams = enforcementTeams.value.filter(t => t.currentTaskCount < t.maxTaskCount)
    
    if (regionTeams.length === 0) return null
    
    regionTeams.sort((a, b) => {
      const aLoad = a.currentTaskCount / a.maxTaskCount
      const bLoad = b.currentTaskCount / b.maxTaskCount
      return aLoad - bLoad
    })
    
    return regionTeams[0]
  }

  function escalateWorkOrder(id: string) {
    const wo = workOrderList.value.find(wo => wo.id === id)
    if (wo) {
      wo.escalationLevel++
      wo.isEscalated = true
    }
  }

  function getEnterpriseViolations(enterpriseId: string) {
    return violationRecords.value.filter(v => v.enterpriseId === enterpriseId)
  }

  function submitRectificationReport(report: Omit<RectificationReport, 'id'>) {
    const newReport: RectificationReport = {
      ...report,
      id: `rr${Date.now()}`
    }
    rectificationReports.value.unshift(newReport)
    return newReport
  }

  function reviewRectificationReport(reportId: string, approved: boolean, opinion: string, reviewerId: string, reviewerName: string) {
    const report = rectificationReports.value.find(r => r.id === reportId)
    if (report) {
      report.status = approved ? 'approved' : 'rejected'
      report.reviewOpinion = opinion
      report.reviewerId = reviewerId
      report.reviewerName = reviewerName
      report.reviewTime = new Date().toISOString()
      
      if (approved) {
        const wo = workOrderList.value.find(w => w.id === report.workOrderId)
        if (wo) {
          wo.status = 'closed'
          wo.endTime = new Date().toISOString()
        }
      }
    }
  }

  return {
    workOrderList,
    enforcementTeams,
    violationRecords,
    rectificationReports,
    pendingCount,
    inspectingCount,
    rectifyingCount,
    closedCount,
    getWorkOrder,
    createWorkOrder,
    updateWorkOrderStatus,
    assignWorkOrder,
    autoAssignWorkOrder,
    escalateWorkOrder,
    getEnterpriseViolations,
    submitRectificationReport,
    reviewRectificationReport
  }
})
