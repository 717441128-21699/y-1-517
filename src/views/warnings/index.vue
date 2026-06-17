<template>
  <div class="warnings-page">
    <div class="stats-cards">
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-num text-warning">{{ pendingCount }}</div>
          <div class="stat-label">待处理预警</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-num text-danger">{{ severeCount }}</div>
          <div class="stat-label">严重超标</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-num text-info">{{ processingCount }}</div>
          <div class="stat-label">处理中</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-num text-success">{{ resolvedCount }}</div>
          <div class="stat-label">已解决</div>
        </div>
      </el-card>
    </div>
    
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span style="font-weight: 600; font-size: 16px;">超标预警列表</span>
          <div class="header-actions">
            <el-radio-group v-model="statusFilter" size="default" @change="handleFilter">
              <el-radio-button value="all">全部</el-radio-button>
              <el-radio-button value="pending">待处理</el-radio-button>
              <el-radio-button value="processing">处理中</el-radio-button>
              <el-radio-button value="resolved">已解决</el-radio-button>
            </el-radio-group>
            <el-select v-model="levelFilter" placeholder="预警级别" clearable style="width: 120px; margin-left: 12px">
              <el-option label="轻度" value="mild" />
              <el-option label="中度" value="moderate" />
              <el-option label="严重" value="severe" />
            </el-select>
            <el-button type="primary" @click="handleBatchGenerate" style="margin-left: 12px">
              <el-icon><DocumentAdd /></el-icon>批量生成工单
            </el-button>
          </div>
        </div>
      </template>
      
      <el-table :data="filteredWarnings" style="width: 100%" stripe @row-click="handleRowClick">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="预警编号" width="100" />
        <el-table-column prop="enterpriseName" label="企业名称" min-width="180" />
        <el-table-column prop="indicatorName" label="超标指标" width="120" />
        <el-table-column label="超标倍数" width="120">
          <template #default="{ row }">
            <span :class="getLevelClass((row as Warning).level)">
              {{ (row as Warning).overproofRate.toFixed(1) }}%
            </span>
          </template>
        </el-table-column>
        <el-table-column label="预警级别" width="100">
          <template #default="{ row }">
            <el-tag :type="getLevelTag((row as Warning).level)" effect="light">
              {{ getLevelText((row as Warning).level) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="monitorTime" label="监测时间" width="180" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType((row as Warning).status)" effect="plain">
              {{ getStatusText((row as Warning).status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="关联工单" width="120">
          <template #default="{ row }">
            <span v-if="(row as Warning).workOrderId" class="link-text" @click.stop="goToWorkOrder((row as Warning).workOrderId!)">
              {{ (row as Warning).workOrderId }}
            </span>
            <span v-else style="color: #999;">未生成</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click.stop="handleGenerate(row as Warning)" v-if="!(row as Warning).workOrderId">
              生成工单
            </el-button>
            <el-button type="success" link size="small" @click.stop="handleResolve(row as Warning)" v-if="(row as Warning).status !== 'resolved'">
              标记已处理
            </el-button>
            <el-button type="info" link size="small" @click.stop="handleDetail(row as Warning)">
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="filteredWarnings.length"
          layout="total, sizes, prev, pager, next, jumper"
        />
      </div>
    </el-card>
    
    <el-dialog v-model="detailDialogVisible" title="预警详情" width="600px">
      <div v-if="currentWarning" class="detail-content">
        <el-descriptions :column="2" border size="default">
          <el-descriptions-item label="预警编号">{{ currentWarning.id }}</el-descriptions-item>
          <el-descriptions-item label="预警级别">
            <el-tag :type="getLevelTag(currentWarning.level)">
              {{ getLevelText(currentWarning.level) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="企业名称">{{ currentWarning.enterpriseName }}</el-descriptions-item>
          <el-descriptions-item label="监测设备">{{ currentWarning.deviceId }}</el-descriptions-item>
          <el-descriptions-item label="超标指标">{{ currentWarning.indicatorName }}</el-descriptions-item>
          <el-descriptions-item label="超标率">
            <span :class="getLevelClass(currentWarning.level)">
              {{ currentWarning.overproofRate.toFixed(1) }}%
            </span>
          </el-descriptions-item>
          <el-descriptions-item label="监测时间" :span="2">{{ currentWarning.monitorTime }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(currentWarning.status)">
              {{ getStatusText(currentWarning.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ currentWarning.createTime }}</el-descriptions-item>
        </el-descriptions>
        
        <div class="detail-actions" style="margin-top: 20px; text-align: right;">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
          <el-button type="primary" @click="handleGenerate(currentWarning)" v-if="!currentWarning.workOrderId">
            生成执法工单
          </el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { TagProps } from 'element-plus'

type TagType = TagProps['type']
import { useMonitorStore } from '@/stores/monitor'
import { useWorkOrderStore } from '@/stores/workOrder'
import type { Warning } from '@/types'

const router = useRouter()
const monitorStore = useMonitorStore()
const workOrderStore = useWorkOrderStore()

const statusFilter = ref('all')
const levelFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(20)
const detailDialogVisible = ref(false)
const currentWarning = ref<Warning | null>(null)

const pendingCount = computed(() => monitorStore.warningList.filter(w => w.status === 'pending').length)
const processingCount = computed(() => monitorStore.warningList.filter(w => w.status === 'processing').length)
const resolvedCount = computed(() => monitorStore.warningList.filter(w => w.status === 'resolved').length)
const severeCount = computed(() => monitorStore.warningList.filter(w => w.level === 'severe' && w.status !== 'resolved').length)

const filteredWarnings = computed<Warning[]>(() => {
  let list = monitorStore.warningList
  
  if (statusFilter.value !== 'all') {
    list = list.filter(w => w.status === statusFilter.value)
  }
  
  if (levelFilter.value) {
    list = list.filter(w => w.level === levelFilter.value)
  }
  
  return list
})

function getLevelClass(level: string) {
  if (level === 'severe') return 'text-danger'
  if (level === 'moderate') return 'text-warning'
  return 'text-info'
}

function getLevelTag(level: string): TagType {
  if (level === 'severe') return 'danger'
  if (level === 'moderate') return 'warning'
  return 'success'
}

function getLevelText(level: string) {
  if (level === 'severe') return '严重'
  if (level === 'moderate') return '中度'
  return '轻度'
}

function getStatusType(status: string): TagType {
  if (status === 'pending') return 'warning'
  if (status === 'processing') return 'primary'
  return 'success'
}

function getStatusText(status: string) {
  if (status === 'pending') return '待处理'
  if (status === 'processing') return '处理中'
  return '已解决'
}

function handleFilter() {
  currentPage.value = 1
}

function handleRowClick(row: any) {
  handleDetail(row as Warning)
}

function handleDetail(row: Warning) {
  currentWarning.value = row
  detailDialogVisible.value = true
}

function handleGenerate(warning: Warning) {
  ElMessageBox.confirm(
    `确认对预警 ${warning.id} 生成执法工单？`,
    '生成工单确认',
    {
      confirmButtonText: '确认生成',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const priority = warning.level === 'severe' ? 'urgent' : warning.level === 'moderate' ? 'high' : 'medium'
    
    const newWorkOrder = workOrderStore.createWorkOrder({
      warningId: warning.id,
      enterpriseId: warning.enterpriseId,
      enterpriseName: warning.enterpriseName,
      type: 'site-inspection',
      priority,
      status: 'pending',
      description: `${warning.indicatorName}超标${warning.overproofRate.toFixed(1)}%，需现场检查核实`,
      siteRequirements: `1. 现场核实${warning.indicatorName}排放情况\n2. 检查污染治理设施运行状况\n3. 采集样品送检\n4. 制作现场检查笔录`,
      penaltySuggestion: '根据超标情况，依据相关法律法规提出处罚建议',
      violationRecords: [],
      createTime: new Date().toLocaleString('zh-CN'),
      deadline: getDeadline(priority),
      escalationLevel: 0,
      isEscalated: false
    })
    
    warning.status = 'processing'
    warning.workOrderId = newWorkOrder.id
    
    const autoAssigned = workOrderStore.autoAssignWorkOrder(newWorkOrder)
    if (autoAssigned) {
      workOrderStore.assignWorkOrder(newWorkOrder.id, autoAssigned.id)
      ElMessage.success(`工单已生成并自动分配给${autoAssigned.name}`)
    } else {
      ElMessage.success('工单已生成，请手动分配执法组')
    }
    
    detailDialogVisible.value = false
  }).catch(() => {})
}

function getDeadline(priority: string) {
  const now = new Date()
  const hours = priority === 'urgent' ? 4 : priority === 'high' ? 24 : priority === 'medium' ? 48 : 72
  now.setHours(now.getHours() + hours)
  return now.toLocaleString('zh-CN')
}

function handleResolve(row: Warning) {
  ElMessageBox.confirm(
    '确认标记该预警为已解决？',
    '确认操作',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'info'
    }
  ).then(() => {
    monitorStore.resolveWarning(row.id)
    ElMessage.success('已标记为已解决')
  }).catch(() => {})
}

function handleBatchGenerate() {
  ElMessage.info('批量生成工单功能开发中')
}

function goToWorkOrder(workOrderId: string) {
  router.push(`/workorders/${workOrderId}`)
}
</script>

<style scoped lang="scss">
.warnings-page {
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
  .text-danger { color: #f5222d; }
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

.link-text {
  color: #409EFF;
  cursor: pointer;
  
  &:hover {
    text-decoration: underline;
  }
}

.detail-content {
  padding: 10px 0;
}
</style>
