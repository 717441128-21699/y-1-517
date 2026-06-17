<template>
  <div class="gis-map-page">
    <div class="map-container">
      <div ref="mapChartRef" class="map-chart"></div>
      
      <div class="map-controls">
        <div class="control-group">
          <el-button type="primary" size="small" @click="zoomIn">
            <el-icon><ZoomIn /></el-icon>
          </el-button>
          <el-button type="primary" size="small" @click="zoomOut">
            <el-icon><ZoomOut /></el-icon>
          </el-button>
          <el-button type="primary" size="small" @click="resetView">
            <el-icon><RefreshRight /></el-icon>
          </el-button>
        </div>
      </div>
      
      <div class="layer-control">
        <div class="layer-title">图层控制</div>
        <el-checkbox v-model="showHeatmap" @change="updateLayers">热力图</el-checkbox>
        <el-checkbox v-model="showPoints" @change="updateLayers">企业点位</el-checkbox>
        <el-checkbox v-model="showTrajectories" @change="updateLayers">执法轨迹</el-checkbox>
      </div>
      
      <div class="legend">
        <div class="legend-title">图例</div>
        <div class="legend-item">
          <span class="legend-dot normal"></span>
          <span>正常</span>
        </div>
        <div class="legend-item">
          <span class="legend-dot warning"></span>
          <span>预警</span>
        </div>
        <div class="legend-item">
          <span class="legend-dot violation"></span>
          <span>超标</span>
        </div>
        <div class="legend-item">
          <span class="legend-dot rectification"></span>
          <span>整改中</span>
        </div>
        <div class="legend-item trajectory">
          <span class="legend-line"></span>
          <span>执法轨迹</span>
        </div>
      </div>
      
      <div class="refresh-info">
        <el-tag type="info" effect="plain">
          <el-icon><Timer /></el-icon>
          {{ lastUpdateTime }}
        </el-tag>
      </div>
    </div>
    
    <div class="sidebar">
      <div class="sidebar-header">
        <h3>企业列表</h3>
        <el-input
          v-model="searchKeyword"
          placeholder="搜索企业"
          size="small"
          clearable
          :prefix-icon="Search"
        />
      </div>
      
      <div class="enterprise-list">
        <div
          v-for="ent in filteredEnterprises"
          :key="ent.id"
          class="enterprise-item"
          :class="{ active: selectedEnterprise?.id === ent.id }"
          @click="locateEnterprise(ent)"
        >
          <div class="ent-status" :class="ent.status"></div>
          <div class="ent-info">
            <div class="ent-name">{{ ent.name }}</div>
            <div class="ent-detail">{{ ent.region }} · {{ ent.industry }}</div>
          </div>
          <el-icon class="ent-arrow"><Right /></el-icon>
        </div>
      </div>
    </div>
    
    <el-dialog
      v-model="detailDialogVisible"
      :title="selectedEnterprise?.name || '企业详情'"
      width="500px"
      class="enterprise-detail-dialog"
    >
      <div v-if="selectedEnterprise" class="detail-content">
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="企业名称" :span="2">
            {{ selectedEnterprise.name }}
          </el-descriptions-item>
          <el-descriptions-item label="所属行业">
            {{ selectedEnterprise.industry }}
          </el-descriptions-item>
          <el-descriptions-item label="所在区域">
            {{ selectedEnterprise.region }}
          </el-descriptions-item>
          <el-descriptions-item label="企业状态">
            <el-tag :type="getStatusType(selectedEnterprise.status)" size="small">
              {{ getStatusText(selectedEnterprise.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="联系人">
            {{ selectedEnterprise.contact }}
          </el-descriptions-item>
          <el-descriptions-item label="联系电话" :span="2">
            {{ selectedEnterprise.phone }}
          </el-descriptions-item>
          <el-descriptions-item label="详细地址" :span="2">
            {{ selectedEnterprise.address }}
          </el-descriptions-item>
          <el-descriptions-item label="经纬度" :span="2">
            {{ selectedEnterprise.longitude }}, {{ selectedEnterprise.latitude }}
          </el-descriptions-item>
        </el-descriptions>
        
        <div class="detail-actions">
          <el-button size="small" @click="viewMonitorData">
            <el-icon><Monitor /></el-icon>监测数据
          </el-button>
          <el-button size="small" @click="viewWarnings">
            <el-icon><Warning /></el-icon>预警记录
          </el-button>
          <el-button type="primary" size="small" @click="createWorkOrder">
            <el-icon><DocumentAdd /></el-icon>创建工单
          </el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useMonitorStore } from '@/stores/monitor'
import { generateTrajectories } from '@/mock'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import type { Enterprise, EnforcementTrajectory } from '@/types'
import type { TagProps } from 'element-plus'
import { Search, Right, ZoomIn, ZoomOut, RefreshRight, Timer, Monitor, Warning, DocumentAdd } from '@element-plus/icons-vue'

const router = useRouter()
const monitorStore = useMonitorStore()

const mapChartRef = ref<HTMLElement>()
let mapChart: echarts.ECharts | null = null
let refreshTimer: number | null = null
const zoomLevel = ref(1)

const showHeatmap = ref(true)
const showPoints = ref(true)
const showTrajectories = ref(true)
const searchKeyword = ref('')
const selectedEnterprise = ref<Enterprise | null>(null)
const detailDialogVisible = ref(false)
const lastUpdateTime = ref('')
const trajectories = ref<EnforcementTrajectory[]>([])

const filteredEnterprises = computed(() => {
  let list = monitorStore.enterpriseList
  if (searchKeyword.value) {
    list = list.filter(e => e.name.includes(searchKeyword.value))
  }
  return list
})

const statusColorMap: Record<string, string> = {
  normal: '#52c41a',
  warning: '#faad14',
  violation: '#f5222d',
  rectification: '#1890ff'
}

function getStatusType(status: string): TagProps['type'] {
  const map: Record<string, TagProps['type']> = {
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

function getHeatmapData() {
  return monitorStore.enterpriseList.map(ent => {
    let value = 10
    if (ent.status === 'violation') value = 90 + Math.random() * 10
    else if (ent.status === 'warning') value = 50 + Math.random() * 20
    else if (ent.status === 'rectification') value = 30 + Math.random() * 15
    else value = 10 + Math.random() * 15
    return [ent.longitude, ent.latitude, value]
  })
}

function getScatterData() {
  return monitorStore.enterpriseList.map(ent => ({
    name: ent.name,
    value: [ent.longitude, ent.latitude],
    itemStyle: {
      color: statusColorMap[ent.status] || '#999'
    },
    status: ent.status,
    enterprise: ent
  }))
}

function getTrajectoryLines() {
  const inspectorPaths: Record<string, EnforcementTrajectory[]> = {}
  
  trajectories.value.forEach(traj => {
    if (!inspectorPaths[traj.inspectorId]) {
      inspectorPaths[traj.inspectorId] = []
    }
    inspectorPaths[traj.inspectorId].push(traj)
  })
  
  const colors = ['#1890ff', '#52c41a', '#722ed1']
  let colorIndex = 0
  
  return Object.entries(inspectorPaths).map(([inspectorId, points]) => {
    const sortedPoints = points.sort((a, b) => 
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    )
    const coords = sortedPoints.map(p => [p.longitude, p.latitude])
    const color = colors[colorIndex % colors.length]
    colorIndex++
    
    return {
      inspectorId,
      inspectorName: sortedPoints[0]?.inspectorName || '',
      coords,
      color,
      endPoint: coords[coords.length - 1]
    }
  })
}

function initMapChart() {
  if (!mapChartRef.value) return
  
  mapChart = echarts.init(mapChartRef.value)
  
  mapChart.on('click', (params: any) => {
    if (params.seriesType === 'scatter' && params.data) {
      const ent = params.data.enterprise
      if (ent) {
        selectedEnterprise.value = ent
        detailDialogVisible.value = true
      }
    }
  })
  
  updateChart()
}

function updateChart() {
  if (!mapChart) return
  
  const enterprises = monitorStore.enterpriseList
  if (enterprises.length === 0) return
  
  const lons = enterprises.map(e => e.longitude)
  const lats = enterprises.map(e => e.latitude)
  const minLon = Math.min(...lons) - 0.02
  const maxLon = Math.max(...lons) + 0.02
  const minLat = Math.min(...lats) - 0.02
  const maxLat = Math.max(...lats) + 0.02
  
  const series: any[] = []
  
  if (showHeatmap.value) {
    series.push({
      name: '热力图',
      type: 'effectScatter',
      coordinateSystem: 'cartesian2d',
      data: getHeatmapData(),
      symbolSize: (val: number[]) => val[2] * 0.8,
      rippleEffect: {
        brushType: 'stroke',
        scale: 3
      },
      itemStyle: {
        color: new echarts.graphic.RadialGradient(0.5, 0.5, 0.5, [
          { offset: 0, color: 'rgba(255, 77, 79, 0.8)' },
          { offset: 0.5, color: 'rgba(255, 159, 67, 0.5)' },
          { offset: 1, color: 'rgba(255, 215, 0, 0.1)' }
        ])
      },
      z: 1
    })
  }
  
  if (showPoints.value) {
    const scatterData = getScatterData()
    series.push({
      name: '企业点位',
      type: 'scatter',
      coordinateSystem: 'cartesian2d',
      data: scatterData,
      symbolSize: 12,
      symbol: 'circle',
      label: {
        show: false,
        position: 'right',
        formatter: '{b}',
        fontSize: 12,
        color: '#333'
      },
      emphasis: {
        label: {
          show: true
        },
        itemStyle: {
          borderColor: '#fff',
          borderWidth: 2
        }
      },
      z: 3
    })
  }
  
  if (showTrajectories.value) {
    const trajLines = getTrajectoryLines()
    
    trajLines.forEach(traj => {
      series.push({
        name: traj.inspectorName + ' 轨迹',
        type: 'line',
        coordinateSystem: 'cartesian2d',
        data: traj.coords,
        smooth: true,
        lineStyle: {
          color: traj.color,
          width: 2,
          type: 'dashed'
        },
        symbol: 'none',
        z: 2
      })
      
      if (traj.endPoint) {
        series.push({
          name: traj.inspectorName,
          type: 'scatter',
          coordinateSystem: 'cartesian2d',
          data: [{
            value: traj.endPoint,
            name: traj.inspectorName
          }],
          symbol: 'path://M512 512m-320 0a320 320 0 1 0 640 0 320 320 0 1 0-640 0Z',
          symbolSize: 16,
          itemStyle: {
            color: traj.color
          },
          label: {
            show: true,
            position: 'right',
            formatter: traj.inspectorName,
            fontSize: 11,
            color: traj.color
          },
          z: 4
        })
      }
    })
  }
  
  const option: any = {
    backgroundColor: '#f0f5f9',
    tooltip: {
      trigger: 'item',
      formatter: (params: any) => {
        if (params.seriesName.includes('轨迹')) return ''
        if (params.data.enterprise) {
          const ent = params.data.enterprise
          return `
            <div style="padding: 8px;">
              <div style="font-weight: 600; margin-bottom: 6px;">${ent.name}</div>
              <div>行业：${ent.industry}</div>
              <div>区域：${ent.region}</div>
              <div>状态：${getStatusText(ent.status)}</div>
              <div style="color: #999; font-size: 12px; margin-top: 4px;">点击查看详情</div>
            </div>
          `
        }
        return ''
      }
    },
    grid: {
      left: 0,
      right: 0,
      top: 0,
      bottom: 0,
      containLabel: false
    },
    xAxis: {
      type: 'value',
      min: minLon,
      max: maxLon,
      show: false,
      scale: true
    },
    yAxis: {
      type: 'value',
      min: minLat,
      max: maxLat,
      show: false,
      scale: true
    },
    geo: undefined,
    series
  }
  
  mapChart.setOption(option, true)
}

function updateLayers() {
  updateChart()
}

function zoomIn() {
  zoomLevel.value = Math.min(zoomLevel.value + 0.2, 3)
  updateChart()
}

function zoomOut() {
  zoomLevel.value = Math.max(zoomLevel.value - 0.2, 0.5)
  updateChart()
}

function resetView() {
  zoomLevel.value = 1
  updateChart()
}

function locateEnterprise(ent: Enterprise) {
  selectedEnterprise.value = ent
  detailDialogVisible.value = true
  
  if (mapChart) {
    mapChart.dispatchAction({
      type: 'highlight',
      seriesName: '企业点位',
      name: ent.name
    })
    
    setTimeout(() => {
      mapChart?.dispatchAction({
        type: 'downplay',
        seriesName: '企业点位',
        name: ent.name
      })
    }, 2000)
  }
}

function viewMonitorData() {
  if (selectedEnterprise.value) {
    router.push({ path: '/monitor', query: { enterpriseId: selectedEnterprise.value.id } })
    detailDialogVisible.value = false
  }
}

function viewWarnings() {
  if (selectedEnterprise.value) {
    router.push('/warnings')
    detailDialogVisible.value = false
  }
}

function createWorkOrder() {
  if (selectedEnterprise.value) {
    ElMessage.info(`为 ${selectedEnterprise.value.name} 创建工单`)
    detailDialogVisible.value = false
  }
}

function refreshData() {
  monitorStore.loadMonitorData()
  trajectories.value = generateTrajectories()
  lastUpdateTime.value = new Date().toLocaleString('zh-CN')
  updateChart()
}

function resizeChart() {
  mapChart?.resize()
}

onMounted(() => {
  monitorStore.loadMonitorData()
  trajectories.value = generateTrajectories()
  lastUpdateTime.value = new Date().toLocaleString('zh-CN')
  
  nextTick(() => {
    initMapChart()
  })
  
  window.addEventListener('resize', resizeChart)
  
  refreshTimer = window.setInterval(refreshData, 60000)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeChart)
  if (refreshTimer) {
    clearInterval(refreshTimer)
  }
  mapChart?.dispose()
})

watch(() => monitorStore.enterpriseList, () => {
  updateChart()
}, { deep: true })
</script>

<style scoped lang="scss">
.gis-map-page {
  display: flex;
  height: calc(100vh - 120px);
  min-height: 600px;
  gap: 16px;
}

.map-container {
  flex: 1;
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.map-chart {
  width: 100%;
  height: 100%;
}

.map-controls {
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 10;
  
  .control-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
    background: #fff;
    padding: 8px;
    border-radius: 6px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  }
}

.layer-control {
  position: absolute;
  top: 16px;
  left: 16px;
  z-index: 10;
  background: #fff;
  padding: 12px 16px;
  border-radius: 6px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  
  .layer-title {
    font-weight: 600;
    margin-bottom: 8px;
    color: #333;
  }
  
  :deep(.el-checkbox) {
    display: block;
    margin-bottom: 6px;
  }
}

.legend {
  position: absolute;
  bottom: 16px;
  left: 16px;
  z-index: 10;
  background: #fff;
  padding: 12px 16px;
  border-radius: 6px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  
  .legend-title {
    font-weight: 600;
    margin-bottom: 10px;
    color: #333;
  }
  
  .legend-item {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 6px;
    font-size: 13px;
    color: #666;
    
    &.trajectory {
      margin-top: 8px;
      padding-top: 8px;
      border-top: 1px solid #eee;
    }
  }
  
  .legend-dot {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    
    &.normal { background: #52c41a; }
    &.warning { background: #faad14; }
    &.violation { background: #f5222d; }
    &.rectification { background: #1890ff; }
  }
  
  .legend-line {
    width: 20px;
    height: 2px;
    background: #1890ff;
    border-radius: 1px;
  }
}

.refresh-info {
  position: absolute;
  bottom: 16px;
  right: 16px;
  z-index: 10;
}

.sidebar {
  width: 300px;
  background: #fff;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  
  .sidebar-header {
    padding: 16px;
    border-bottom: 1px solid #eee;
    
    h3 {
      margin: 0 0 12px 0;
      font-size: 16px;
      color: #333;
    }
  }
  
  .enterprise-list {
    flex: 1;
    overflow-y: auto;
    padding: 8px;
  }
  
  .enterprise-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.2s;
    margin-bottom: 4px;
    
    &:hover {
      background: #f5f7fa;
    }
    
    &.active {
      background: #e6f7ff;
    }
    
    .ent-status {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      flex-shrink: 0;
      
      &.normal { background: #52c41a; }
      &.warning { background: #faad14; }
      &.violation { background: #f5222d; }
      &.rectification { background: #1890ff; }
    }
    
    .ent-info {
      flex: 1;
      min-width: 0;
      
      .ent-name {
        font-size: 14px;
        color: #333;
        font-weight: 500;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      
      .ent-detail {
        font-size: 12px;
        color: #999;
        margin-top: 2px;
      }
    }
    
    .ent-arrow {
      color: #ccc;
      font-size: 12px;
    }
  }
}

.detail-content {
  padding: 10px 0;
}

.detail-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #eee;
}

:deep(.enterprise-detail-dialog .el-dialog__body) {
  padding: 20px;
}
</style>
