<template>
  <div class="workorder-detail">
    <div class="page-header">
      <div class="header-left">
        <el-button @click="goBack" :icon="ArrowLeft">
          返回
        </el-button>
        <div class="header-title">
          <span class="workorder-id">{{ workOrder?.id }}</span>
          <el-tag :type="getStatusType(workOrder?.status || '')" size="large" effect="light">
            {{ getStatusText(workOrder?.status || '') }}
          </el-tag>
          <el-tag v-if="workOrder?.isEscalated" type="danger" size="large" effect="dark">
            已升级 - 级别{{ workOrder.escalationLevel }}
          </el-tag>
        </div>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="handleStatusUpdate" v-if="canUpdateStatus">
          <el-icon><Refresh /></el-icon>
          更新状态
        </el-button>
        <el-button type="warning" @click="handleAssign" v-if="canAssign">
          <el-icon><User /></el-icon>
          {{ workOrder?.assigneeName ? '转派' : '分配' }}
        </el-button>
        <el-button type="danger" @click="handleEscalate" v-if="canEscalate">
          <el-icon><Warning /></el-icon>
          升级通知
        </el-button>
      </div>
    </div>

    <div class="content-wrapper">
      <div class="main-content">
        <el-card class="info-card">
          <template #header>
            <div class="card-title">
              <el-icon><InfoFilled /></el-icon>
              <span>基本信息</span>
            </div>
          </template>
          <el-descriptions :column="2" border size="default">
            <el-descriptions-item label="企业名称">
              <span class="link-text" @click="goToEnterprise(workOrder?.enterpriseId || '')">
                {{ workOrder?.enterpriseName }}
              </span>
            </el-descriptions-item>
            <el-descriptions-item label="工单类型">
              {{ getTypeText(workOrder?.type || '') }}
            </el-descriptions-item>
            <el-descriptions-item label="优先级">
              <el-tag :type="getPriorityType(workOrder?.priority || '')">
                {{ getPriorityText(workOrder?.priority || '') }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="执法队伍">
              {{ workOrder?.teamName || '暂未分配' }}
            </el-descriptions-item>
            <el-descriptions-item label="负责人">
              {{ workOrder?.assigneeName || '暂未分配' }}
            </el-descriptions-item>
            <el-descriptions-item label="创建时间">
              {{ workOrder?.createTime }}
            </el-descriptions-item>
            <el-descriptions-item label="开始时间">
              {{ workOrder?.startTime || '未开始' }}
            </el-descriptions-item>
            <el-descriptions-item label="截止时间">
              <span :class="{ 'text-danger': isOverdue }">
                {{ workOrder?.deadline }}
                <el-tag v-if="isOverdue" type="danger" size="small" style="margin-left: 8px">已逾期</el-tag>
              </span>
            </el-descriptions-item>
            <el-descriptions-item label="结案时间" v-if="workOrder?.endTime">
              {{ workOrder.endTime }}
            </el-descriptions-item>
          </el-descriptions>
        </el-card>

        <el-card class="info-card">
          <template #header>
            <div class="card-title">
              <el-icon><Document /></el-icon>
              <span>工单描述</span>
            </div>
          </template>
          <div class="description-content">
            {{ workOrder?.description }}
          </div>
        </el-card>

        <el-card class="info-card">
          <template #header>
            <div class="card-title">
              <el-icon><List /></el-icon>
              <span>现场检测要求</span>
            </div>
          </template>
          <div class="requirements-content">
            <div v-for="(req, index) in siteRequirements" :key="index" class="requirement-item">
              <el-icon class="req-icon"><Check /></el-icon>
              <span>{{ req }}</span>
            </div>
          </div>
        </el-card>

        <el-card class="info-card" v-if="workOrder?.penaltySuggestion">
          <template #header>
            <div class="card-title">
              <el-icon><Coin /></el-icon>
              <span>处罚建议</span>
            </div>
          </template>
          <div class="penalty-content">
            <el-alert
              :title="workOrder.penaltySuggestion"
              type="warning"
              :closable="false"
              show-icon
            />
          </div>
        </el-card>

        <el-card class="info-card">
          <template #header>
            <div class="card-title">
              <el-icon><Camera /></el-icon>
              <span>证据材料</span>
              <el-button type="primary" link size="small" @click="evidenceDialogVisible = true" v-if="canUploadEvidence">
                上传证据
              </el-button>
            </div>
          </template>
          <div v-if="evidenceList.length > 0" class="evidence-list">
            <div v-for="item in evidenceList" :key="item.id" class="evidence-item">
              <div class="evidence-icon">
                <el-icon :size="32">
                  <component :is="getEvidenceIcon(item.type)" />
                </el-icon>
              </div>
              <div class="evidence-info">
                <div class="evidence-name">{{ item.name }}</div>
                <div class="evidence-meta">
                  <span>{{ item.uploader }}</span>
                  <span class="meta-sep">|</span>
                  <span>{{ item.uploadTime }}</span>
                </div>
              </div>
              <div class="evidence-actions">
                <el-button type="primary" link size="small">预览</el-button>
                <el-button type="primary" link size="small">下载</el-button>
              </div>
            </div>
          </div>
          <el-empty v-else description="暂无证据材料" :image-size="80" />
        </el-card>

        <el-card class="info-card" v-if="rectificationReport">
          <template #header>
            <div class="card-title">
              <el-icon><DocumentChecked /></el-icon>
              <span>整改报告</span>
              <el-tag :type="getReportStatusType(rectificationReport.status)" size="small">
                {{ getReportStatusText(rectificationReport.status) }}
              </el-tag>
            </div>
          </template>
          <div class="report-content">
            <h4 class="report-title">{{ rectificationReport.title }}</h4>
            <div class="report-meta">
              <span>提交时间：{{ rectificationReport.submitTime }}</span>
            </div>
            <div class="report-section">
              <div class="section-label">整改内容：</div>
              <p>{{ rectificationReport.content }}</p>
            </div>
            <div class="report-section">
              <div class="section-label">整改措施：</div>
              <ul class="measures-list">
                <li v-for="(measure, idx) in rectificationReport.measures" :key="idx">
                  {{ measure }}
                </li>
              </ul>
            </div>
            <div class="report-section" v-if="rectificationReport.attachments.length > 0">
              <div class="section-label">附件：</div>
              <div class="attachments-list">
                <div v-for="(file, idx) in rectificationReport.attachments" :key="idx" class="attachment-item">
                  <el-icon><Paperclip /></el-icon>
                  <span class="link-text">{{ file }}</span>
                </div>
              </div>
            </div>
            <div class="review-section" v-if="rectificationReport.reviewOpinion">
              <el-divider />
              <div class="section-label">审核意见：</div>
              <el-alert
                :title="rectificationReport.reviewOpinion"
                :type="rectificationReport.status === 'approved' ? 'success' : 'error'"
                :closable="false"
                show-icon
              />
              <div class="review-meta">
                审核人：{{ rectificationReport.reviewerName }}
                <span class="meta-sep">|</span>
                审核时间：{{ rectificationReport.reviewTime }}
              </div>
            </div>
          </div>
        </el-card>

        <el-card class="info-card">
          <template #header>
            <div class="card-title">
              <el-icon><History /></el-icon>
              <span>历史违规记录</span>
              <span class="record-count">共 {{ violationRecords.length }} 条</span>
            </div>
          </template>
          <el-table :data="violationRecords" style="width: 100%" size="default" v-if="violationRecords.length > 0">
            <el-table-column prop="type" label="违规类型" width="140" />
            <el-table-column prop="description" label="违规描述" min-width="200" />
            <el-table-column label="处罚类型" width="140">
              <template #default="{ row }">
                {{ row.penaltyType }}
              </template>
            </el-table-column>
            <el-table-column label="处罚金额" width="120">
              <template #default="{ row }">
                <span class="text-danger">¥{{ formatAmount(row.penaltyAmount) }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="occurrenceTime" label="发生时间" width="180" />
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getViolationStatusType(row.status)" size="small">
                  {{ getViolationStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
          <el-empty v-else description="暂无违规记录" :image-size="80" />
        </el-card>
      </div>

      <div class="side-content">
        <el-card class="timeline-card">
          <template #header>
            <div class="card-title">
              <el-icon><Clock /></el-icon>
              <span>状态流转</span>
            </div>
          </template>
          <el-timeline>
            <el-timeline-item
              v-for="(item, index) in statusTimeline"
              :key="index"
              :timestamp="item.time"
              :type="item.type"
              :hollow="!item.done"
              placement="top"
            >
              <div class="timeline-content">
                <div class="timeline-title">{{ item.title }}</div>
                <div class="timeline-desc" v-if="item.description">{{ item.description }}</div>
                <div class="timeline-operator" v-if="item.operator">
                  操作人：{{ item.operator }}
                </div>
              </div>
            </el-timeline-item>
          </el-timeline>
        </el-card>

        <el-card class="enterprise-card">
          <template #header>
            <div class="card-title">
              <el-icon><OfficeBuilding /></el-icon>
              <span>企业信息</span>
            </div>
          </template>
          <div class="enterprise-info" v-if="enterprise">
            <div class="enterprise-name">{{ enterprise.name }}</div>
            <div class="enterprise-detail">
              <div class="detail-item">
                <span class="label">行业：</span>
                <span>{{ enterprise.industry }}</span>
              </div>
              <div class="detail-item">
                <span class="label">区域：</span>
                <span>{{ enterprise.region }}</span>
              </div>
              <div class="detail-item">
                <span class="label">地址：</span>
                <span>{{ enterprise.address }}</span>
              </div>
              <div class="detail-item">
                <span class="label">联系人：</span>
                <span>{{ enterprise.contact }}</span>
              </div>
              <div class="detail-item">
                <span class="label">电话：</span>
                <span>{{ enterprise.phone }}</span>
              </div>
            </div>
            <el-tag :type="getEnterpriseStatusType(enterprise.status)" effect="light" style="margin-top: 12px">
              {{ getEnterpriseStatusText(enterprise.status) }}
            </el-tag>
          </div>
        </el-card>
      </div>
    </div>

    <el-dialog v-model="statusDialogVisible" title="更新工单状态" width="500px">
      <el-form label-width="100px">
        <el-form-item label="当前状态">
          <el-tag :type="getStatusType(workOrder?.status || '')">
            {{ getStatusText(workOrder?.status || '') }}
          </el-tag>
        </el-form-item>
        <el-form-item label="更新为">
          <el-select v-model="selectedStatus" placeholder="请选择目标状态" style="width: 100%">
            <el-option
              v-for="status in availableStatuses"
              :key="status.value"
              :label="status.label"
              :value="status.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="备注说明">
          <el-input
            v-model="statusRemark"
            type="textarea"
            :rows="3"
            placeholder="请输入状态变更说明"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="statusDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmStatusUpdate">确认更新</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="assignDialogVisible" title="分配执法队伍" width="500px">
      <el-form label-width="100px">
        <el-form-item label="执法队伍">
          <el-select v-model="selectedTeamId" placeholder="请选择执法队伍" style="width: 100%" @change="handleTeamChange">
            <el-option
              v-for="team in workOrderStore.enforcementTeams"
              :key="team.id"
              :label="team.name"
              :value="team.id"
              :disabled="team.currentTaskCount >= team.maxTaskCount"
            >
              <span>{{ team.name }}</span>
              <span style="float: right; color: #8492a6; font-size: 13px">
                {{ team.currentTaskCount }}/{{ team.maxTaskCount }}
              </span>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="队伍信息" v-if="selectedTeam">
          <div class="team-info">
            <div>区域：{{ selectedTeam.region }}</div>
            <div>队长：{{ selectedTeam.leader }}</div>
            <div>成员数：{{ selectedTeam.memberCount }} 人</div>
            <div>专长：{{ selectedTeam.skills.join('、') }}</div>
          </div>
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="assignRemark"
            type="textarea"
            :rows="2"
            placeholder="请输入分配备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="assignDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmAssign" :disabled="!selectedTeamId">确认分配</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="evidenceDialogVisible" title="上传证据" width="600px">
      <el-upload
        class="evidence-upload"
        action="#"
        :auto-upload="false"
        :file-list="uploadFileList"
        :on-change="handleFileChange"
        :on-remove="handleFileRemove"
        multiple
        accept="image/*,video/*,.pdf,.doc,.docx"
      >
        <el-button type="primary">
          <el-icon><UploadFilled /></el-icon>
          选择文件
        </el-button>
        <template #tip>
          <div class="el-upload__tip">
            支持图片、视频、PDF、Word文档，单个文件不超过50MB
          </div>
        </template>
      </el-upload>
      <el-form label-width="100px" style="margin-top: 20px">
        <el-form-item label="证据说明">
          <el-input
            v-model="evidenceRemark"
            type="textarea"
            :rows="3"
            placeholder="请输入证据说明"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="evidenceDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmUploadEvidence">确认上传</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="escalateDialogVisible" title="升级工单" width="500px">
      <el-alert
        title="升级工单后，将通知上级领导并提高处理优先级"
        type="warning"
        :closable="false"
        show-icon
        style="margin-bottom: 20px"
      />
      <el-form label-width="100px">
        <el-form-item label="当前级别">
          <span>级别 {{ workOrder?.escalationLevel || 0 }}</span>
        </el-form-item>
        <el-form-item label="升级原因">
          <el-input
            v-model="escalateReason"
            type="textarea"
            :rows="4"
            placeholder="请输入升级原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="escalateDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmEscalate">确认升级</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { TagProps, TimelineItemProps } from 'element-plus'
import { useWorkOrderStore } from '@/stores/workOrder'
import { useMonitorStore } from '@/stores/monitor'
import type { WorkOrder, ViolationRecord, RectificationReport, EnforcementTeam, Evidence, Enterprise } from '@/types'

type TagType = NonNullable<TagProps['type']>
type TimelineType = NonNullable<TimelineItemProps['type']>
import {
  ArrowLeft,
  Refresh,
  User,
  Warning,
  InfoFilled,
  Document,
  List,
  Check,
  Coin,
  Camera,
  DocumentChecked,
  Paperclip,
  Clock,
  OfficeBuilding,
  UploadFilled,
  Picture,
  VideoCamera,
  Files
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const workOrderStore = useWorkOrderStore()
const monitorStore = useMonitorStore()

const workOrderId = computed(() => route.params.id as string)
const workOrder = ref<WorkOrder | null>(null)
const violationRecords = ref<ViolationRecord[]>([])
const rectificationReport = ref<RectificationReport | null>(null)
const enterprise = ref<Enterprise | null>(null)

const statusDialogVisible = ref(false)
const assignDialogVisible = ref(false)
const evidenceDialogVisible = ref(false)
const escalateDialogVisible = ref(false)

const selectedStatus = ref('')
const statusRemark = ref('')

const selectedTeamId = ref('')
const assignRemark = ref('')

const uploadFileList = ref<any[]>([])
const evidenceRemark = ref('')

const escalateReason = ref('')

const evidenceList = computed<Evidence[]>(() => {
  return workOrder.value?.evidenceList || []
})

const siteRequirements = computed(() => {
  if (!workOrder.value?.siteRequirements) return []
  return workOrder.value.siteRequirements.split('\n').filter(line => line.trim())
})

const isOverdue = computed(() => {
  if (!workOrder.value?.deadline || workOrder.value.status === 'closed') return false
  return new Date(workOrder.value.deadline) < new Date()
})

const canUpdateStatus = computed(() => {
  return workOrder.value && workOrder.value.status !== 'closed'
})

const canAssign = computed(() => {
  return workOrder.value &&
    (workOrder.value.status === 'pending' || workOrder.value.status === 'inspecting')
})

const canEscalate = computed(() => {
  return workOrder.value &&
    !workOrder.value.isEscalated &&
    workOrder.value.status !== 'closed'
})

const canUploadEvidence = computed(() => {
  return workOrder.value &&
    (workOrder.value.status === 'inspecting' || workOrder.value.status === 'evidence-done')
})

const availableStatuses = computed(() => {
  const statusList = [
    { value: 'pending', label: '待分配' },
    { value: 'inspecting', label: '检查中' },
    { value: 'evidence-done', label: '取证完成' },
    { value: 'rectifying', label: '整改中' },
    { value: 'reviewing', label: '审核中' },
    { value: 'closed', label: '已结案' }
  ]
  
  if (!workOrder.value) return []
  
  const currentIndex = statusList.findIndex(s => s.value === workOrder.value?.status)
  return statusList.slice(currentIndex + 1)
})

const selectedTeam = computed<EnforcementTeam | undefined>(() => {
  if (!selectedTeamId.value) return undefined
  return workOrderStore.enforcementTeams.find(t => t.id === selectedTeamId.value)
})

const statusTimeline = computed(() => {
  if (!workOrder.value) return []
  
  const wo = workOrder.value
  const timeline: { title: string; time: string; type: TimelineType; done: boolean; description?: string; operator?: string }[] = []
  
  timeline.push({
    title: '工单创建',
    time: wo.createTime,
    type: 'primary',
    done: true,
    operator: '系统'
  })
  
  if (wo.assigneeName) {
    timeline.push({
      title: '工单分配',
      time: wo.startTime || wo.createTime,
      type: 'success',
      done: true,
      operator: wo.assigneeName,
      description: `分配给 ${wo.teamName || ''}`
    })
  }
  
  if (wo.status === 'inspecting' || ['evidence-done', 'rectifying', 'reviewing', 'closed'].includes(wo.status)) {
    timeline.push({
      title: '开始检查',
      time: wo.startTime || wo.createTime,
      type: 'primary',
      done: true,
      operator: wo.assigneeName
    })
  }
  
  if (['evidence-done', 'rectifying', 'reviewing', 'closed'].includes(wo.status)) {
    timeline.push({
      title: '取证完成',
      time: '待补充',
      type: 'info',
      done: true,
      operator: wo.assigneeName
    })
  }
  
  if (['rectifying', 'reviewing', 'closed'].includes(wo.status)) {
    timeline.push({
      title: '整改中',
      time: '待补充',
      type: 'warning',
      done: true,
      description: '企业提交整改报告'
    })
  }
  
  if (['reviewing', 'closed'].includes(wo.status)) {
    timeline.push({
      title: '审核中',
      time: '待补充',
      type: 'primary',
      done: true,
      description: '执法部门审核整改报告'
    })
  }
  
  if (wo.status === 'closed') {
    timeline.push({
      title: '已结案',
      time: wo.endTime || '',
      type: 'success',
      done: true,
      description: '工单已完成处理'
    })
  }
  
  const statusOrder = ['pending', 'inspecting', 'evidence-done', 'rectifying', 'reviewing', 'closed']
  const currentIndex = statusOrder.indexOf(wo.status)
  
  for (let i = currentIndex + 1; i < statusOrder.length; i++) {
    const statusText = getStatusText(statusOrder[i])
    timeline.push({
      title: statusText,
      time: '待完成',
      type: 'info',
      done: false
    })
  }
  
  return timeline
})

function getStatusType(status: string): TagType {
  const map: Record<string, TagType> = {
    pending: 'warning',
    inspecting: 'primary',
    'evidence-done': 'info',
    rectifying: 'warning',
    reviewing: 'primary',
    closed: 'success'
  }
  return map[status] || 'info'
}

function getStatusText(status: string) {
  const map: Record<string, string> = {
    pending: '待分配',
    inspecting: '检查中',
    'evidence-done': '取证完成',
    rectifying: '整改中',
    reviewing: '审核中',
    closed: '已结案'
  }
  return map[status] || status
}

function getTypeText(type: string) {
  const map: Record<string, string> = {
    'site-inspection': '现场检查',
    'rectification': '整改核查',
    'verification': '核查验收'
  }
  return map[type] || type
}

function getPriorityType(priority: string): TagType {
  const map: Record<string, TagType> = {
    low: 'info',
    medium: 'primary',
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

function getViolationStatusType(status: string): TagType {
  const map: Record<string, TagType> = {
    pending: 'warning',
    processed: 'primary',
    rectified: 'success'
  }
  return map[status] || 'info'
}

function getViolationStatusText(status: string) {
  const map: Record<string, string> = {
    pending: '待处理',
    processed: '已处理',
    rectified: '已整改'
  }
  return map[status] || status
}

function getReportStatusType(status: string): TagType {
  const map: Record<string, TagType> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return map[status] || 'info'
}

function getReportStatusText(status: string) {
  const map: Record<string, string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已驳回'
  }
  return map[status] || status
}

function getEnterpriseStatusType(status: string): TagType {
  const map: Record<string, TagType> = {
    normal: 'success',
    warning: 'warning',
    violation: 'danger',
    rectification: 'primary'
  }
  return map[status] || 'info'
}

function getEnterpriseStatusText(status: string) {
  const map: Record<string, string> = {
    normal: '正常',
    warning: '预警',
    violation: '超标',
    rectification: '整改中'
  }
  return map[status] || status
}

function getEvidenceIcon(type: string) {
  const map: Record<string, any> = {
    photo: Picture,
    video: VideoCamera,
    document: Files
  }
  return map[type] || Files
}

function formatAmount(amount: number) {
  return amount.toLocaleString('zh-CN')
}

function goBack() {
  router.back()
}

function goToEnterprise(enterpriseId: string) {
  router.push(`/enterprises/${enterpriseId}`)
}

function handleStatusUpdate() {
  selectedStatus.value = ''
  statusRemark.value = ''
  statusDialogVisible.value = true
}

function confirmStatusUpdate() {
  if (!selectedStatus.value || !workOrder.value) return
  
  workOrderStore.updateWorkOrderStatus(workOrder.value.id, selectedStatus.value as any)
  workOrder.value = workOrderStore.getWorkOrder(workOrder.value.id) || null
  
  ElMessage.success('状态更新成功')
  statusDialogVisible.value = false
}

function handleAssign() {
  selectedTeamId.value = workOrder.value?.teamId || ''
  assignRemark.value = ''
  assignDialogVisible.value = true
}

function handleTeamChange() {
}

function confirmAssign() {
  if (!selectedTeamId.value || !workOrder.value) return
  
  workOrderStore.assignWorkOrder(workOrder.value.id, selectedTeamId.value)
  workOrder.value = workOrderStore.getWorkOrder(workOrder.value.id) || null
  
  ElMessage.success('分配成功')
  assignDialogVisible.value = false
}

function handleFileChange(file: any, fileList: any[]) {
  uploadFileList.value = fileList
}

function handleFileRemove(file: any, fileList: any[]) {
  uploadFileList.value = fileList
}

function confirmUploadEvidence() {
  if (uploadFileList.value.length === 0) {
    ElMessage.warning('请选择要上传的文件')
    return
  }
  
  ElMessage.success(`成功上传 ${uploadFileList.value.length} 个证据文件`)
  evidenceDialogVisible.value = false
  uploadFileList.value = []
  evidenceRemark.value = ''
}

function handleEscalate() {
  escalateReason.value = ''
  escalateDialogVisible.value = true
}

function confirmEscalate() {
  if (!escalateReason.value) {
    ElMessage.warning('请输入升级原因')
    return
  }
  
  if (!workOrder.value) return
  
  workOrderStore.escalateWorkOrder(workOrder.value.id)
  workOrder.value = workOrderStore.getWorkOrder(workOrder.value.id) || null
  
  ElMessage.success('工单已升级，已通知上级领导')
  escalateDialogVisible.value = false
}

function loadWorkOrder() {
  const id = workOrderId.value
  const wo = workOrderStore.getWorkOrder(id)
  
  if (wo) {
    workOrder.value = wo
    violationRecords.value = workOrderStore.getEnterpriseViolations(wo.enterpriseId)
    rectificationReport.value = workOrderStore.rectificationReports.find(r => r.workOrderId === id) || null
    enterprise.value = monitorStore.enterpriseList.find(e => e.id === wo.enterpriseId) || null
  }
}

onMounted(() => {
  loadWorkOrder()
})
</script>

<style scoped lang="scss">
.workorder-detail {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);

  .header-left {
    display: flex;
    align-items: center;
    gap: 16px;

    .header-title {
      display: flex;
      align-items: center;
      gap: 12px;

      .workorder-id {
        font-size: 18px;
        font-weight: 600;
        color: #303133;
      }
    }
  }

  .header-right {
    display: flex;
    gap: 12px;
  }
}

.content-wrapper {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 20px;
}

.main-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.side-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.info-card {
  .card-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
    font-size: 15px;

    .record-count {
      margin-left: 8px;
      font-size: 12px;
      color: #999;
      font-weight: normal;
    }

    .el-button {
      margin-left: auto;
    }
  }
}

.description-content {
  line-height: 1.8;
  color: #606266;
  padding: 8px 0;
}

.requirements-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 8px 0;

  .requirement-item {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    line-height: 1.6;
    color: #606266;

    .req-icon {
      color: #67c23a;
      margin-top: 3px;
    }
  }
}

.penalty-content {
  padding: 8px 0;
}

.evidence-list {
  display: flex;
  flex-direction: column;
  gap: 12px;

  .evidence-item {
    display: flex;
    align-items: center;
    padding: 12px;
    background: #f5f7fa;
    border-radius: 8px;
    gap: 12px;

    .evidence-icon {
      width: 48px;
      height: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #fff;
      border-radius: 6px;
      color: #409eff;
    }

    .evidence-info {
      flex: 1;

      .evidence-name {
        font-weight: 500;
        color: #303133;
        margin-bottom: 4px;
      }

      .evidence-meta {
        font-size: 12px;
        color: #909399;

        .meta-sep {
          margin: 0 8px;
          color: #dcdfe6;
        }
      }
    }

    .evidence-actions {
      display: flex;
      gap: 8px;
    }
  }
}

.report-content {
  .report-title {
    font-size: 16px;
    font-weight: 600;
    color: #303133;
    margin: 0 0 12px 0;
  }

  .report-meta {
    font-size: 13px;
    color: #909399;
    margin-bottom: 16px;
  }

  .report-section {
    margin-bottom: 16px;

    .section-label {
      font-weight: 500;
      color: #606266;
      margin-bottom: 8px;
    }

    p {
      line-height: 1.8;
      color: #606266;
      margin: 0;
    }

    .measures-list {
      margin: 0;
      padding-left: 20px;

      li {
        line-height: 2;
        color: #606266;
      }
    }

    .attachments-list {
      display: flex;
      flex-direction: column;
      gap: 8px;

      .attachment-item {
        display: flex;
        align-items: center;
        gap: 6px;
        color: #909399;
        font-size: 13px;

        .link-text {
          color: #409eff;
          cursor: pointer;

          &:hover {
            text-decoration: underline;
          }
        }
      }
    }
  }

  .review-section {
    .review-meta {
      margin-top: 12px;
      font-size: 12px;
      color: #909399;
      text-align: right;

      .meta-sep {
        margin: 0 8px;
        color: #dcdfe6;
      }
    }
  }
}

.timeline-card {
  .card-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
    font-size: 15px;
  }

  :deep(.el-timeline-item__timestamp) {
    font-size: 12px;
  }

  .timeline-content {
    .timeline-title {
      font-weight: 500;
      font-size: 14px;
      color: #303133;
      margin-bottom: 4px;
    }

    .timeline-desc {
      font-size: 12px;
      color: #909399;
      margin-bottom: 4px;
    }

    .timeline-operator {
      font-size: 12px;
      color: #c0c4cc;
    }
  }
}

.enterprise-card {
  .card-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
    font-size: 15px;
  }

  .enterprise-info {
    .enterprise-name {
      font-size: 16px;
      font-weight: 600;
      color: #303133;
      margin-bottom: 16px;
    }

    .enterprise-detail {
      display: flex;
      flex-direction: column;
      gap: 10px;

      .detail-item {
        font-size: 13px;
        color: #606266;

        .label {
          color: #909399;
          margin-right: 8px;
        }
      }
    }
  }
}

.link-text {
  color: #409eff;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
}

.text-danger {
  color: #f5222d;
  font-weight: 500;
}

.evidence-upload {
  :deep(.el-upload) {
    display: block;
  }
}

.team-info {
  padding: 12px;
  background: #f5f7fa;
  border-radius: 6px;
  font-size: 13px;
  color: #606266;
  line-height: 2;
}
</style>
