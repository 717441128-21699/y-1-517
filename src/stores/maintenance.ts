import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { MaintenanceTask, MaintenanceTeam } from '@/types'
import { mockMaintenanceTasks, mockMaintenanceTeams } from '@/mock'

export const useMaintenanceStore = defineStore('maintenance', () => {
  const taskList = ref<MaintenanceTask[]>(mockMaintenanceTasks)
  const teamList = ref<MaintenanceTeam[]>(mockMaintenanceTeams)

  const pendingCount = ref(taskList.value.filter(t => t.status === 'pending').length)
  const processingCount = ref(taskList.value.filter(t => t.status === 'processing').length)
  const completedCount = ref(taskList.value.filter(t => t.status === 'completed').length)

  function getTasksByStatus(status: MaintenanceTask['status']) {
    return taskList.value.filter(t => t.status === status)
  }

  function assignTask(taskId: string, teamName: string) {
    const task = taskList.value.find(t => t.id === taskId)
    if (task) {
      task.assigneeTeam = teamName
      const team = teamList.value.find(t => t.name === teamName)
      if (team) {
        team.currentTaskCount++
      }
    }
  }

  function completeTask(taskId: string) {
    const task = taskList.value.find(t => t.id === taskId)
    if (task) {
      task.status = 'completed'
      task.completeTime = new Date().toISOString()
      if (task.assigneeTeam) {
        const team = teamList.value.find(t => t.name === task.assigneeTeam)
        if (team) {
          team.currentTaskCount--
        }
      }
    }
  }

  function createTask(task: Omit<MaintenanceTask, 'id'>) {
    const newTask: MaintenanceTask = {
      ...task,
      id: `mt${Date.now()}`
    }
    taskList.value.unshift(newTask)
    return newTask
  }

  return {
    taskList,
    teamList,
    pendingCount,
    processingCount,
    completedCount,
    getTasksByStatus,
    assignTask,
    completeTask,
    createTask
  }
})
