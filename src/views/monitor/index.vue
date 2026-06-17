<template>
  <div class="monitor-page">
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
        <el-form-item label="企业名称">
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
    
    <div class="monitor-content">
      <div class="enterprise-list">
        <div
          v-for="ent in filteredEnterprises"
          :key="ent.id"
          class="enterprise-card"
          :class="{ active: selectedEnterprise?.id === ent.id }"
          @click="selectEnterprise(ent)"
        >
          <div class="ent-header">
            <span class="ent-name">{{ ent.name }}</span>
            <el-tag :type="getStatusType(ent.status)" size="small" effect="light">
              {{ getStatusText(ent.status) }}
            </el-tag>
          </div>
          <div class="ent-info">
            <span class="ent-industry">{{ ent.industry }}</span>
            <span class="ent-region">{{ ent.region }}</span>
          </div>
          <div class="ent-indicators">
            <div class="indicator-item">
              <span class="label">废水</span>
              <span class="value" :class="getWWStatus(ent)">
                {{ getWWValue(ent) }}
              </span>
            </div>
            <div class="indicator-item">
              <span class="label">废气</span>
              <span class="value" :class="getWGStatus(ent)">
                {{ getWGValue(ent) }}
              </span>
            </div>
          </div>
        </div>
      </div>
      
      <div class="monitor-detail" v-if="selectedEnterprise">
        <div class="detail-header">
          <h3>{{ selectedEnterprise.name }} - 实时监测数据</h3>
          <div class="header-actions">
            <el-button size="small" @click="refreshData">
              <el-icon><Refresh /></el-icon>刷新
            </el-button>
            <el-button type="primary" size="small" @click="createWarningOrder">
              <el-icon><DocumentAdd /></el-icon>创建工单
            </el-button>
          </div>
        </div>
        
        <div class="device-section">
          <el-tabs v-model="activeDevice">
            <el-tab-pane label="废水在线监测仪" name="wastewater">
              <div class="indicators-grid">
                <div
                  v-for="ind in wwIndicators"
                  :key="ind.code"
                  class="indicator-card"
                  :class="ind.status"
                >
                  <div class="ind-header">
                    <span class="ind-name">{{ ind.name }}</span>
                    <el-tag :type="getTagType(ind.status)" size="small">
                      {{ ind.status === 'normal' ? '正常' : ind.status === 'warning' ? '预警' : '超标' }}
                    </el-tag>
                  </div>
                  <div class="ind-value">
                    <span class="value-num">{{ ind.value.toFixed(2) }}</span>
                    <span class="value-unit">{{ ind.unit }}</span>
                  </div>
                  <div class="ind-standard">
                    <span>标准值：{{ ind.standardValue }}{{ ind.unit }}</span>
                    <span v-if="ind.overproofRate > 0" class="overproof">
                      超标 {{ ind.overproofRate.toFixed(1) }}%
                    </span>
                  </div>
                  <el-progress
                    :percentage="getPercentage(ind)"
                    :status="ind.status === 'normal' ? 'success' : ind.status === 'warning' ? 'warning' : 'exception'"
                    :stroke-width="6"
                    :show-text="false"
                  />
                </div>
              </div>
              
              <div class="chart-section">
                <div ref="wwTrendRef" class="trend-chart"></div>
              </div>
            </el-tab-pane>
            
            <el-tab-pane label="废气在线监测仪" name="wastegas">
              <div class="indicators-grid">
                <div
                  v-for="ind in wgIndicators"
                  :key="ind.code"
                  class="indicator-card"
                  :class="ind.status"
                >
                  <div class="ind-header">
                    <span class="ind-name">{{ ind.name }}</span>
                    <el-tag :type="getTagType(ind.status)" size="small">
                      {{ ind.status === 'normal' ? '正常' : ind.status === 'warning' ? '预警' : '超标' }}
                    </el-tag>
                  </div>
                  <div class="ind-value">
                    <span class="value-num">{{ ind.value.toFixed(2) }}</span>
                    <span class="value-unit">{{ ind.unit }}</span>
                  </div>
                  <div class="ind-standard">
                    <span>标准值：{{ ind.standardValue }}{{ ind.unit }}</span>
                    <span v-if="ind.overproofRate > 0" class="overproof">
                      超标 {{ ind.overproofRate.toFixed(1) }}%
                    </span>
                  </div>
                  <el-progress
                    :percentage="getPercentage(ind)"
                    :status="ind.status === 'normal' ? 'success' : ind.status === 'warning' ? 'warning' : 'exception'"
                    :stroke-width="6"
                    :show-text="false"
                  />
                </div>
              </div>
              
              <div class="chart-section">
                <div ref="wgTrendRef" class="trend-chart"></div>
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
        
        <div class="info-section">
          <el-descriptions title="企业基本信息" :column="3" border size="small">
            <el-descriptions-item label="企业名称">{{ selectedEnterprise.name }}</el-descriptions-item>
            <el-descriptions-item label="所属行业">{{ selectedEnterprise.industry }}</el-descriptions-item>
            <el-descriptions-item label="所在区域">{{ selectedEnterprise.region }}</el-descriptions-item>
            <el-descriptions-item label="详细地址">{{ selectedEnterprise.address }}</el-descriptions-item>
            <el-descriptions-item label="联系人">{{ selectedEnterprise.contact }}</el-descriptions-item>
            <el-descriptions-item label="联系电话">{{ selectedEnterprise.phone }}</el-descriptions-item>
          </el-descriptions>
        </div>
      </div>
      
      <div class="monitor-detail empty" v-else>
        <el-empty description="请选择企业查看监测详情" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted, watch, nextTick, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import type { TagProps } from 'element-plus'

