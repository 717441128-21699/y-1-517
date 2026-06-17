import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { MonitorData, Warning, Enterprise } from '@/types'
import { generateMonitorData, mockWarnings, mockEnterprises } from '@/mock'

export const useMonitorStore = defineStore('monitor', () => {
  const monitorDataList = ref<MonitorData[]>([])
  const warningList = ref<Warning[]>([])
  const enterpriseList = ref<Enterprise[]>(mockEnterprises)
  const lastUpdateTime = ref<string>('')

  const overproofCount = computed(() => {
    return monitorDataList.value.filter(d => d.isOverproof).length
  })

  const pendingWarningCount = computed(() => {
    return warningList.value.filter(w => w.status === 'pending').length
  })

  const severeWarningCount = computed(() => {
    return warningList.value.filter(w => w.level === 'severe' && w.status !== 'resolved').length
  })

  function loadMonitorData() {
    monitorDataList.value = generateMonitorData()
    lastUpdateTime.value = new Date().toLocaleString('zh-CN')
    
    enterpriseList.value.forEach(ent => {
      const entData = monitorDataList.value.filter(d => d.enterpriseId === ent.id)
      const hasOverproof = entData.some(d => d.isOverproof)
      const hasSevere = entData.some(d => d.overproofLevel === 'severe')
      
      if (hasSevere) {
        ent.status = 'violation'
      } else if (hasOverproof) {
        ent.status = 'warning'
      } else if (ent.status !== 'rectification') {
        ent.status = 'normal'
      }
    })
  }

  function loadWarnings() {
    warningList.value = mockWarnings
  }

  function resolveWarning(id: string) {
    const warning = warningList.value.find(w => w.id === id)
    if (warning) {
      warning.status = 'resolved'
    }
  }

  function getEnterpriseData(enterpriseId: string) {
    return monitorDataList.value.filter(d => d.enterpriseId === enterpriseId)
  }

  function getEnterpriseWarnings(enterpriseId: string) {
    return warningList.value.filter(w => w.enterpriseId === enterpriseId)
  }

  return {
    monitorDataList,
    warningList,
    enterpriseList,
    lastUpdateTime,
    overproofCount,
    pendingWarningCount,
    severeWarningCount,
    loadMonitorData,
    loadWarnings,
    resolveWarning,
    getEnterpriseData,
    getEnterpriseWarnings
  }
})
