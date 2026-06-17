<template>
  <div class="maintenance-page">
    <div class="stats-cards">
      <el-card class="stat-card" @click="statusFilter = 'pending'">
        <div class="stat-content" :class="{ active: statusFilter === 'pending' }">
          <div class="stat-num text-warning">{{ pendingCount }}</div>
          <div class="stat-label">待处理</div>
        </div>
      </el-card>
      <el-card class="stat-card" @click="statusFilter = 'processing'">
        <div class="stat-content" :class="{ active: statusFilter === 'processing' }">
          <div class="stat-num text-info">{{ processingCount }}</div>
          <div class="stat-label">处理中</div>
        </div>
      </el-card>
      <el-card class="stat-card" @click="statusFilter = 'completed'">
        <div class="stat-content" :class="{ active: statusFilter === 'completed' }">
          <div class="stat-num text-success">{{ completedCount }}</div>
          <div class="stat-label">已完成</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-num text-primary">{{ totalCount }}</div>
          <div class="stat-label">全部任务</div>
        </div>
      </el-card>
    </div>
    
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span style="font-weight: 600; font-size: 16px;">维保任务列表</span>
          <div class="header-actions">
            <el-select v-model="typeFilter" placeholder="任务类型" clearable style="width: 120px; margin-right: 12px">
              <el-option label="例行维护" value="routine" />
              <el-option label="故障维修" value="fault" />
              <el-option label="校准" value="calibration" />
            </el-select>
            <el-radio-group v-model="statusFilter" size="default" @change="handleFilter">
              <el-radio-button value="all">全部</el-radio-button>
              <el-radio-button value="pending">待处理</el-radio-button>
              <el-radio-button value="processing">处理中</el-radio-button>
              <el-radio-button value="completed">已完成</el-radio-button>
            </el-radio-group>
            <el-button type="primary" style="margin-left: 12px" @click="handleAutoGenerate">
              <el-icon><RefreshRight /></el-icon>自动生成维保任务
            </el-button>
          </div>
        </div>
      </template>
      
      <el-table :data="filteredTasks" style="width: 100%" stripe @row-click="handleRowClick">
        <el-table-column prop="id" label="任务编号" width="100" />
        <el-table-column prop="deviceName" label="设备" min-width="140" />
        <el-table-column prop="enterpriseName" label="企业" min-width="180" />
        <el-table-column label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getTypeTag(row.type)" effect="light">
              {{ getTypeText(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" effect="plain">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="优先级" width="100">
          <template #default="{ row }">
            <el-tag :type="getPriorityTag(row.priority)" effect="dark">
              {{ getPriorityText(row.priority) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="planTime" label="计划时间" width="180" />
        <el-table-column prop="assigneeTeam" label="负责班组" width="120">
          <template #default="{ row }">
            <span v-if="row.assigneeTeam">{{ row.assigneeTeam }}</span>
            <span v-else style="color: #999;">未分配</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click.stop="handleDetail(row)">
              查看详情
            </el-button>
            <el-button type="success" link size="small" @click.stop="handleAssign(row)" v-if="!row.assigneeTeam || row.status === 'pending'">
              分配班组
            </el-button>
            <el-button type="warning" link size="small" @click.stop="handleComplete(row)" v-if="row.status !== 'completed'">
              标记完成
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="filteredTasks.length"
          layout="total, sizes, prev, pager, next, jumper"
        />
      </div>
    </el-card>
    
    <el-dialog v-model="detailDialogVisible" title="维保任务详情" width="600px">
      <div v-if="currentTask" class="detail-content">
        <el-descriptions :column="2" border size="default">
          <el-descriptions-item label="任务编号">{{ currentTask.id }}</el-descriptions-item>
          <el-descriptions-item label="任务类型">
            <el-tag :type="getTypeTag(currentTask.type)">
              {{ getTypeText(currentTask.type) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="设备名称">{{ currentTask.deviceName }}</el-descriptions-item>
          <el-descriptions-item label="所属企业">{{ currentTask.enterpriseName }}</el-descriptions-item>
          <el-descriptions-item label="任务状态">
            <el-tag :type="getStatusType(currentTask.status)">
              {{ getStatusText(currentTask.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="优先级">
            <el-tag :type="getPriorityTag(currentTask.priority)">
              {{ getPriorityText(currentTask.priority) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="负责班组">
            <span v-if="currentTask.assigneeTeam">{{ currentTask.assigneeTeam }}</span>
            <span v-else style="color: #999;">未分配</span>
          </el-descriptions-item>
          <el-descriptions-item label="运行时长">{{ currentTask.runningHours }} 小时</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ currentTask.createTime }}</el-descriptions-item>
          <el-descriptions-item label="计划时间">{{ currentTask.planTime }}</el-descriptions-item>
          <el-descriptions-item label="完成时间" v-if="currentTask.completeTime">
            {{ currentTask.completeTime }}
          </el-descriptions-item>
          <el-descriptions-item label="任务描述" :span="2">
            {{ currentTask.description }}
          </el-descriptions-item>
        </el-descriptions>
        
        <div class="detail-actions" style="margin-top: 20px; text-align: right;">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
          <el-button type="primary" v-if="!currentTask.assigneeTeam || currentTask.status === 'pending'" @click="handleAssign(currentTask)">
            分配班组
          </el-button>
          <el-button type="success" v-if="currentTask.status !== 'completed'" @click="handleComplete(currentTask)">
            标记完成
          </el-button>
        </div>
      </div>
    </el-dialog>
    
    <el-dialog v-model="assignDialogVisible" title="分配班组" width="500px">
      <div v-if="currentTask" class="assign-content">
        <el-form :model="assignForm" label-width="100px">
          <el-form-item label="任务编号">
            <span>{{ currentTask.id }}</span>
          </el-form-item>
          <el-form-item label="设备名称">
            <span>{{ currentTask.deviceName }}</span>
          </el-form-item>
          <el-form-item label="负责班组" required>
            <el-select v-model="assignForm.teamName" placeholder="请选择班组" style="width: 100%">
              <el-option
                v-for="team in maintenanceStore.teamList"
                :key="team.id"
                :label="team.name"
                :value="team.name"
              >
                <span>{{ team.name }}</span>
                <span style="float: right; color: #999; font-size: 13px;">
                  当前任务: {{ team.currentTaskCount }}
                </span>
              </el-option>
            </el-select>
          </el-form-item>
        </el-form>
        
        <div style="margin-top: 20px; text-align: right;">
          <el-button @click="assignDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmAssign">确认分配</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { TagProps } from 'element-plus'
import { useMaintenanceStore } from '@/stores/maintenance'
import type { MaintenanceTask } from '@/types'

type TagType = NonNullable<TagProps['type']>

const maintenanceStore = useMaintenanceStore()

const statusFilter = ref('all')
const typeFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const detailDialogVisible = ref(false)
const assignDialogVisible = ref(false)
const currentTask = ref<MaintenanceTask | null>(null)

const assignForm = reactive({
  teamName: ''
})

const pendingCount = computed(() => maintenanceStore.taskList.filter(t => t.status === 'pending').length)
const processingCount = computed(() => maintenanceStore.taskList.filter(t => t.status === 'processing').length)
const completedCount = computed(() => maintenanceStore.taskList.filter(t => t.status === 'completed').length)
const totalCount = computed(() => maintenanceStore.taskList.length)

const filteredTasks = computed(() => {
  let list = maintenanceStore.taskList
  
  if (statusFilter.value !== 'all') {
    list = list.filter(t => t.status === statusFilter.value)
  }
  
  if (typeFilter.value) {
    list = list.filter(t => t.type === typeFilter.value)
  }
  
  return list
})

function getTypeTag(type: string): TagType {
  const map: Record<string, TagType> = {
    routine: 'info',
    fault: 'danger',
    calibration: 'warning'
  }
  return map[type] || 'info'
}

function getTypeText(type: string) {
  const map: Record<string, string> = {
    routine: '例行维护',
    fault: '故障维修',
    calibration: '校准'
  }
  return map[type] || type
}

function getStatusType(status: string): TagType {
  const map: Record<string, TagType> = {
    pending: 'warning',
    processing: 'primary',
    completed: 'success'
  }
  return map[status] || 'info'
}

function getStatusText(status: string) {
  const map: Record<string, string> = {
    pending: '待处理',
    processing: '处理中',
    completed: '已完成'
  }
  return map[status] || status
}

function getPriorityTag(priority: string): TagType {
  const map: Record<string, TagType> = {
    low: 'info',
    medium: 'info',
    high: 'warning',
    urgent: 'danger'
  }
  return map[priority] || 'info'
}

function getPriorityText(priority: string) {
  const map: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    urgent: '紧急'
  }
  return map[priority] || priority
}

function handleFilter() {
  currentPage.value = 1
}

function handleRowClick(row: any) {
  handleDetail(row)
}

function handleDetail(row: any) {
  currentTask.value = row as MaintenanceTask
  detailDialogVisible.value = true
}

function handleAssign(row: any) {
  const task = row as MaintenanceTask
  currentTask.value = task
  assignForm.teamName = task.assigneeTeam || ''
  assignDialogVisible.value = true
}

function confirmAssign() {
  if (!assignForm.teamName) {
    ElMessage.warning('请选择负责班组')
    return
  }
  
  if (currentTask.value) {
    maintenanceStore.assignTask(currentTask.value.id, assignForm.teamName)
    ElMessage.success(`已分配给 ${assignForm.teamName}`)
    assignDialogVisible.value = false
  }
}

function handleComplete(row: any) {
  const task = row as MaintenanceTask
  ElMessageBox.confirm(
    `确认标记任务 ${task.id} 为已完成？`,
    '确认操作',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'success'
    }
  ).then(() => {
    maintenanceStore.completeTask(task.id)
    ElMessage.success('任务已完成')
  }).catch(() => {})
}

function handleAutoGenerate() {
  ElMessageBox.confirm(
    '确认根据设备运行时长自动生成维保任务？',
    '自动生成维保任务',
    {
      confirmButtonText: '确认生成',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const newTask = maintenanceStore.createTask({
      deviceId: 'dev_auto_001',
      deviceName: '废水在线监测仪',
      enterpriseId: 'ent001',
      enterpriseName: '华星化工有限公司',
      type: 'routine',
      status: 'pending',
      priority: 'medium',
      description: '设备运行时长达到维护周期，需进行例行维护保养',
      createTime: new Date().toLocaleString('zh-CN'),
      planTime: getPlanTime(),
      runningHours: 7200
    })
    
    ElMessage.success(`已自动生成维保任务 ${newTask.id}`)
  }).catch(() => {})
}

function getPlanTime() {
  const now = new Date()
  now.setDate(now.getDate() + 3)
  return now.toLocaleString('zh-CN')
}
</script>

<style scoped lang="scss">
.maintenance-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  
  .stat-card {
    cursor: pointer;
    transition: all 0.3s;
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }
    
    .stat-content {
      text-align: center;
      
      &.active {
        .stat-num {
          transform: scale(1.1);
        }
      }
    }
    
    .stat-num {
      font-size: 32px;
      font-weight: 600;
      margin-bottom: 8px;
      transition: transform 0.3s;
    }
    
    .stat-label {
      font-size: 14px;
      color: #999;
    }
    
    .text-warning { color: #faad14; }
    .text-danger { color: #f5222d; }
    .text-info { color: #1890ff; }
    .text-success { color: #52c41a; }
    .text-primary { color: #409EFF; }
  }
}

.table-card {
  .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  
  .header-actions {
    display: flex;
    align-items: center;
  }
}

.pagination {
  margin-top: 20px;
  text-align: right;
}

.detail-content {
  padding: 10px 0;
}

.assign-content {
  padding: 10px 0;
}
</style>
