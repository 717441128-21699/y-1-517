<template>
  <div class="rectification-page">
    <div class="stats-cards">
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-num text-warning">{{ pendingCount }}</div>
          <div class="stat-label">待审核</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-num text-success">{{ approvedCount }}</div>
          <div class="stat-label">已通过</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-num text-danger">{{ rejectedCount }}</div>
          <div class="stat-label">已驳回</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-num text-primary">{{ totalCount }}</div>
          <div class="stat-label">整改报告总数</div>
        </div>
      </el-card>
    </div>

    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span style="font-weight: 600; font-size: 16px;">整改报告列表</span>
        </div>
      </template>

      <div class="filter-form">
        <el-form :inline="true" :model="filterForm" size="default">
          <el-form-item label="状态">
            <el-select v-model="filterForm.status" placeholder="全部状态" clearable style="width: 140px">
              <el-option label="待审核" value="pending" />
              <el-option label="已通过" value="approved" />
              <el-option label="已驳回" value="rejected" />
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

      <el-table :data="paginatedReports" style="width: 100%" stripe>
        <el-table-column prop="id" label="报告编号" width="120" />
        <el-table-column prop="title" label="报告标题" min-width="200" />
        <el-table-column prop="enterpriseName" label="企业名称" min-width="180">
          <template #default="{ row }">
            {{ getEnterpriseName(row.enterpriseId) }}
          </template>
        </el-table-column>
        <el-table-column prop="workOrderId" label="关联工单" width="120" />
        <el-table-column prop="submitTime" label="提交时间" width="180" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" effect="plain">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="审核人" width="100">
          <template #default="{ row }">
            <span v-if="row.reviewerName">{{ row.reviewerName }}</span>
            <span v-else style="color: #999;">-</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleViewDetail(row)">
              查看详情
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="success"
              link
              size="small"
              @click="handleApprove(row)"
            >
              通过
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="danger"
              link
              size="small"
              @click="handleReject(row)"
            >
              驳回
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="filteredReports.length"
          layout="total, sizes, prev, pager, next, jumper"
        />
      </div>
    </el-card>

    <el-dialog v-model="detailDialogVisible" title="整改报告详情" width="700px">
      <div v-if="currentReport" class="detail-content">
        <el-descriptions :column="2" border size="default">
          <el-descriptions-item label="报告编号">{{ currentReport.id }}</el-descriptions-item>
          <el-descriptions-item label="关联工单">{{ currentReport.workOrderId }}</el-descriptions-item>
          <el-descriptions-item label="企业名称">{{ getEnterpriseName(currentReport.enterpriseId) }}</el-descriptions-item>
          <el-descriptions-item label="提交时间">{{ currentReport.submitTime }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(currentReport.status)">
              {{ getStatusText(currentReport.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="审核人">
            {{ currentReport.reviewerName || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="报告标题" :span="2">{{ currentReport.title }}</el-descriptions-item>
        </el-descriptions>

        <div class="detail-section">
          <div class="section-title">整改内容</div>
          <div class="section-content">{{ currentReport.content }}</div>
        </div>

        <div class="detail-section">
          <div class="section-title">整改措施</div>
          <div class="section-content">
            <ol>
              <li v-for="(measure, index) in currentReport.measures" :key="index">
                {{ measure }}
              </li>
            </ol>
          </div>
        </div>

        <div class="detail-section">
          <div class="section-title">附件列表</div>
          <div class="section-content">
            <div v-if="currentReport.attachments && currentReport.attachments.length > 0">
              <div
                v-for="(file, index) in currentReport.attachments"
                :key="index"
                class="attachment-item"
              >
                <el-icon><Paperclip /></el-icon>
                <span class="attachment-name">{{ file }}</span>
                <el-button type="primary" link size="small">下载</el-button>
              </div>
            </div>
            <span v-else style="color: #999;">暂无附件</span>
          </div>
        </div>

        <div v-if="currentReport.reviewOpinion" class="detail-section">
          <div class="section-title">审核意见</div>
          <div class="section-content">{{ currentReport.reviewOpinion }}</div>
        </div>

        <div class="detail-actions" style="margin-top: 20px; text-align: right;">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
          <el-button
            v-if="currentReport.status === 'pending'"
            type="success"
            @click="handleApproveFromDetail"
          >
            审核通过
          </el-button>
          <el-button
            v-if="currentReport.status === 'pending'"
            type="danger"
            @click="handleRejectFromDetail"
          >
            审核驳回
          </el-button>
        </div>
      </div>
    </el-dialog>

    <el-dialog v-model="reviewDialogVisible" :title="reviewType === 'approve' ? '审核通过' : '审核驳回'" width="500px">
      <div v-if="currentReport" class="review-form">
        <el-form label-width="80px">
          <el-form-item label="报告编号">
            <span>{{ currentReport.id }}</span>
          </el-form-item>
          <el-form-item label="企业名称">
            <span>{{ getEnterpriseName(currentReport.enterpriseId) }}</span>
          </el-form-item>
          <el-form-item :label="reviewType === 'approve' ? '通过意见' : '驳回原因'">
            <el-input
              v-model="reviewOpinion"
              type="textarea"
              :rows="4"
              :placeholder="reviewType === 'approve' ? '请输入通过意见（选填）' : '请输入驳回原因（必填）'"
            />
          </el-form-item>
        </el-form>

        <div class="review-actions" style="margin-top: 20px; text-align: right;">
          <el-button @click="reviewDialogVisible = false">取消</el-button>
          <el-button
            :type="reviewType === 'approve' ? 'success' : 'danger'"
            @click="confirmReview"
            :disabled="!canSubmitReview"
          >
            确认{{ reviewType === 'approve' ? '通过' : '驳回' }}
          </el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import type { TagProps } from 'element-plus'
import { useWorkOrderStore } from '@/stores/workOrder'
import { mockEnterprises } from '@/mock'
import type { RectificationReport } from '@/types'
import { useUserStore } from '@/stores/user'

type TagType = NonNullable<TagProps['type']>

const workOrderStore = useWorkOrderStore()
const userStore = useUserStore()

const filterForm = reactive({
  status: '',
  enterprise: '',
  dateRange: [] as string[]
})

const currentPage = ref(1)
const pageSize = ref(10)

const detailDialogVisible = ref(false)
const reviewDialogVisible = ref(false)
const currentReport = ref<RectificationReport | null>(null)
const reviewType = ref<'approve' | 'reject'>('approve')
const reviewOpinion = ref('')

const enterpriseOptions = computed(() => mockEnterprises)

const pendingCount = computed(() => workOrderStore.rectificationReports.filter(r => r.status === 'pending').length)
const approvedCount = computed(() => workOrderStore.rectificationReports.filter(r => r.status === 'approved').length)
const rejectedCount = computed(() => workOrderStore.rectificationReports.filter(r => r.status === 'rejected').length)
const totalCount = computed(() => workOrderStore.rectificationReports.length)

const filteredReports = computed(() => {
  let list = workOrderStore.rectificationReports

  if (filterForm.status) {
    list = list.filter(r => r.status === filterForm.status)
  }

  if (filterForm.enterprise) {
    list = list.filter(r => r.enterpriseId === filterForm.enterprise)
  }

  if (filterForm.dateRange && filterForm.dateRange.length === 2) {
    const startDate = new Date(filterForm.dateRange[0])
    const endDate = new Date(filterForm.dateRange[1])
    endDate.setHours(23, 59, 59, 999)
    list = list.filter(r => {
      const submitDate = new Date(r.submitTime)
      return submitDate >= startDate && submitDate <= endDate
    })
  }

  return list
})

const paginatedReports = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredReports.value.slice(start, end)
})

const canSubmitReview = computed(() => {
  if (reviewType.value === 'reject') {
    return reviewOpinion.value.trim().length > 0
  }
  return true
})

function getEnterpriseName(enterpriseId: string) {
  const ent = mockEnterprises.find(e => e.id === enterpriseId)
  return ent ? ent.name : enterpriseId
}

function getStatusType(status: string): TagType {
  if (status === 'pending') return 'warning'
  if (status === 'approved') return 'success'
  if (status === 'rejected') return 'danger'
  return 'info'
}

function getStatusText(status: string) {
  if (status === 'pending') return '待审核'
  if (status === 'approved') return '已通过'
  if (status === 'rejected') return '已驳回'
  return status
}

function handleFilter() {
  currentPage.value = 1
}

function handleReset() {
  filterForm.status = ''
  filterForm.enterprise = ''
  filterForm.dateRange = []
  currentPage.value = 1
}

function handleViewDetail(row: any) {
  currentReport.value = row as RectificationReport
  detailDialogVisible.value = true
}

function handleApprove(row: any) {
  currentReport.value = row as RectificationReport
  reviewType.value = 'approve'
  reviewOpinion.value = ''
  reviewDialogVisible.value = true
}

function handleReject(row: any) {
  currentReport.value = row as RectificationReport
  reviewType.value = 'reject'
  reviewOpinion.value = ''
  reviewDialogVisible.value = true
}

function handleApproveFromDetail() {
  detailDialogVisible.value = false
  if (currentReport.value) {
    handleApprove(currentReport.value)
  }
}

function handleRejectFromDetail() {
  detailDialogVisible.value = false
  if (currentReport.value) {
    handleReject(currentReport.value)
  }
}

function confirmReview() {
  if (!currentReport.value) return

  const approved = reviewType.value === 'approve'
  const reviewerId = userStore.currentUser?.id || 'admin001'
  const reviewerName = userStore.currentUser?.realName || '系统管理员'

  workOrderStore.reviewRectificationReport(
    currentReport.value.id,
    approved,
    reviewOpinion.value || (approved ? '整改措施到位，同意通过' : '整改不符合要求，请重新整改'),
    reviewerId,
    reviewerName
  )

  ElMessage.success(approved ? '审核通过成功' : '已驳回整改报告')
  reviewDialogVisible.value = false
}
</script>

<style scoped lang="scss">
.rectification-page {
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
  .text-success { color: #52c41a; }
  .text-danger { color: #f5222d; }
  .text-primary { color: #409EFF; }
}

.table-card {
  .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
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

.detail-content {
  padding: 10px 0;
}

.detail-section {
  margin-top: 20px;

  .section-title {
    font-size: 14px;
    font-weight: 600;
    color: #333;
    margin-bottom: 10px;
    padding-left: 8px;
    border-left: 3px solid #409EFF;
  }

  .section-content {
    padding: 12px;
    background-color: #fafafa;
    border-radius: 4px;
    color: #666;
    line-height: 1.8;

    ol {
      margin: 0;
      padding-left: 20px;
    }
  }
}

.attachment-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 0;
  color: #666;

  .attachment-name {
    flex: 1;
  }
}

.review-form {
  padding: 10px 0;
}
</style>
