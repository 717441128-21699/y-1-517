<template>
  <div class="statistics-page">
    <div class="filter-bar">
      <el-form :inline="true" :model="filterForm" size="default">
        <el-form-item label="统计维度">
          <el-radio-group v-model="dimension" size="default">
            <el-radio-button value="region">按区域</el-radio-button>
            <el-radio-button value="industry">按行业</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="月份">
          <el-date-picker
            v-model="filterForm.month"
            type="month"
            placeholder="选择月份"
            value-format="YYYY-MM"
            style="width: 160px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">
            <el-icon><Search /></el-icon>查询
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>重置
          </el-button>
        </el-form-item>
        <el-form-item style="margin-left: auto;">
          <el-button type="success" @click="handleExportPdf">
            <el-icon><Document /></el-icon>导出月度报告
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="stats-cards">
      <el-card class="stat-card" shadow="hover">
        <div class="stat-content">
          <div class="stat-info">
            <div class="stat-value text-danger">{{ totalOverproof }}</div>
            <div class="stat-label">超标总次数</div>
          </div>
          <div class="stat-icon icon-red">
            <el-icon :size="28"><Warning /></el-icon>
          </div>
        </div>
      </el-card>

      <el-card class="stat-card" shadow="hover">
        <div class="stat-content">
          <div class="stat-info">
            <div class="stat-value text-warning">{{ totalWorkOrders }}</div>
            <div class="stat-label">工单总数</div>
          </div>
          <div class="stat-icon icon-orange">
            <el-icon :size="28"><Document /></el-icon>
          </div>
        </div>
      </el-card>

      <el-card class="stat-card" shadow="hover">
        <div class="stat-content">
          <div class="stat-info">
            <div class="stat-value text-primary">¥{{ formatAmount(totalPenalty) }}</div>
            <div class="stat-label">罚款总金额</div>
          </div>
          <div class="stat-icon icon-blue">
            <el-icon :size="28"><Money /></el-icon>
          </div>
        </div>
      </el-card>

      <el-card class="stat-card" shadow="hover">
        <div class="stat-content">
          <div class="stat-info">
            <div class="stat-value text-success">{{ avgRectificationRate }}%</div>
            <div class="stat-label">平均整改完成率</div>
          </div>
          <div class="stat-icon icon-green">
            <el-icon :size="28"><CircleCheck /></el-icon>
          </div>
        </div>
      </el-card>
    </div>

    <div class="charts-row">
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <span>{{ dimension === 'region' ? '区域超标统计' : '行业超标统计' }}</span>
            <span class="sub-text">柱状图</span>
          </div>
        </template>
        <div ref="barChartRef" class="chart-container"></div>
      </el-card>

      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <span>{{ dimension === 'region' ? '区域超标分布' : '行业超标分布' }}</span>
            <span class="sub-text">饼图</span>
          </div>
        </template>
        <div ref="pieChartRef" class="chart-container"></div>
      </el-card>
    </div>

    <div class="charts-row">
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <span>罚款金额趋势</span>
            <span class="sub-text">近6个月</span>
          </div>
        </template>
        <div ref="lineChartRef" class="chart-container"></div>
      </el-card>

      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <span>整改完成率统计</span>
            <span class="sub-text">按{{ dimension === 'region' ? '区域' : '行业' }}</span>
          </div>
        </template>
        <div ref="rateChartRef" class="chart-container"></div>
      </el-card>
    </div>

    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span style="font-weight: 600; font-size: 16px;">详细统计数据</span>
        </div>
      </template>

      <el-table :data="tableData" style="width: 100%" stripe>
        <el-table-column
          :prop="dimension === 'region' ? 'region' : 'industry'"
          :label="dimension === 'region' ? '区域' : '行业'"
          width="140"
        />
        <el-table-column prop="overproofCount" label="超标次数" width="120" align="center">
          <template #default="{ row }">
            <span class="text-danger">{{ row.overproofCount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="workOrderCount" label="工单数量" width="120" align="center" />
        <el-table-column prop="closedCount" label="已结案" width="120" align="center">
          <template #default="{ row }">
            <span class="text-success">{{ row.closedCount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="penaltyAmount" label="罚款金额(万元)" width="140" align="right">
          <template #default="{ row }">
            ¥{{ (row.penaltyAmount / 10000).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="rectificationRate" label="整改完成率" width="140">
          <template #default="{ row }">
            <div class="rate-cell">
              <el-progress
                :percentage="row.rectificationRate"
                :stroke-width="12"
                :color="getRateColor(row.rectificationRate)"
              />
            </div>
          </template>
        </el-table-column>
        <el-table-column label="排名" width="100" align="center" fixed="right">
          <template #default="{ $index }">
            <el-tag v-if="$index < 3" :type="getRankTagType($index)" effect="dark">
              {{ $index + 1 }}
            </el-tag>
            <span v-else>{{ $index + 1 }}</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick, onUnmounted } from 'vue'
import { getStatisticsData } from '@/mock'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import type { RegionStatistics, IndustryStatistics } from '@/types'

const filterForm = ref({
  month: '2024-01'
})

const dimension = ref<'region' | 'industry'>('region')

const barChartRef = ref<HTMLElement>()
const pieChartRef = ref<HTMLElement>()
const lineChartRef = ref<HTMLElement>()
const rateChartRef = ref<HTMLElement>()

let barChart: echarts.ECharts | null = null
let pieChart: echarts.ECharts | null = null
let lineChart: echarts.ECharts | null = null
let rateChart: echarts.ECharts | null = null

const statisticsData = computed((): RegionStatistics[] | IndustryStatistics[] => {
  const data = getStatisticsData()
  return dimension.value === 'region' ? data.byRegion : data.byIndustry
})

const tableData = computed(() => {
  return [...statisticsData.value].sort((a, b) => b.overproofCount - a.overproofCount)
})

const totalOverproof = computed(() => {
  return statisticsData.value.reduce((sum, item) => sum + item.overproofCount, 0)
})

const totalWorkOrders = computed(() => {
  return statisticsData.value.reduce((sum, item) => sum + item.workOrderCount, 0)
})

const totalPenalty = computed(() => {
  return statisticsData.value.reduce((sum, item) => sum + item.penaltyAmount, 0)
})

const avgRectificationRate = computed(() => {
  if (statisticsData.value.length === 0) return 0
  const total = statisticsData.value.reduce((sum, item) => sum + item.rectificationRate, 0)
  return (total / statisticsData.value.length).toFixed(1)
})

function formatAmount(amount: number) {
  if (amount >= 10000) {
    return (amount / 10000).toFixed(2) + '万'
  }
  return amount.toString()
}

function getRateColor(rate: number) {
  if (rate >= 90) return '#52c41a'
  if (rate >= 75) return '#1890ff'
  if (rate >= 60) return '#faad14'
  return '#f5222d'
}

function getRankTagType(index: number) {
  if (index === 0) return 'danger'
  if (index === 1) return 'warning'
  return 'info'
}

function handleQuery() {
  initCharts()
}

function handleReset() {
  filterForm.value.month = '2024-01'
  dimension.value = 'region'
  initCharts()
}

function handleExportPdf() {
  ElMessage.info('正在生成月度报告PDF，请稍候...')
  setTimeout(() => {
    ElMessage.success('月度报告PDF已导出')
  }, 1500)
}

function initBarChart() {
  if (!barChartRef.value) return

  if (!barChart) {
    barChart = echarts.init(barChartRef.value)
  }

  const data = statisticsData.value
  const names = data.map(item => dimension.value === 'region' 
    ? (item as RegionStatistics).region 
    : (item as IndustryStatistics).industry)
  const values = data.map(item => item.overproofCount)

  const option: any = {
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
      data: names,
      axisLabel: {
        rotate: names.length > 6 ? 30 : 0,
        fontSize: 12
      }
    },
    yAxis: {
      type: 'value',
      name: '超标次数'
    },
    series: [
      {
        type: 'bar',
        data: values,
        barWidth: '50%',
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#f5222d' },
            { offset: 1, color: '#ffa39e' }
          ]),
          borderRadius: [4, 4, 0, 0]
        },
        label: {
          show: true,
          position: 'top',
          fontSize: 12,
          color: '#666'
        }
      }
    ]
  }

  barChart.setOption(option)
}

function initPieChart() {
  if (!pieChartRef.value) return

  if (!pieChart) {
    pieChart = echarts.init(pieChartRef.value)
  }

  const data = statisticsData.value
  const pieData = data.map(item => ({
    name: dimension.value === 'region' 
      ? (item as RegionStatistics).region 
      : (item as IndustryStatistics).industry,
    value: item.overproofCount
  }))

  const colors = ['#f5222d', '#fa8c16', '#faad14', '#52c41a', '#13c2c2', '#1890ff', '#722ed1', '#eb2f96']

  const option: any = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}次 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      right: 10,
      top: 'center',
      itemWidth: 12,
      itemHeight: 12,
      textStyle: {
        fontSize: 12
      }
    },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['40%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 6,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: pieData,
        color: colors
      }
    ]
  }

  pieChart.setOption(option)
}

