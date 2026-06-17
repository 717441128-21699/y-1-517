<template>
  <div class="enterprises-page">
    <div class="filter-bar">
      <el-form :inline="true" :model="filterForm" size="default">
        <el-form-item label="区域">
          <el-select v-model="filterForm.region" placeholder="全部区域" clearable style="width: 140px">
            <el-option label="东城区" value="东城区" />
            <el-option label="西城区" value="西城区" />
            <el-option label="南城区" value="南城区" />
            <el-option label="北城区" value="北城区" />
          </el-select>
        </el-form-item>
        <el-form-item label="行业">
          <el-select v-model="filterForm.industry" placeholder="全部行业" clearable style="width: 140px">
            <el-option label="化工" value="化工" />
            <el-option label="钢铁" value="钢铁" />
            <el-option label="造纸" value="造纸" />
            <el-option label="电力" value="电力" />
            <el-option label="印染" value="印染" />
            <el-option label="建材" value="建材" />
            <el-option label="制药" value="制药" />
            <el-option label="电镀" value="电镀" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filterForm.status" placeholder="全部状态" clearable style="width: 140px">
            <el-option label="正常" value="normal" />
            <el-option label="预警" value="warning" />
            <el-option label="超标" value="violation" />
            <el-option label="整改中" value="rectification" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input v-model="filterForm.keyword" placeholder="请输入企业名称" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>查询
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span style="font-weight: 600; font-size: 16px;">企业管理列表</span>
          <div class="header-actions">
            <el-button type="primary">
              <el-icon><Plus /></el-icon>新增企业
            </el-button>
          </div>
        </div>
      </template>
      
      <el-table :data="filteredEnterprises" style="width: 100%" stripe @row-click="handleRowClick">
        <el-table-column prop="name" label="企业名称" min-width="200" />
        <el-table-column prop="industry" label="行业" width="100" />
        <el-table-column prop="region" label="区域" width="100" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType((row as Enterprise).status)" effect="light">
              {{ getStatusText((row as Enterprise).status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="contact" label="联系人" width="100" />
        <el-table-column prop="phone" label="联系电话" width="140" />
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click.stop="handleDetail(row as Enterprise)">
              查看详情
            </el-button>
            <el-button type="success" link size="small" @click.stop="handleMonitor(row as Enterprise)">
              监测数据
            </el-button>
            <el-button type="info" link size="small" @click.stop="handleHistory(row as Enterprise)">
              历史记录
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="filteredEnterprises.length"
          layout="total, sizes, prev, pager, next, jumper"
        />
      </div>
    </el-card>
    
    <el-dialog v-model="detailDialogVisible" title="企业详情" width="700px">
      <div v-if="currentEnterprise" class="detail-content">
        <el-descriptions title="基本信息" :column="2" border size="default">
          <el-descriptions-item label="企业名称" :span="2">{{ currentEnterprise.name }}</el-descriptions-item>
          <el-descriptions-item label="所属行业">{{ currentEnterprise.industry }}</el-descriptions-item>
          <el-descriptions-item label="所在区域">{{ currentEnterprise.region }}</el-descriptions-item>
          <el-descriptions-item label="详细地址" :span="2">{{ currentEnterprise.address }}</el-descriptions-item>
          <el-descriptions-item label="联系人">{{ currentEnterprise.contact }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ currentEnterprise.phone }}</el-descriptions-item>
          <el-descriptions-item label="企业状态">
            <el-tag :type="getStatusType(currentEnterprise.status)">
              {{ getStatusText(currentEnterprise.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="经纬度">
            {{ currentEnterprise.longitude }}, {{ currentEnterprise.latitude }}
          </el-descriptions-item>
        </el-descriptions>
        
        <el-descriptions title="监测设备" :column="1" border size="default" style="margin-top: 20px">
          <el-descriptions-item label="废水在线监测仪">
            <el-tag type="success" effect="plain">运行中</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="废气在线监测仪">
            <el-tag type="success" effect="plain">运行中</el-tag>
          </el-descriptions-item>
        </el-descriptions>
        
        <div class="detail-actions" style="margin-top: 20px; text-align: right;">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
          <el-button type="primary" @click="handleEdit(currentEnterprise)">编辑信息</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { TagProps } from 'element-plus'

type TagType = TagProps['type']
import { useMonitorStore } from '@/stores/monitor'
import type { Enterprise } from '@/types'

const router = useRouter()
const monitorStore = useMonitorStore()

const filterForm = reactive({
  region: '',
  industry: '',
  status: '',
  keyword: ''
})

const currentPage = ref(1)
const pageSize = ref(10)
const detailDialogVisible = ref(false)
const currentEnterprise = ref<Enterprise | null>(null)

const filteredEnterprises = computed<Enterprise[]>(() => {
  let list = monitorStore.enterpriseList
  
  if (filterForm.region) {
    list = list.filter(e => e.region === filterForm.region)
  }
  if (filterForm.industry) {
    list = list.filter(e => e.industry === filterForm.industry)
  }
  if (filterForm.status) {
    list = list.filter(e => e.status === filterForm.status)
  }
  if (filterForm.keyword) {
    list = list.filter(e => e.name.includes(filterForm.keyword))
  }
  
  return list
})

function getStatusType(status: string): TagType {
  const map: Record<string, TagType> = {
    normal: 'success',
    warning: 'warning',
    violation: 'danger',
    rectification: 'info'
  }
  return map[status] || 'info'
}

function getStatusText(status: string) {
  const map: Record<string, string> = {
    normal: '正常',
    warning: '预警',
    violation: '超标',
    rectification: '整改中'
  }
  return map[status] || status
}

function handleSearch() {
  currentPage.value = 1
  ElMessage.success('查询完成')
}

function handleReset() {
  filterForm.region = ''
  filterForm.industry = ''
  filterForm.status = ''
  filterForm.keyword = ''
  currentPage.value = 1
}

function handleRowClick(row: any) {
  handleDetail(row as Enterprise)
}

function handleDetail(row: Enterprise) {
  currentEnterprise.value = row
  detailDialogVisible.value = true
}

function handleMonitor(row: Enterprise) {
  router.push({ path: '/monitor', query: { enterpriseId: row.id } })
}

function handleHistory(row: Enterprise) {
  ElMessage.info(`查看 ${row.name} 的历史记录`)
}

function handleEdit(row: Enterprise) {
  ElMessage.info(`编辑 ${row.name} 的信息`)
}
</script>

<style scoped lang="scss">
.enterprises-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.filter-bar {
  background: #fff;
  padding: 16px 20px;
  border-radius: 8px;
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
</style>
