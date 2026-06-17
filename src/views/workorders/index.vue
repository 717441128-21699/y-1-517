<template>
  <div class="workorders-page">
    <div class="stats-cards">
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-num text-warning">{{ workOrderStore.pendingCount }}</div>
          <div class="stat-label">待分配</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-num text-primary">{{ workOrderStore.inspectingCount }}</div>
          <div class="stat-label">检查中</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-num text-info">{{ workOrderStore.rectifyingCount }}</div>
          <div class="stat-label">整改中</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-num text-success">{{ workOrderStore.closedCount }}</div>
          <div class="stat-label">已结案</div>
        </div>
      </el-card>
    </div>
    
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span style="font-weight: 600; font-size: 16px;">执法工单列表</span>
          <div class="header-actions">
            <el-button type="success" @click="handleAutoAssignAll">
              <el-icon><MagicStick /></el-icon>自动分配
            </el-button>
          </div>
        </div>
      </template>
      
      <div class="filter-form">
        <el-form :inline="true" :model="filterForm" size="default">
          <el-form-item label="状态">
            <el-select v-model="filterForm.status" placeholder="全部状态" clearable style="width: 140px">
              <el-option label="待分配" value="pending" />
              <el-option label="检查中" value="inspecting" />
              <el-option label="取证完成" value="evidence-done" />
              <el-option label="整改中" value="rectifying" />
              <el-option label="审核中" value="reviewing" />
              <el-option label="已结案" value="closed" />
            </el-select>
          </el-form-item>
          <el-form-item label="优先级">
            <el-select v-model="filterForm.priority" placeholder="全部优先级" clearable style="width: 120px">
              <el-option label="紧急" value="urgent" />
              <el-option label="高" value="high" />
              <el-option label="中" value="medium" />
              <el-option label="低" value="low" />
            </el-select>
          </el-form-item>
          <el-form-item label="企业">
            <el-select v-model="filterForm.enterprise" placeholder="全部企业" clearable filterable style="width: 180px">
              <el-option
                v-for="ent in enterpriseOptions"
                :key="ent.id"
                :label="ent.name"
                :value="ent.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="区域">
            <el-select v-model="filterForm.region" placeholder="全部区域" clearable style="width: 120px">
              <el-option label="东城区" value="东城区" />
              <el-option label="西城区" value="西城区" />
              <el-option label="南城区" value="南城区" />
              <el-option label="北城区" value="北城区" />
            </el-select>
          </el-form-item>
          <el-form-item label="时间范围">
            <el-date-picker
              v-model="filterForm.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
              style="width: 260px"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleFilter">
              <el-icon><Search /></el-icon>查询
            </el-button>
            <el-button @click="handleReset">
              <el-icon><Refresh /></el-icon>重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      
      <el-table :data="paginatedWorkOrders" style="width: 100%" stripe @row-click="handleRowClick">
        <el-table-column prop="id" label="工单编号" width="110" />
        <el-table-column prop="enterpriseName" label="企业名称" min-width="180" />
        <el-table-column label="类型" width="110">
          <template #default="{ row }">
            <el-tag :type="getTypeTag(row.type)" effect="light">
              {{ getTypeText(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="优先级" width="90">
          <template #default="{ row }">
            <el-tag :type="getPriorityTag(row.priority)" effect="dark">
              {{ getPriorityText(row.priority) }}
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
        <el-table-column prop="assigneeName" label="负责人" width="100">
          <template #default="{ row }">
            <span v-if="row.assigneeName">{{ row.assigneeName }}</span>
            <span v-else style="color: #999;">未分配</span>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="170" />
        <el-table-column label="截止时间" width="170">
          <template #default="{ row }">
            <span :class="{ 'text-danger': isOverdue(row) }">
              {{ row.deadline }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click.stop="handleDetail(row)">
              查看详情
            </el-button>
            <el-button
              type="success"
              link
              size="small"
              @click.stop="handleAssign(row)"
              v-if="row.status === 'pending'"
            >
              分配工单
            </el-button>
            <el-button
              type="warning"
              link
              size="small"
              @click.stop="handleUpdateStatus(row)"
              v-if="row.status !== 'closed'"
            >
              更新状态
            </el-button>
            <el-button
              type="danger"
              link
              size="small"
              @click.stop="handleEscalate(row)"
              v-if="!row.isEscalated && row.status !== 'closed'"
            >
              升级通知
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="filteredWorkOrders.length"
          layout="total, sizes, prev, pager, next, jumper"
        />
      </div>
    </el-card>
    
    <el-dialog v-model="detailDialogVisible" title="工单详情" width="700px">
      <div v-if="currentWorkOrder" class="detail-content">
        <el-descriptions :column="2" border size="default">
          <el-descriptions-item label="工单编号">{{ currentWorkOrder.id }}</el-descriptions-item>
          <el-descriptions-item label="工单类型">
            <el-tag :type="getTypeTag(currentWorkOrder.type)">
              {{ getTypeText(currentWorkOrder.type) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="企业名称">{{ currentWorkOrder.enterpriseName }}</el-descriptions-item>
          <el-descriptions-item label="优先级">
            <el-tag :type="getPriorityTag(currentWorkOrder.priority)" effect="dark">
              {{ getPriorityText(currentWorkOrder.priority) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(currentWorkOrder.status)">
              {{ getStatusText(currentWorkOrder.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="负责人">{{ currentWorkOrder.assigneeName || '未分配' }}</el-descriptions-item>
          <el-descriptions-item label="执法组">{{ currentWorkOrder.teamName || '未分配' }}</el-descriptions-item>
          <el-descriptions-item label="升级级别">
            <span v-if="currentWorkOrder.escalationLevel > 0" class="text-danger">
              已升级 {{ currentWorkOrder.escalationLevel }} 级
            </span>
            <span v-else>未升级</span>
          </el-descriptions-item>
          <el-descriptions-item label="创建时间" :span="2">{{ currentWorkOrder.createTime }}</el-descriptions-item>
          <el-descriptions-item label="截止时间" :span="2">
            <span :class="{ 'text-danger': isOverdue(currentWorkOrder) }">
              {{ currentWorkOrder.deadline }}
              <span v-if="isOverdue(currentWorkOrder)" style="margin-left: 8px;">（已逾期）</span>
            </span>
          </el-descriptions-item>
          <el-descriptions-item label="开始时间" v-if="currentWorkOrder.startTime" :span="2">
            {{ currentWorkOrder.startTime }}
          </el-descriptions-item>
          <el-descriptions-item label="结束时间" v-if="currentWorkOrder.endTime" :span="2">
            {{ currentWorkOrder.endTime }}
          </el-descriptions-item>
          <el-descriptions-item label="工单描述" :span="2">{{ currentWorkOrder.description }}</el-descriptions-item>
          <el-descriptions-item label="现场要求" :span="2">
            <div style="white-space: pre-line;">{{ currentWorkOrder.siteRequirements }}</div>
          </el-descriptions-item>
          <el-descriptions-item label="处罚建议" :span="2" v-if="currentWorkOrder.penaltySuggestion">
            {{ currentWorkOrder.penaltySuggestion }}
          </el-descriptions-item>
        </el-descriptions>
        
        <div class="detail-actions" style="margin-top: 20px; text-align: right;">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
          <el-button
            type="success"
            @click="handleAssignFromDetail"
            v-if="currentWorkOrder.status === 'pending'"
          >
            分配工单
          </el-button>
          <el-button
            type="warning"
            @click="handleUpdateStatusFromDetail"
            v-if="currentWorkOrder.status !== 'closed'"
          >
            更新状态
          </el-button>
        </div>
      </div>
    </el-dialog>
    
    <el-dialog v-model="assignDialogVisible" title="分配工单" width="500px">
      <div v-if="currentWorkOrder" class="assign-form">
        <el-form label-width="80px">
          <el-form-item label="工单编号">
            <span>{{ currentWorkOrder.id }}</span>
          </el-form-item>
          <el-form-item label="企业名称">
            <span>{{ currentWorkOrder.enterpriseName }}</span>
          </el-form-item>
          <el-form-item label="执法组">
            <el-select v-model="selectedTeamId" placeholder="请选择执法组" style="width: 100%">
              <el-option
                v-for="team in workOrderStore.enforcementTeams"
                :key="team.id"
                :label="`${team.name}（${team.currentTaskCount}/${team.maxTaskCount}）`"
                :value="team.id"
                :disabled="team.currentTaskCount >= team.maxTaskCount"
              />
            </el-select>
          </el-form-item>
        </el-form>
        
        <div class="assign-actions" style="margin-top: 20px; text-align: right;">
          <el-button @click="assignDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmAssign" :disabled="!selectedTeamId">
            确认分配
          </el-button>
        </div>
      </div>
    </el-dialog>
    
    <el-dialog v-model="statusDialogVisible" title="更新状态" width="400px">
      <div v-if="currentWorkOrder" class="status-form">
        <el-form label-width="80px">
          <el-form-item label="当前状态">
            <el-tag :type="getStatusType(currentWorkOrder.status)">
              {{ getStatusText(currentWorkOrder.status) }}
            </el-tag>
          </el-form-item>
          <el-form-item label="目标状态">
            <el-select v-model="selectedStatus" placeholder="请选择状态" style="width: 100%">
              <el-option
                v-for="status in availableStatuses"
                :key="status.value"
                :label="status.label"
                :value="status.value"
              />
            </el-select>
          </el-form-item>
        </el-form>
        
        <div class="status-actions" style="margin-top: 20px; text-align: right;">
          <el-button @click="statusDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmUpdateStatus" :disabled="!selectedStatus">
            确认更新
          </el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { TagProps } from 'element-plus'
import { useWorkOrderStore } from '@/stores/workOrder'
import { mockEnterprises } from '@/mock'
import type { WorkOrder, WorkOrderStatus } from '@/types'

type TagType = NonNullable<TagProps['type']>

const workOrderStore = useWorkOrderStore()

const filterForm = reactive({
  status: '',
  priority: '',
  enterprise: '',
  region: '',
  dateRange: [] as string[]
})

const currentPage = ref(1)
const pageSize = ref(10)

const detailDialogVisible = ref(false)
const assignDialogVisible = ref(false)
const statusDialogVisible = ref(false)
const currentWorkOrder = ref<WorkOrder | null>(null)
const selectedTeamId = ref('')
const selectedStatus = ref<WorkOrderStatus | ''>('')

const enterpriseOptions = computed(() => {
  if (filterForm.region) {
    return mockEnterprises.filter(e => e.region === filterForm.region)
  }
  return mockEnterprises
})

const filteredWorkOrders = computed(() => {
  let list = workOrderStore.workOrderList
  
  if (filterForm.status) {
    list = list.filter(wo => wo.status === filterForm.status)
  }
  
  if (filterForm.priority) {
    list = list.filter(wo => wo.priority === filterForm.priority)
  }
  
  if (filterForm.enterprise) {
    list = list.filter(wo => wo.enterpriseId === filterForm.enterprise)
  }
  
  if (filterForm.region) {
    const regionEnterprises = mockEnterprises.filter(e => e.region === filterForm.region).map(e => e.id)
    list = list.filter(wo => regionEnterprises.includes(wo.enterpriseId))
  }
  
  if (filterForm.dateRange && filterForm.dateRange.length === 2) {
    const startDate = new Date(filterForm.dateRange[0])
    const endDate = new Date(filterForm.dateRange[1])
    endDate.setHours(23, 59, 59, 999)
    list = list.filter(wo => {
      const createDate = new Date(wo.createTime)
      return createDate >= startDate && createDate <= endDate
    })
  }
  
  return list
})

const paginatedWorkOrders = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredWorkOrders.value.slice(start, end)
})

const availableStatuses = computed(() => {
  if (!currentWorkOrder.value) return []
  
  const statusMap: Record<string, { value: WorkOrderStatus; label: string }[]> = {
    'pending': [
      { value: 'inspecting', label: '检查中' }
    ],
    'inspecting': [
      { value: 'evidence-done', label: '取证完成' },
      { value: 'rectifying', label: '整改中' },
      { value: 'closed', label: '已结案' }
    ],
    'evidence-done': [
      { value: 'rectifying', label: '整改中' },
      { value: 'reviewing', label: '审核中' },
      { value: 'closed', label: '已结案' }
    ],
    'rectifying': [
      { value: 'reviewing', label: '审核中' },
      { value: 'closed', label: '已结案' }
    ],
    'reviewing': [
      { value: 'rectifying', label: '整改中' },
      { value: 'closed', label: '已结案' }
    ],
    'closed': []
  }
  
  return statusMap[currentWorkOrder.value.status] || []
})

function getTypeTag(type: string): TagType {
  if (type === 'site-inspection') return 'primary'
  if (type === 'rectification') return 'warning'
  return 'success'
}

function getTypeText(type: string) {
  if (type === 'site-inspection') return '现场检查'
  if (type === 'rectification') return '整改'
  return '核查验收'
}

function getPriorityTag(priority: string): TagType {
  if (priority === 'urgent') return 'danger'
  if (priority === 'high') return 'warning'
  if (priority === 'medium') return 'primary'
  return 'info'
}

function getPriorityText(priority: string) {
  if (priority === 'urgent') return '紧急'
  if (priority === 'high') return '高'
  if (priority === 'medium') return '中'
  return '低'
}

function getStatusType(status: string): TagType {
  if (status === 'pending') return 'warning'
  if (status === 'inspecting') return 'primary'
  if (status === 'evidence-done') return 'info'
  if (status === 'rectifying') return 'warning'
  if (status === 'reviewing') return 'primary'
  return 'success'
}

function getStatusText(status: string) {
  if (status === 'pending') return '待分配'
  if (status === 'inspecting') return '检查中'
  if (status === 'evidence-done') return '取证完成'
  if (status === 'rectifying') return '整改中'
  if (status === 'reviewing') return '审核中'
  return '已结案'
}

function isOverdue(row: any) {
  const workOrder = row as WorkOrder
  if (workOrder.status === 'closed') return false
  const deadline = new Date(workOrder.deadline)
  return new Date() > deadline
}

function handleFilter() {
  currentPage.value = 1
}

function handleReset() {
  filterForm.status = ''
  filterForm.priority = ''
  filterForm.enterprise = ''
  filterForm.region = ''
  filterForm.dateRange = []
  currentPage.value = 1
}

function handleRowClick(row: any) {
  handleDetail(row)
}

function handleDetail(row: any) {
  currentWorkOrder.value = row as WorkOrder
  detailDialogVisible.value = true
}

function handleAssign(row: any) {
  const workOrder = row as WorkOrder
  currentWorkOrder.value = workOrder
  selectedTeamId.value = ''
  
  const autoTeam = workOrderStore.autoAssignWorkOrder(workOrder)
  if (autoTeam) {
    selectedTeamId.value = autoTeam.id
  }
  
  assignDialogVisible.value = true
}

function handleAssignFromDetail() {
  detailDialogVisible.value = false
  if (currentWorkOrder.value) {
    handleAssign(currentWorkOrder.value)
  }
}

function confirmAssign() {
  if (!currentWorkOrder.value || !selectedTeamId.value) return
  
  workOrderStore.assignWorkOrder(currentWorkOrder.value.id, selectedTeamId.value)
  workOrderStore.updateWorkOrderStatus(currentWorkOrder.value.id, 'inspecting')
  
  ElMessage.success('工单分配成功')
  assignDialogVisible.value = false
}

function handleUpdateStatus(row: any) {
  currentWorkOrder.value = row as WorkOrder
  selectedStatus.value = ''
  statusDialogVisible.value = true
}

function handleUpdateStatusFromDetail() {
  detailDialogVisible.value = false
  if (currentWorkOrder.value) {
    handleUpdateStatus(currentWorkOrder.value)
  }
}

function confirmUpdateStatus() {
  if (!currentWorkOrder.value || !selectedStatus.value) return
  
  workOrderStore.updateWorkOrderStatus(currentWorkOrder.value.id, selectedStatus.value)
  ElMessage.success('状态更新成功')
  statusDialogVisible.value = false
}

function handleEscalate(row: any) {
  const workOrder = row as WorkOrder
  ElMessageBox.confirm(
    `确认对工单 ${workOrder.id} 进行升级通知？升级后将通知上级领导。`,
    '升级确认',
    {
      confirmButtonText: '确认升级',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    workOrderStore.escalateWorkOrder(workOrder.id)
    ElMessage.success('工单已升级通知')
  }).catch(() => {})
}

function handleAutoAssignAll() {
  const pendingOrders = workOrderStore.workOrderList.filter(wo => wo.status === 'pending')
  
  if (pendingOrders.length === 0) {
    ElMessage.info('没有待分配的工单')
    return
  }
  
  ElMessageBox.confirm(
    `确认对 ${pendingOrders.length} 个待分配工单执行自动分配？`,
    '自动分配确认',
    {
      confirmButtonText: '确认分配',
      cancelButtonText: '取消',
      type: 'info'
    }
  ).then(() => {
    let successCount = 0
    
    pendingOrders.forEach(wo => {
      const team = workOrderStore.autoAssignWorkOrder(wo)
      if (team) {
        workOrderStore.assignWorkOrder(wo.id, team.id)
        workOrderStore.updateWorkOrderStatus(wo.id, 'inspecting')
        successCount++
      }
    })
    
    if (successCount > 0) {
      ElMessage.success(`成功自动分配 ${successCount} 个工单`)
    } else {
      ElMessage.warning('没有可用的执法组，自动分配失败')
    }
  }).catch(() => {})
}
</script>

<style scoped lang="scss">
.workorders-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.stat-card {
  .stat-content {
    text-align: center;
  }
  
  .stat-num {
    font-size: 32px;
    font-weight: 600;
    margin-bottom: 8px;
  }
  
  .stat-label {
    font-size: 14px;
    color: #999;
  }
  
  .text-warning { color: #faad14; }
  .text-primary { color: #409EFF; }
  .text-info { color: #1890ff; }
  .text-success { color: #52c41a; }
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

.filter-form {
  margin-bottom: 20px;
  padding: 16px;
  background-color: #fafafa;
  border-radius: 4px;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}

.text-danger {
  color: #f5222d;
  font-weight: 600;
}

.text-warning {
  color: #fa8c16;
  font-weight: 600;
}

.text-info {
  color: #1890ff;
  font-weight: 600;
}

.detail-content {
  padding: 10px 0;
}

.assign-form,
.status-form {
  padding: 10px 0;
}
</style>