function initLineChart() {
  if (!lineChartRef.value) return

  if (!lineChart) {
    lineChart = echarts.init(lineChartRef.value)
  }

  const months = []
  const currentDate = new Date(filterForm.value.month + '-01')
  for (let i = 5; i >= 0; i--) {
    const d = new Date(currentDate)
    d.setMonth(d.getMonth() - i)
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
  }

  const penaltyData = months.map(() => Math.floor(Math.random() * 800) + 100)
  const workOrderData = months.map(() => Math.floor(Math.random() * 50) + 20)

  const option: any = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['罚款金额', '工单数量'],
      top: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: months,
      axisLabel: {
        fontSize: 11
      }
    },
    yAxis: [
      {
        type: 'value',
        name: '罚款金额(万元)',
        position: 'left'
      },
      {
        type: 'value',
        name: '工单数量',
        position: 'right'
      }
    ],
    series: [
      {
        name: '罚款金额',
        type: 'line',
        smooth: true,
        yAxisIndex: 0,
        data: penaltyData,
        lineStyle: {
          color: '#f5222d',
          width: 2
        },
        itemStyle: {
          color: '#f5222d'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(245, 34, 45, 0.3)' },
            { offset: 1, color: 'rgba(245, 34, 45, 0.05)' }
          ])
        }
      },
      {
        name: '工单数量',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: workOrderData,
        lineStyle: {
          color: '#1890ff',
          width: 2
        },
        itemStyle: {
          color: '#1890ff'
        }
      }
    ]
  }

  lineChart.setOption(option)
}

