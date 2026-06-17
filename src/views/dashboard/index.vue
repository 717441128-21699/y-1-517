<template>
  <div class="dashboard">
    <div class="stats-row">
      <el-card class="stat-card" shadow="hover">
        <div class="stat-content">
          <div class="stat-info">
            <div class="stat-value text-primary">{{ monitorStore.enterpriseList.length }}</div>
            <div class="stat-label">监控企业数</div>
          </div>
          <div class="stat-icon icon-blue">
            <el-icon :size="32"><OfficeBuilding /></el-icon>
          </div>
        </div>
      </el-card>
      
      <el-card class="stat-card" shadow="hover">
        <div class="stat-content">
          <div class="stat-info">
            <div class="stat-value text-warning">{{ monitorStore.overproofCount }}</div>
            <div class="stat-label">超标排放数</div>
          </div>
          <div class="stat-icon icon-orange">
            <el-icon :size="32"><Warning /></el-icon>
          </div>
        </div>
      </el-card>
      
      <el-card class="stat-card" shadow="hover">
        <div class="stat-content">
          <div class="stat-info">
            <div class="stat-value text-danger">{{ monitorStore.severeWarningCount }}</div>
            <div class="stat-label">严重预警数</div>
          </div>
          <div class="stat-icon icon-red">
            <el-icon :size="32"><BellFilled /></el-icon>
          </div>
        </div>
      </el-card>
      
      <el-card class="stat-card" shadow="hover">
        <div class="stat-content">
          <div class="stat-info">
            <div class="stat-value text-success">{{ workOrderStore.closedCount }}</div>
            <div class="stat-label">已结案工单</div>
          </div>
          <div class="stat-icon icon-green">
            <el-icon :size="32"><CircleCheck /></el-icon>
          </div>
        </div>
      </el-card>
    </div>
    
    <div class="content-row">
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <span>实时排放趋势</span>
            <el-radio-group v-model="trendType" size="small">
              <el-radio-button value="wastewater">废水</el-radio-button>
              <el-radio-button value="wastegas">废气</el-radio-button>
            </el-radio-group>
          </div>
        </template>
        <div ref="trendChartRef" class="chart-container"></div>
      </el-card>
      
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <span>区域超标统计</span>
            <span class="sub-text">本月数据</span>
          </div>
        </template>
        <div ref="regionChartRef" class="chart-container"></div>
      </el-card>
    </div>
    
    <div class="content-row">
      <el-card class="table-card">
        <template #header>
          <div class="card-header">
            <span>实时预警信息</span>
            <el-button type="primary" link @click="goToWarnings">查看全部</el-button>
          </div>
        </template>
        <el-table :data="recentWarnings" style="width: 100%" size="default">
          <el-table-column prop="enterpriseName" label="企业名称" min-width="160" />
          <el-table-column prop="indicatorName" label="超标指标" width="120" />
          <el-table-column label="超标倍数" width="100">
            <template #default="{ row }">
              <span :class="getLevelClass((row as Warning).level)">
                {{ (row as Warning).overproofRate.toFixed(1) }}%
              </span>
            </template>
          </el-table-column>
          <el-table-column label="预警级别" width="100">
            <template #default="{ row }">
              <el-tag :type="getLevelTag((row as Warning).level)" size="small">
                {{ getLevelText((row as Warning).level) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="monitorTime" label="监测时间" width="180" />
          <el-table-column label="状态" width="80">
            <template #default="{ row }">
              <el-tag :type="getStatusType((row as Warning).status)" size="small">
                {{ getStatusText((row as Warning).status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="handleWarning(row as Warning)">
                处理
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>
    
    <div class="content-row">
      <el-card class="table-card">
        <template #header>
          <div class="card-header">
            <span>执法工单概览</span>
            <el-button type="primary" link @click="goToWorkOrders">查看全部</el-button>
          </div>
        </template>
        <el-table :data="recentWorkOrders" style="width: 100%" size="default">
          <el-table-column prop="id" label="工单编号" width="120" />
          <el-table-column prop="enterpriseName" label="企业名称" min-width="160" />
          <el-table-column label="优先级" width="90">
            <template #default="{ row }">
              <el-tag :type="getPriorityType((row as WorkOrder).priority)" size="small">
                {{ getPriorityText((row as WorkOrder).priority) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusTag((row as WorkOrder).status)" size="small">
                {{ getWorkOrderStatusText((row as WorkOrder).status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="assigneeName" label="负责人" width="100" />
          <el-table-column prop="createTime" label="创建时间" width="180" />
          <el-table-column label="操作" width="100">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="goToDetail((row as WorkOrder).id)">
                详情
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>
    
    <div class="footer-info">
      <el-tag type="info" effect="plain">
        <el-icon><Timer /></el-icon>
        数据更新时间：{{ monitorStore.lastUpdateTime }}
      </el-tag>
      <el-tag type="success" effect="plain">
        <el-icon><Connection /></el-icon>
        在线设备：{{ monitorStore.enterpriseList.length * 2 }} 台
      </el-tag>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch, nextTick, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { TagProps } from 'element-plus'

type TagType = TagProps['type']
import { useMonitorStore } from '@/stores/monitor'
import { useWorkOrderStore } from '@/stores/workOrder'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import type { Warning, WorkOrder } from '@/types'

const router = useRouter()
const monitorStore = useMonitorStore()
const workOrderStore = useWorkOrderStore()

const trendType = ref('wastewater')
const trendChartRef = ref<HTMLElement>()
const regionChartRef = ref<HTMLElement>()
let trendChart: echarts.ECharts | null = null
let regionChart: echarts.ECharts | null = null
let timer: number | null = null

const recentWarnings = computed<Warning[]>(() => {
  return monitorStore.warningList.slice(0, 5)
})

const recentWorkOrders = computed<WorkOrder[]>(() => {
  return workOrderStore.workOrderList.slice(0, 5)
})

function getLevelClass(level: string) {
  if (level === 'severe') return 'status-severe'
  if (level === 'moderate') return 'status-warning'
  return 'status-warning'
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

function getPriorityType(priority: string): TagType {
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

function getStatusTag(status: string): TagType {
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

function getWorkOrderStatusText(status: string) {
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

function initTrendChart() {
  if (!trendChartRef.value) return
  
  trendChart = echarts.init(trendChartRef.value)
  
  const hours = []
  for (let i = 23; i >= 0; i--) {
    const h = new Date()
    h.setHours(h.getHours() - i)
    hours.push(h.getHours() + ':00')
  }
  
  const data1 = hours.map(() => Math.random() * 60 + 30)
  const data2 = hours.map(() => Math.random() * 40 + 20)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['COD', '氨氮'],
      right: 10
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: hours
    },
    yAxis: {
      type: 'value',
      name: '浓度(mg/L)'
    },
    series: [
      {
        name: 'COD',
        type: 'line',
        smooth: true,
        data: data1,
        lineStyle: { color: '#1890ff' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(24, 144, 255, 0.3)' },
            { offset: 1, color: 'rgba(24, 144, 255, 0.05)' }
          ])
        }
      },
      {
        name: '氨氮',
        type: 'line',
        smooth: true,
        data: data2,
        lineStyle: { color: '#52c41a' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(82, 196, 26, 0.3)' },
            { offset: 1, color: 'rgba(82, 196, 26, 0.05)' }
          ])
        }
      }
    ]
  }
  
  trendChart.setOption(option)
}

function initRegionChart() {
  if (!regionChartRef.value) return
  
  regionChart = echarts.init(regionChartRef.value)
  
  const regions = ['东城区', '西城区', '南城区', '北城区']
  const data = regions.map(() => Math.floor(Math.random() * 30) + 5)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: regions
    },
    yAxis: {
      type: 'value',
      name: '超标次数'
    },
    series: [
      {
        type: 'bar',
        data: data,
        barWidth: '40%',
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#f5222d' },
            { offset: 1, color: '#ffa39e' }
          ]),
          borderRadius: [4, 4, 0, 0]
        }
      }
    ]
  }
  
  regionChart.setOption(option)
}

function goToWarnings() {
  router.push('/warnings')
}

function goToWorkOrders() {
  router.push('/workorders')
}

function goToDetail(id: string) {
  router.push(`/workorders/${id}`)
}

function handleWarning(warning: Warning) {
  ElMessage.info(`正在处理预警：${warning.id}`)
}

function resizeCharts() {
  trendChart?.resize()
  regionChart?.resize()
}

function refreshData() {
  monitorStore.loadMonitorData()
  
  if (trendChart) {
    const option = trendChart.getOption() as any
    if (option.series) {
      option.series.forEach((s: any) => {
        const newData = s.data.slice(1)
        newData.push(Math.random() * 60 + 30)
        s.data = newData
      })
      trendChart.setOption(option)
    }
  }
}

onMounted(() => {
  monitorStore.loadMonitorData()
  monitorStore.loadWarnings()
  
  nextTick(() => {
    initTrendChart()
    initRegionChart()
  })
  
  window.addEventListener('resize', resizeCharts)
  
  timer = window.setInterval(refreshData, 30000)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeCharts)
  if (timer) {
    clearInterval(timer)
  }
  trendChart?.dispose()
  regionChart?.dispose()
})

watch(trendType, () => {
  if (trendChart) {
    const isGas = trendType.value === 'wastegas'
    const names = isGas ? ['SO₂', 'NOx'] : ['COD', '氨氮']
    const colors = isGas ? ['#fa8c16', '#722ed1'] : ['#1890ff', '#52c41a']
    
    const option = trendChart.getOption() as any
    if (option.series) {
      option.series.forEach((s: any, i: number) => {
        s.name = names[i]
        s.lineStyle.color = colors[i]
        s.data = Array(24).fill(0).map(() => Math.random() * (isGas ? 100 : 60) + (isGas ? 50 : 30))
      })
    }
    if (option.legend) {
      option.legend[0].data = names
    }
    trendChart.setOption(option)
  }
})
</script>

<style scoped lang="scss">
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.stat-card {
  .stat-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  
  .stat-value {
    font-size: 28px;
    font-weight: 600;
    margin-bottom: 8px;
  }
  
  .stat-label {
    font-size: 14px;
    color: #999;
  }
  
  .stat-icon {
    width: 60px;
    height: 60px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .icon-blue { background: #e6f7ff; color: #1890ff; }
  .icon-orange { background: #fff7e6; color: #fa8c16; }
  .icon-red { background: #fff1f0; color: #f5222d; }
  .icon-green { background: #f6ffed; color: #52c41a; }
  
  .text-primary { color: #1890ff; }
  .text-warning { color: #fa8c16; }
  .text-danger { color: #f5222d; }
  .text-success { color: #52c41a; }
}

.content-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.chart-card {
  .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-weight: 600;
    
    .sub-text {
      font-size: 12px;
      color: #999;
      font-weight: normal;
    }
  }
  
  .chart-container {
    width: 100%;
    height: 300px;
  }
}

.table-card {
  grid-column: span 2;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 600;
}

.status-severe {
  color: #f5222d;
  font-weight: 600;
}

.status-warning {
  color: #fa8c16;
  font-weight: 600;
}

.footer-info {
  display: flex;
  gap: 20px;
  justify-content: center;
  padding: 10px 0;
}
</style>
