<template>
  <div class="teams-page">
    <div class="stats-row">
      <el-card class="stat-card" shadow="hover">
        <div class="stat-content">
          <div class="stat-info">
            <div class="stat-value text-primary">{{ teams.length }}</div>
            <div class="stat-label">总队伍数</div>
          </div>
          <div class="stat-icon icon-blue">
            <el-icon :size="32"><Management /></el-icon>
          </div>
        </div>
      </el-card>
      
      <el-card class="stat-card" shadow="hover">
        <div class="stat-content">
          <div class="stat-info">
            <div class="stat-value text-success">{{ totalMembers }}</div>
            <div class="stat-label">总人数</div>
          </div>
          <div class="stat-icon icon-green">
            <el-icon :size="32"><User /></el-icon>
          </div>
        </div>
      </el-card>
      
      <el-card class="stat-card" shadow="hover">
        <div class="stat-content">
          <div class="stat-info">
            <div class="stat-value text-warning">{{ totalTasks }}</div>
            <div class="stat-label">当前任务总数</div>
          </div>
          <div class="stat-icon icon-orange">
            <el-icon :size="32"><List /></el-icon>
          </div>
        </div>
      </el-card>
      
      <el-card class="stat-card" shadow="hover">
        <div class="stat-content">
          <div class="stat-info">
            <div class="stat-value text-danger">{{ busyTeams }}</div>
            <div class="stat-label">满负荷队伍</div>
          </div>
          <div class="stat-icon icon-red">
            <el-icon :size="32"><Warning /></el-icon>
          </div>
        </div>
      </el-card>
    </div>
    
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
        <el-form-item label="技能关键词">
          <el-input v-model="filterForm.skill" placeholder="请输入技能关键词" clearable style="width: 200px" />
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
          <span style="font-weight: 600; font-size: 16px;">执法队伍列表</span>
          <div class="header-actions">
            <el-button type="primary">
              <el-icon><Plus /></el-icon>新增队伍
            </el-button>
          </div>
        </div>
      </template>
      
      <el-table :data="filteredTeams" style="width: 100%" stripe>
        <el-table-column prop="name" label="队伍名称" min-width="180" />
        <el-table-column prop="region" label="管辖区域" width="100" />
        <el-table-column prop="leader" label="队长" width="100" />
        <el-table-column label="成员数" width="90" align="center">
          <template #default="{ row }">
            <span class="member-count">{{ row.memberCount }} 人</span>
          </template>
        </el-table-column>
        <el-table-column label="技能" min-width="220">
          <template #default="{ row }">
            <div class="skills-tags">
              <el-tag
                v-for="skill in row.skills"
                :key="skill"
                type="info"
                size="small"
                effect="light"
                class="skill-tag"
              >
                {{ skill }}
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="任务负载" min-width="200">
          <template #default="{ row }">
            <div class="task-load">
              <div class="load-header">
                <span :class="getLoadClass(asTeam(row))">
                  {{ asTeam(row).currentTaskCount }} / {{ asTeam(row).maxTaskCount }}
                </span>
                <span class="load-percent">
                  {{ getLoadPercent(asTeam(row)) }}%
                </span>
              </div>
              <el-progress
                :percentage="getLoadPercent(asTeam(row))"
                :status="getProgressStatus(asTeam(row))"
                :stroke-width="8"
                :show-text="false"
              />
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleDetail(asTeam(row))">
              查看详情
            </el-button>
            <el-button type="success" link size="small" @click="handleAssignTask(asTeam(row))">
              分配任务
            </el-button>
            <el-button type="warning" link size="small" @click="handleAdjust(asTeam(row))">
              调整人员
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="filteredTeams.length"
          layout="total, sizes, prev, pager, next, jumper"
        />
      </div>
    </el-card>
    
    <el-dialog
      v-model="detailDialogVisible"
      :title="currentTeam?.name || '队伍详情'"
      width="700px"
      class="team-detail-dialog"
    >
      <div v-if="currentTeam" class="detail-content">
        <el-descriptions title="基本信息" :column="2" border size="default">
          <el-descriptions-item label="队伍名称" :span="2">
            {{ currentTeam.name }}
          </el-descriptions-item>
          <el-descriptions-item label="管辖区域">
            <el-tag type="primary" effect="plain">{{ currentTeam.region }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="队长">
            {{ currentTeam.leader }}
          </el-descriptions-item>
          <el-descriptions-item label="成员数量">
            {{ currentTeam.memberCount }} 人
          </el-descriptions-item>
          <el-descriptions-item label="任务负载">
            <span :class="getLoadClass(currentTeam)">
              {{ currentTeam.currentTaskCount }} / {{ currentTeam.maxTaskCount }}
            </span>
          </el-descriptions-item>
          <el-descriptions-item label="专业技能" :span="2">
            <div class="skills-tags">
              <el-tag
                v-for="skill in currentTeam.skills"
                :key="skill"
                type="info"
                effect="light"
              >
                {{ skill }}
              </el-tag>
            </div>
          </el-descriptions-item>
        </el-descriptions>
        
        <el-descriptions title="成员详情" :column="1" border size="default" style="margin-top: 20px">
          <el-descriptions-item v-for="member in teamMembers" :key="member.id" :label="member.realName">
            <div class="member-detail">
              <div class="member-info">
                <span class="member-role">{{ member.role === 'inspector' ? '执法人员' : member.role }}</span>
                <span class="member-dept">{{ member.department }}</span>
              </div>
              <div class="member-skills">
                <el-tag
                  v-for="skill in member.skills"
                  :key="skill"
                  size="small"
                  effect="plain"
                >
                  {{ skill }}
                </el-tag>
              </div>
              <div class="member-tasks">
                当前任务：{{ member.taskCount || 0 }} 个
              </div>
            </div>
          </el-descriptions-item>
        </el-descriptions>
        
        <div class="detail-actions">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
          <el-button type="primary" @click="handleAssignTask(currentTeam)">
            分配任务
          </el-button>
          <el-button type="warning" @click="handleAdjust(currentTeam)">
            调整人员
          </el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { mockEnforcementTeams, mockUsers } from '@/mock'
import { ElMessage } from 'element-plus'
import type { TagProps } from 'element-plus'
import type { EnforcementTeam, User as UserType } from '@/types'
import { Management, User, List, Warning, Search, Plus } from '@element-plus/icons-vue'

const teams = ref<EnforcementTeam[]>(mockEnforcementTeams)
const users = ref<UserType[]>(mockUsers)

function asTeam(row: any): EnforcementTeam {
  return row as EnforcementTeam
}

const filterForm = reactive({
  region: '',
  skill: ''
})

const currentPage = ref(1)
const pageSize = ref(10)
const detailDialogVisible = ref(false)
const currentTeam = ref<EnforcementTeam | null>(null)

const totalMembers = computed(() => {
  return teams.value.reduce((sum, team) => sum + team.memberCount, 0)
})

const totalTasks = computed(() => {
  return teams.value.reduce((sum, team) => sum + team.currentTaskCount, 0)
})

const busyTeams = computed(() => {
  return teams.value.filter(team => team.currentTaskCount >= team.maxTaskCount).length
})

const filteredTeams = computed(() => {
  let list = teams.value
  
  if (filterForm.region) {
    list = list.filter(t => t.region === filterForm.region)
  }
  if (filterForm.skill) {
    list = list.filter(t => 
      t.skills.some(s => s.includes(filterForm.skill))
    )
  }
  
  return list
})

const teamMembers = computed(() => {
  if (!currentTeam.value) return []
  return users.value.filter(u => currentTeam.value?.members.includes(u.id))
})

function getLoadPercent(team: EnforcementTeam) {
  return Math.round((team.currentTaskCount / team.maxTaskCount) * 100)
}

function getLoadClass(team: EnforcementTeam) {
  const percent = getLoadPercent(team)
  if (percent >= 100) return 'load-danger'
  if (percent >= 70) return 'load-warning'
  return 'load-normal'
}

function getProgressStatus(team: EnforcementTeam) {
  const percent = getLoadPercent(team)
  if (percent >= 100) return 'exception'
  if (percent >= 70) return 'warning'
  return ''
}

function handleSearch() {
  currentPage.value = 1
  ElMessage.success('查询完成')
}

function handleReset() {
  filterForm.region = ''
  filterForm.skill = ''
  currentPage.value = 1
}

function handleDetail(row: EnforcementTeam) {
  currentTeam.value = row
  detailDialogVisible.value = true
}

function handleAssignTask(row: EnforcementTeam) {
  ElMessage.info(`为 ${row.name} 分配任务`)
}

function handleAdjust(row: EnforcementTeam) {
  ElMessage.info(`调整 ${row.name} 的人员`)
}
</script>

<style scoped lang="scss">
.teams-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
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
  .icon-green { background: #f6ffed; color: #52c41a; }
  .icon-orange { background: #fff7e6; color: #fa8c16; }
  .icon-red { background: #fff1f0; color: #f5222d; }
  
  .text-primary { color: #1890ff; }
  .text-success { color: #52c41a; }
  .text-warning { color: #fa8c16; }
  .text-danger { color: #f5222d; }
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

.member-count {
  font-weight: 500;
  color: #333;
}

.skills-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  
  .skill-tag {
    margin: 0;
  }
}

.task-load {
  .load-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 6px;
    font-size: 13px;
    
    .load-percent {
      color: #999;
    }
  }
}

.load-normal {
  color: #52c41a;
  font-weight: 500;
}

.load-warning {
  color: #faad14;
  font-weight: 500;
}

.load-danger {
  color: #f5222d;
  font-weight: 600;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}

.detail-content {
  padding: 10px 0;
}

.member-detail {
  padding: 8px 0;
  
  .member-info {
    display: flex;
    gap: 12px;
    margin-bottom: 6px;
    
    .member-role {
      color: #1890ff;
      font-size: 13px;
    }
    
    .member-dept {
      color: #999;
      font-size: 13px;
    }
  }
  
  .member-skills {
    margin-bottom: 6px;
    
    :deep(.el-tag) {
      margin-right: 4px;
    }
  }
  
  .member-tasks {
    font-size: 13px;
    color: #666;
  }
}

.detail-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #eee;
}

:deep(.team-detail-dialog .el-dialog__body) {
  padding: 20px;
}
</style>