function initRateChart() {
  if (!rateChartRef.value) return

  if (!rateChart) {
    rateChart = echarts.init(rateChartRef.value)
  }

  const data = statisticsData.value
  const names = data.map(item => dimension.value === 'region' 
    ? (item as RegionStatistics).region 
    : (item as IndustryStatistics).industry)
  const rates = data.map(item => item.rectificationRate)

  const option: any = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      },
      formatter: '{b}: {c}%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      max: 100,
      axisLabel: {
        formatter: '{value}%'
      }
    },
    yAxis: {
      type: 'category',
      data: names,
      axisLabel: {
        fontSize: 12
      }
    },
    series: [
      {
        type: 'bar',
        data: rates,
        barWidth: '60%',
        itemStyle: {
          color: (params: any) => {
            const value = params.value
            if (value >= 90) return '#52c41a'
            if (value >= 75) return '#1890ff'
            if (value >= 60) return '#faad14'
            return '#f5222d'
          },
          borderRadius: [0, 4, 4, 0]
        },
        label: {
          show: true,
          position: 'right',
          formatter: '{c}%',
          fontSize: 12,
          color: '#666'
        }
      }
    ]
  }

  rateChart.setOption(option)
}

function initCharts() {
  nextTick(() => {
    initBarChart()
    initPieChart()
    initLineChart()
    initRateChart()
  })
}

function resizeCharts() {
  barChart?.resize()
  pieChart?.resize()
  lineChart?.resize()
  rateChart?.resize()
}

onMounted(() => {
  initCharts()
  window.addEventListener('resize', resizeCharts)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeCharts)
  barChart?.dispose()
  pieChart?.dispose()
  lineChart?.dispose()
  rateChart?.dispose()
})

watch(dimension, () => {
  initCharts()
})
</script>

<style scoped lang="scss">
.statistics-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.filter-bar {
  background-color: #fff;
  padding: 16px 20px;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);

  :deep(.el-form) {
    margin: 0;
    display: flex;
    align-items: center;
  }
}

.stats-cards {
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
    width: 56px;
    height: 56px;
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

.charts-row {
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
    height: 320px;
  }
}

.table-card {
  .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
}

.rate-cell {
  padding: 4px 0;
}

.text-danger {
  color: #f5222d;
  font-weight: 600;
}

.text-success {
  color: #52c41a;
  font-weight: 600;
}
</style>