type TagType = TagProps['type']
import { useMonitorStore } from '@/stores/monitor'
import type { Enterprise, MonitorIndicator } from '@/types'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

const monitorStore = useMonitorStore()

const filterForm = reactive({
  region: '',
  industry: '',
  status: '',
  keyword: ''
})

const activeDevice = ref('wastewater')
const selectedEnterprise = ref<Enterprise | null>(null)
const wwTrendRef = ref<HTMLElement>()
const wgTrendRef = ref<HTMLElement>()
let wwChart: echarts.ECharts | null = null
let wgChart: echarts.ECharts | null = null

const filteredEnterprises = computed(() => {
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

const wwIndicators = computed<MonitorIndicator[]>(() => {
  if (!selectedEnterprise.value) return []
  const data = monitorStore.getEnterpriseData(selectedEnterprise.value.id)
  const wwData = data.find(d => d.deviceName.includes('废水'))
  return wwData?.indicators || []
})

const wgIndicators = computed<MonitorIndicator[]>(() => {
  if (!selectedEnterprise.value) return []
  const data = monitorStore.getEnterpriseData(selectedEnterprise.value.id)
  const wgData = data.find(d => d.deviceName.includes('废气'))
  return wgData?.indicators || []
})

function getPercentage(ind: MonitorIndicator): number {
  const standard = typeof ind.standardValue === 'number' ? ind.standardValue : parseFloat(ind.standardValue)
  return Math.min(100, (ind.value / standard) * 100)
}

function getTagType(status: string): TagType {
  if (status === 'normal') return 'success'
  if (status === 'warning') return 'warning'
  return 'danger'
}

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

function getWWStatus(ent: Enterprise) {
  const data = monitorStore.getEnterpriseData(ent.id)
  const wwData = data.find(d => d.deviceName.includes('废水'))
  if (!wwData) return 'normal'
  if (wwData.overproofLevel === 'severe') return 'severe'
  if (wwData.isOverproof) return 'warning'
  return 'normal'
}

function getWGStatus(ent: Enterprise) {
  const data = monitorStore.getEnterpriseData(ent.id)
  const wgData = data.find(d => d.deviceName.includes('废气'))
  if (!wgData) return 'normal'
  if (wgData.overproofLevel === 'severe') return 'severe'
  if (wgData.isOverproof) return 'warning'
  return 'normal'
}

function getWWValue(ent: Enterprise) {
  const data = monitorStore.getEnterpriseData(ent.id)
  const wwData = data.find(d => d.deviceName.includes('废水'))
  const cod = wwData?.indicators.find(i => i.code === 'COD')
  return cod ? `${cod.value.toFixed(1)} mg/L` : '--'
}

function getWGValue(ent: Enterprise) {
  const data = monitorStore.getEnterpriseData(ent.id)
  const wgData = data.find(d => d.deviceName.includes('废气'))
  const so2 = wgData?.indicators.find(i => i.code === 'SO2')
  return so2 ? `${so2.value.toFixed(1)} mg/m³` : '--'
}

function selectEnterprise(ent: Enterprise) {
  selectedEnterprise.value = ent
  nextTick(() => {
    initTrendCharts()
  })
}

function handleSearch() {
  ElMessage.success('查询完成')
}

function handleReset() {
  filterForm.region = ''
  filterForm.industry = ''
  filterForm.status = ''
  filterForm.keyword = ''
}

function refreshData() {
  monitorStore.loadMonitorData()
  ElMessage.success('数据已刷新')
}

function createWarningOrder() {
  ElMessage.info('创建工单功能')
}

function initTrendCharts() {
  if (wwTrendRef.value) {
    wwChart = echarts.init(wwTrendRef.value)
    
    const hours = []
    for (let i = 23; i >= 0; i--) {
      const h = new Date()
      h.setHours(h.getHours() - i)
      hours.push(h.getHours() + ':00')
    }
    
    const option: EChartsOption = {
      tooltip: { trigger: 'axis' },
      legend: { data: ['COD', '氨氮', '总磷'], top: 0 },
      grid: { left: '3%', right: '4%', bottom: '3%', top: '15%', containLabel: true },
      xAxis: { type: 'category', boundaryGap: false, data: hours },
      yAxis: { type: 'value' },
      series: [
        {
          name: 'COD',
          type: 'line',
          smooth: true,
          data: hours.map(() => Math.random() * 60 + 30),
          lineStyle: { color: '#1890ff' }
        },
        {
          name: '氨氮',
          type: 'line',
          smooth: true,
          data: hours.map(() => Math.random() * 10 + 3),
          lineStyle: { color: '#52c41a' }
        },
        {
          name: '总磷',
          type: 'line',
          smooth: true,
          data: hours.map(() => Math.random() * 0.5 + 0.2),
          lineStyle: { color: '#fa8c16' }
        }
      ]
    }
    
    wwChart.setOption(option)
  }
  
  if (wgTrendRef.value) {
    wgChart = echarts.init(wgTrendRef.value)
    
    const hours = []
    for (let i = 23; i >= 0; i--) {
      const h = new Date()
      h.setHours(h.getHours() - i)
      hours.push(h.getHours() + ':00')
    }
    
    const option: EChartsOption = {
      tooltip: { trigger: 'axis' },
      legend: { data: ['SO₂', 'NOx', '颗粒物'], top: 0 },
      grid: { left: '3%', right: '4%', bottom: '3%', top: '15%', containLabel: true },
      xAxis: { type: 'category', boundaryGap: false, data: hours },
      yAxis: { type: 'value' },
      series: [
        {
          name: 'SO₂',
          type: 'line',
          smooth: true,
          data: hours.map(() => Math.random() * 100 + 50),
          lineStyle: { color: '#f5222d' }
        },
        {
          name: 'NOx',
          type: 'line',
          smooth: true,
          data: hours.map(() => Math.random() * 100 + 80),
          lineStyle: { color: '#722ed1' }
        },
        {
          name: '颗粒物',
          type: 'line',
          smooth: true,
          data: hours.map(() => Math.random() * 15 + 5),
          lineStyle: { color: '#faad14' }
        }
      ]
    }
    
    wgChart.setOption(option)
  }
}

function resizeCharts() {
  wwChart?.resize()
  wgChart?.resize()
}

onMounted(() => {
  monitorStore.loadMonitorData()
  window.addEventListener('resize', resizeCharts)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeCharts)
  wwChart?.dispose()
  wgChart?.dispose()
})
</script>

<style scoped lang="scss">
.monitor-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 100%;
}

.filter-bar {
  background: #fff;
  padding: 16px 20px;
  border-radius: 8px;
}

.monitor-content {
  display: flex;
  gap: 16px;
  flex: 1;
  min-height: 0;
}

.enterprise-list {
  width: 320px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow-y: auto;
  padding-right: 4px;
}

.enterprise-card {
  background: #fff;
  border-radius: 8px;
  padding: 14px;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.2s;
  
  &:hover {
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  }
  
  &.active {
    border-color: #409EFF;
    background: #f0f7ff;
  }
  
  .ent-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
    
    .ent-name {
      font-size: 15px;
      font-weight: 600;
      color: #333;
    }
  }
  
  .ent-info {
    display: flex;
    gap: 12px;
    margin-bottom: 12px;
    font-size: 12px;
    color: #999;
  }
  
  .ent-indicators {
    display: flex;
    gap: 16px;
    
    .indicator-item {
      flex: 1;
      
      .label {
        display: block;
        font-size: 12px;
        color: #999;
        margin-bottom: 4px;
      }
      
      .value {
        font-size: 14px;
        font-weight: 600;
        
        &.normal { color: #52c41a; }
        &.warning { color: #fa8c16; }
        &.severe { color: #f5222d; }
      }
    }
  }
}

.monitor-detail {
  flex: 1;
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow-y: auto;
  
  &.empty {
    align-items: center;
    justify-content: center;
  }
}

.detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  
  h3 {
    margin: 0;
    font-size: 18px;
    color: #333;
  }
  
  .header-actions {
    display: flex;
    gap: 10px;
  }
}

.device-section {
  flex: 1;
}

.indicators-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.indicator-card {
  background: #fafafa;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #e8e8e8;
  
  &.warning {
    border-color: #faad14;
    background: #fffbe6;
  }
  
  &.overproof {
    border-color: #f5222d;
    background: #fff1f0;
  }
  
  .ind-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;
    
    .ind-name {
      font-size: 13px;
      color: #666;
    }
  }
  
  .ind-value {
    margin-bottom: 10px;
    
    .value-num {
      font-size: 28px;
      font-weight: 600;
      color: #333;
    }
    
    .value-unit {
      font-size: 13px;
      color: #999;
      margin-left: 4px;
    }
  }
  
  .ind-standard {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    color: #999;
    margin-bottom: 10px;
    
    .overproof {
      color: #f5222d;
      font-weight: 600;
    }
  }
}

.chart-section {
  .trend-chart {
    width: 100%;
    height: 280px;
  }
}

.info-section {
  margin-top: auto;
}
</style>
