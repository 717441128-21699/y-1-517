<template>
  <div class="system-page">
    <el-card class="tabs-card">
      <el-tabs v-model="activeTab" class="system-tabs">
        <el-tab-pane label="基本设置" name="basic">
          <div class="tab-content">
            <el-form :model="basicForm" label-width="120px" class="setting-form">
              <el-form-item label="系统名称">
                <el-input v-model="basicForm.systemName" placeholder="请输入系统名称" style="width: 300px" />
              </el-form-item>
              <el-form-item label="刷新间隔">
                <el-input-number v-model="basicForm.refreshInterval" :min="5" :max="300" :step="5" style="width: 200px" />
                <span class="form-tip">秒</span>
              </el-form-item>
              <el-form-item label="默认地图中心">
                <el-input v-model="basicForm.mapCenterLng" placeholder="经度" style="width: 140px; margin-right: 10px" />
                <el-input v-model="basicForm.mapCenterLat" placeholder="纬度" style="width: 140px" />
              </el-form-item>
              <el-form-item label="默认缩放级别">
                <el-slider v-model="basicForm.mapZoom" :min="1" :max="18" style="width: 300px" />
              </el-form-item>
              <el-form-item label="主题切换">
                <el-radio-group v-model="basicForm.theme">
                  <el-radio-button value="light">浅色</el-radio-button>
                  <el-radio-button value="dark">深色</el-radio-button>
                </el-radio-group>
              </el-form-item>
              <el-form-item label="语言设置">
                <el-select v-model="basicForm.language" style="width: 200px">
                  <el-option label="简体中文" value="zh-CN" />
                  <el-option label="English" value="en-US" />
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="saveBasicSettings">保存设置</el-button>
                <el-button @click="resetBasicSettings">重置</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>

        <el-tab-pane label="告警配置" name="alarm">
          <div class="tab-content">
            <div class="config-section">
              <h4 class="section-title">告警级别阈值设置</h4>
              <el-form :model="alarmForm" label-width="140px" class="setting-form">
                <el-form-item label="轻度超标率阈值">
                  <el-input-number v-model="alarmForm.mildThreshold" :min="0" :max="100" :step="1" style="width: 200px" />
                  <span class="form-tip">%（超过即触发轻度告警）</span>
                </el-form-item>
                <el-form-item label="中度超标率阈值">
                  <el-input-number v-model="alarmForm.moderateThreshold" :min="0" :max="200" :step="1" style="width: 200px" />
                  <span class="form-tip">%（超过即触发中度告警）</span>
                </el-form-item>
                <el-form-item label="严重超标率阈值">
                  <el-input-number v-model="alarmForm.severeThreshold" :min="0" :max="500" :step="1" style="width: 200px" />
                  <span class="form-tip">%（超过即触发严重告警）</span>
                </el-form-item>
              </el-form>
            </div>

            <el-divider />

            <div class="config-section">
              <h4 class="section-title">通知方式配置</h4>
              <el-form label-width="140px" class="setting-form">
                <el-form-item label="站内通知">
                  <el-switch v-model="alarmForm.notifySite" />
                </el-form-item>
                <el-form-item label="短信通知">
                  <el-switch v-model="alarmForm.notifySms" />
                </el-form-item>
                <el-form-item label="邮件通知">
                  <el-switch v-model="alarmForm.notifyEmail" />
                </el-form-item>
                <el-form-item label="通知接收人">
                  <el-select v-model="alarmForm.notifyUsers" multiple placeholder="请选择接收人" style="width: 400px">
                    <el-option
                      v-for="user in userList"
                      :key="user.id"
                      :label="user.realName"
                      :value="user.id"
                    />
                  </el-select>
                </el-form-item>
              </el-form>
            </div>

            <el-divider />

            <div class="config-section">
              <h4 class="section-title">超期升级设置</h4>
              <el-form :model="alarmForm" label-width="140px" class="setting-form">
                <el-form-item label="一级升级时间">
                  <el-input-number v-model="alarmForm.escalationLevel1" :min="1" :max="72" :step="1" style="width: 200px" />
                  <span class="form-tip">小时后升级通知上级</span>
                </el-form-item>
                <el-form-item label="二级升级时间">
                  <el-input-number v-model="alarmForm.escalationLevel2" :min="1" :max="168" :step="1" style="width: 200px" />
                  <span class="form-tip">小时后升级通知主管领导</span>
                </el-form-item>
                <el-form-item label="启用超期升级">
                  <el-switch v-model="alarmForm.enableEscalation" />
                </el-form-item>
              </el-form>
            </div>

            <div class="form-actions">
              <el-button type="primary" @click="saveAlarmSettings">保存配置</el-button>
              <el-button @click="resetAlarmSettings">重置</el-button>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="用户管理" name="users">
          <div class="tab-content">
            <div class="table-toolbar">
              <div class="toolbar-left">
                <el-input
                  v-model="userSearchKeyword"
                  placeholder="搜索用户名/姓名"
                  clearable
                  style="width: 240px; margin-right: 12px"
                  @clear="handleUserSearch"
                  @keyup.enter="handleUserSearch"
                >
                  <template #prefix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
                <el-select v-model="userRoleFilter" placeholder="角色筛选" clearable style="width: 140px" @change="handleUserSearch">
                  <el-option label="管理员" value="admin" />
                  <el-option label="领导" value="leader" />
                  <el-option label="执法人员" value="inspector" />
                  <el-option label="企业用户" value="enterprise" />
                  <el-option label="运维人员" value="maintenance" />
                </el-select>
              </div>
              <div class="toolbar-right">
                <el-button type="primary" @click="handleAddUser">
                  <el-icon><UserAdd /></el-icon>新增用户
                </el-button>
              </div>
            </div>

            <el-table :data="filteredUserList" style="width: 100%" stripe>
              <el-table-column prop="username" label="用户名" width="120" />
              <el-table-column prop="realName" label="姓名" width="120" />
              <el-table-column label="角色" width="100">
                <template #default="{ row }">
                  <el-tag :type="getRoleTagType(asSystemUser(row).role)" size="small">{{ getRoleText(asSystemUser(row).role) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="department" label="部门" width="160" />
              <el-table-column prop="phone" label="联系电话" width="140" />
              <el-table-column prop="email" label="邮箱" min-width="180" show-overflow-tooltip />
              <el-table-column label="状态" width="80">
                <template #default="{ row }">
                  <el-tag :type="asSystemUser(row).status === 'disabled' ? 'info' : 'success'" size="small">
                    {{ asSystemUser(row).status === 'disabled' ? '禁用' : '正常' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="240" fixed="right">
                <template #default="{ row }">
                  <el-button type="primary" link size="small" @click="handleEditUser(asSystemUser(row))">编辑</el-button>
                  <el-button type="warning" link size="small" @click="handleResetPassword(asSystemUser(row))">重置密码</el-button>
                  <el-button v-if="asSystemUser(row).status !== 'disabled'" type="danger" link size="small" @click="handleDisableUser(asSystemUser(row))">禁用</el-button>
                  <el-button v-else type="success" link size="small" @click="handleEnableUser(asSystemUser(row))">启用</el-button>
                </template>
              </el-table-column>
            </el-table>

            <div class="pagination">
              <el-pagination
                v-model:current-page="userCurrentPage"
                v-model:page-size="userPageSize"
                :page-sizes="[10, 20, 50, 100]"
                :total="filteredUserList.length"
                layout="total, sizes, prev, pager, next, jumper"
              />
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="系统日志" name="logs">
          <div class="tab-content">
            <div class="table-toolbar">
              <div class="toolbar-left">
                <el-date-picker
                  v-model="logDateRange"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  style="width: 280px; margin-right: 12px"
                  value-format="YYYY-MM-DD"
                />
                <el-select v-model="logUserFilter" placeholder="操作用户" clearable style="width: 140px; margin-right: 12px">
                  <el-option
                    v-for="user in userList"
                    :key="user.id"
                    :label="user.realName"
                    :value="user.id"
                  />
                </el-select>
                <el-select v-model="logTypeFilter" placeholder="操作类型" clearable style="width: 140px">
                  <el-option label="登录" value="login" />
                  <el-option label="登出" value="logout" />
                  <el-option label="新增" value="create" />
                  <el-option label="编辑" value="update" />
                  <el-option label="删除" value="delete" />
                  <el-option label="查询" value="query" />
                  <el-option label="导出" value="export" />
                </el-select>
              </div>
              <div class="toolbar-right">
                <el-button @click="handleLogSearch">
                  <el-icon><Search /></el-icon>查询
                </el-button>
                <el-button type="primary" @click="handleExportLog">
                  <el-icon><Download /></el-icon>导出日志
                </el-button>
              </div>
            </div>

            <el-table :data="pagedLogList" style="width: 100%" stripe>
              <el-table-column prop="id" label="日志ID" width="100" />
              <el-table-column prop="operatorName" label="操作用户" width="120" />
              <el-table-column label="操作类型" width="100">
                <template #default="{ row }">
                  <el-tag :type="getLogTypeTag(asSystemLog(row).type)" size="small">{{ getLogTypeText(asSystemLog(row).type) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="module" label="操作模块" width="120" />
              <el-table-column prop="description" label="操作描述" min-width="200" show-overflow-tooltip />
              <el-table-column prop="ip" label="IP地址" width="140" />
              <el-table-column prop="createTime" label="操作时间" width="180" />
              <el-table-column label="状态" width="80">
                <template #default="{ row }">
                  <el-tag :type="asSystemLog(row).status === 'success' ? 'success' : 'danger'" size="small">
                    {{ asSystemLog(row).status === 'success' ? '成功' : '失败' }}
                  </el-tag>
                </template>
              </el-table-column>
            </el-table>

            <div class="pagination">
              <el-pagination
                v-model:current-page="logCurrentPage"
                v-model:page-size="logPageSize"
                :page-sizes="[10, 20, 50, 100]"
                :total="filteredLogList.length"
                layout="total, sizes, prev, pager, next, jumper"
              />
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <el-dialog v-model="userDialogVisible" :title="userDialogTitle" width="600px">
      <el-form :model="userForm" :rules="userFormRules" ref="userFormRef" label-width="100px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="userForm.username" :disabled="isEditUser" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="姓名" prop="realName">
          <el-input v-model="userForm.realName" placeholder="请输入真实姓名" />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="userForm.role" placeholder="请选择角色" style="width: 100%">
            <el-option label="管理员" value="admin" />
            <el-option label="领导" value="leader" />
            <el-option label="执法人员" value="inspector" />
            <el-option label="企业用户" value="enterprise" />
            <el-option label="运维人员" value="maintenance" />
          </el-select>
        </el-form-item>
        <el-form-item label="部门">
          <el-input v-model="userForm.department" placeholder="请输入部门" />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="userForm.phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="userForm.email" placeholder="请输入邮箱地址" />
        </el-form-item>
        <el-form-item v-if="!isEditUser" label="初始密码" prop="password">
          <el-input v-model="userForm.password" type="password" placeholder="请输入初始密码" show-password />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="userForm.remark" type="textarea" :rows="3" placeholder="请输入备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="userDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveUser">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { useUserStore } from '@/stores/user'
import { mockUsers } from '@/mock'
import type { User, UserRole } from '@/types'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules, type TagProps } from 'element-plus'

interface SystemUser extends User {
  status?: 'normal' | 'disabled'
}

interface SystemLog {
  id: string
  operatorId: string
  operatorName: string
  type: string
  module: string
  description: string
  ip: string
  createTime: string
  status: string
}

function asSystemUser(row: any): SystemUser {
  return row as SystemUser
}

function asSystemLog(row: any): SystemLog {
  return row as SystemLog
}

const userStore = useUserStore()

const activeTab = ref('basic')

const basicForm = reactive({
  systemName: '环境监管执法平台',
  refreshInterval: 30,
  mapCenterLng: '116.407',
  mapCenterLat: '39.904',
  mapZoom: 12,
  theme: 'light',
  language: 'zh-CN'
})

const alarmForm = reactive({
  mildThreshold: 10,
  moderateThreshold: 30,
  severeThreshold: 50,
  notifySite: true,
  notifySms: false,
  notifyEmail: true,
  notifyUsers: [] as string[],
  escalationLevel1: 24,
  escalationLevel2: 72,
  enableEscalation: true
})

const userList = ref<SystemUser[]>([...mockUsers] as SystemUser[])
const userSearchKeyword = ref('')
const userRoleFilter = ref('')
const userCurrentPage = ref(1)
const userPageSize = ref(10)

const userDialogVisible = ref(false)
const userDialogTitle = ref('新增用户')
const isEditUser = ref(false)
const userFormRef = ref<FormInstance>()
const userForm = reactive({
  id: '',
  username: '',
  realName: '',
  role: '' as UserRole | '',
  department: '',
  phone: '',
  email: '',
  password: '',
  remark: '',
  status: 'normal'
})

const userFormRules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  realName: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
  password: [{ required: true, message: '请输入初始密码', trigger: 'blur' }]
}

const systemLogs = ref<SystemLog[]>([
  { id: 'log001', operatorId: 'admin001', operatorName: '系统管理员', type: 'login', module: '系统登录', description: '用户登录系统', ip: '192.168.1.100', createTime: '2024-01-15 08:30:00', status: 'success' },
  { id: 'log002', operatorId: 'inspector001', operatorName: '李执法', type: 'query', module: '超标预警', description: '查询超标预警列表', ip: '192.168.1.101', createTime: '2024-01-15 09:15:23', status: 'success' },
  { id: 'log003', operatorId: 'inspector001', operatorName: '李执法', type: 'create', module: '执法工单', description: '创建执法工单 wo001', ip: '192.168.1.101', createTime: '2024-01-15 09:45:12', status: 'success' },
  { id: 'log004', operatorId: 'admin001', operatorName: '系统管理员', type: 'update', module: '用户管理', description: '修改用户信息', ip: '192.168.1.100', createTime: '2024-01-15 10:20:45', status: 'success' },
  { id: 'log005', operatorId: 'inspector002', operatorName: '王执法', type: 'export', module: '统计报表', description: '导出月度统计报表', ip: '192.168.1.102', createTime: '2024-01-15 11:00:30', status: 'success' },
  { id: 'log006', operatorId: 'leader001', operatorName: '张局长', type: 'query', module: '执法工单', description: '查看工单详情 wo001', ip: '192.168.1.200', createTime: '2024-01-15 14:30:00', status: 'success' },
  { id: 'log007', operatorId: 'inspector003', operatorName: '赵执法', type: 'login', module: '系统登录', description: '用户登录系统', ip: '192.168.1.103', createTime: '2024-01-15 08:00:00', status: 'success' },
  { id: 'log008', operatorId: 'inspector001', operatorName: '李执法', type: 'update', module: '执法工单', description: '更新工单 wo001 状态为检查中', ip: '192.168.1.101', createTime: '2024-01-15 15:00:00', status: 'success' },
  { id: 'log009', operatorId: 'admin001', operatorName: '系统管理员', type: 'delete', module: '用户管理', description: '删除用户 test001', ip: '192.168.1.100', createTime: '2024-01-15 16:30:00', status: 'success' },
  { id: 'log010', operatorId: 'inspector002', operatorName: '王执法', type: 'logout', module: '系统登出', description: '用户退出系统', ip: '192.168.1.102', createTime: '2024-01-15 18:00:00', status: 'success' },
  { id: 'log011', operatorId: 'admin001', operatorName: '系统管理员', type: 'login', module: '系统登录', description: '用户登录系统', ip: '192.168.1.100', createTime: '2024-01-14 08:30:00', status: 'success' },
  { id: 'log012', operatorId: 'inspector001', operatorName: '李执法', type: 'query', module: '企业管理', description: '查询企业列表', ip: '192.168.1.101', createTime: '2024-01-14 09:20:00', status: 'success' }
])

const logDateRange = ref<string[]>([])
const logUserFilter = ref('')
const logTypeFilter = ref('')
const logCurrentPage = ref(1)
const logPageSize = ref(10)

const filteredUserList = computed(() => {
  let list = userList.value
  if (userSearchKeyword.value) {
    const keyword = userSearchKeyword.value.toLowerCase()
    list = list.filter(u =>
      u.username.toLowerCase().includes(keyword) ||
      u.realName.toLowerCase().includes(keyword)
    )
  }
  if (userRoleFilter.value) {
    list = list.filter(u => u.role === userRoleFilter.value)
  }
  return list
})

const filteredLogList = computed(() => {
  let list = systemLogs.value
  if (logUserFilter.value) {
    list = list.filter(l => l.operatorId === logUserFilter.value)
  }
  if (logTypeFilter.value) {
    list = list.filter(l => l.type === logTypeFilter.value)
  }
  return list
})

const pagedLogList = computed(() => {
  const start = (logCurrentPage.value - 1) * logPageSize.value
  const end = start + logPageSize.value
  return filteredLogList.value.slice(start, end)
})

function saveBasicSettings() {
  ElMessage.success('基本设置保存成功')
}

function resetBasicSettings() {
  basicForm.systemName = '环境监管执法平台'
  basicForm.refreshInterval = 30
  basicForm.mapCenterLng = '116.407'
  basicForm.mapCenterLat = '39.904'
  basicForm.mapZoom = 12
  basicForm.theme = 'light'
  basicForm.language = 'zh-CN'
  ElMessage.info('已重置为默认设置')
}

function saveAlarmSettings() {
  ElMessage.success('告警配置保存成功')
}

function resetAlarmSettings() {
  alarmForm.mildThreshold = 10
  alarmForm.moderateThreshold = 30
  alarmForm.severeThreshold = 50
  alarmForm.notifySite = true
  alarmForm.notifySms = false
  alarmForm.notifyEmail = true
  alarmForm.notifyUsers = []
  alarmForm.escalationLevel1 = 24
  alarmForm.escalationLevel2 = 72
  alarmForm.enableEscalation = true
  ElMessage.info('已重置为默认配置')
}

function handleUserSearch() {
  userCurrentPage.value = 1
}

function getRoleTagType(role: string): TagProps['type'] {
  const map: Record<string, TagProps['type']> = {
    admin: 'danger',
    leader: 'warning',
    inspector: 'primary',
    enterprise: 'success',
    maintenance: 'info'
  }
  return map[role] || 'info'
}

function getRoleText(role: string) {
  const map: Record<string, string> = {
    admin: '管理员',
    leader: '领导',
    inspector: '执法人员',
    enterprise: '企业用户',
    maintenance: '运维人员'
  }
  return map[role] || role
}

function handleAddUser() {
  userDialogTitle.value = '新增用户'
  isEditUser.value = false
  userForm.id = ''
  userForm.username = ''
  userForm.realName = ''
  userForm.role = ''
  userForm.department = ''
  userForm.phone = ''
  userForm.email = ''
  userForm.password = ''
  userForm.remark = ''
  userForm.status = 'normal'
  userDialogVisible.value = true
}

function handleEditUser(row: SystemUser) {
  userDialogTitle.value = '编辑用户'
  isEditUser.value = true
  userForm.id = row.id
  userForm.username = row.username
  userForm.realName = row.realName
  userForm.role = row.role
  userForm.department = row.department || ''
  userForm.phone = row.phone || ''
  userForm.email = row.email || ''
  userForm.password = ''
  userForm.remark = ''
  userDialogVisible.value = true
}

function saveUser() {
  userFormRef.value?.validate((valid) => {
    if (valid) {
      if (isEditUser.value) {
        const index = userList.value.findIndex(u => u.id === userForm.id)
        if (index > -1) {
          userList.value[index] = {
            ...userList.value[index],
            realName: userForm.realName,
            role: userForm.role as UserRole,
            department: userForm.department,
            phone: userForm.phone,
            email: userForm.email
          }
        }
        ElMessage.success('用户信息更新成功')
      } else {
        const newUser: User = {
          id: 'user_' + Date.now(),
          username: userForm.username,
          realName: userForm.realName,
          role: userForm.role as UserRole,
          department: userForm.department,
          phone: userForm.phone,
          email: userForm.email
        }
        userList.value.unshift(newUser)
        ElMessage.success('用户创建成功')
      }
      userDialogVisible.value = false
    }
  })
}

function handleResetPassword(row: SystemUser) {
  ElMessageBox.confirm(
    `确定要重置用户「${row.realName}」的密码吗？重置后密码为：123456`,
    '重置密码确认',
    {
      confirmButtonText: '确认重置',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('密码重置成功，新密码：123456')
  }).catch(() => {})
}

function handleDisableUser(row: SystemUser) {
  ElMessageBox.confirm(
    `确定要禁用用户「${row.realName}」吗？`,
    '禁用确认',
    {
      confirmButtonText: '确认禁用',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    row.status = 'disabled'
    ElMessage.success('用户已禁用')
  }).catch(() => {})
}

function handleEnableUser(row: SystemUser) {
  ElMessageBox.confirm(
    `确定要启用用户「${row.realName}」吗？`,
    '启用确认',
    {
      confirmButtonText: '确认启用',
      cancelButtonText: '取消',
      type: 'info'
    }
  ).then(() => {
    row.status = 'normal'
    ElMessage.success('用户已启用')
  }).catch(() => {})
}

function handleLogSearch() {
  logCurrentPage.value = 1
}

function handleExportLog() {
  ElMessage.info('日志导出功能开发中')
}

function getLogTypeTag(type: string): TagProps['type'] {
  const map: Record<string, TagProps['type']> = {
    login: 'success',
    logout: 'info',
    create: 'primary',
    update: 'warning',
    delete: 'danger',
    query: 'info',
    export: 'success'
  }
  return map[type] || 'info'
}

function getLogTypeText(type: string) {
  const map: Record<string, string> = {
    login: '登录',
    logout: '登出',
    create: '新增',
    update: '编辑',
    delete: '删除',
    query: '查询',
    export: '导出'
  }
  return map[type] || type
}
</script>

<style scoped lang="scss">
.system-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.tabs-card {
  .system-tabs {
    :deep(.el-tabs__header) {
      margin-bottom: 20px;
    }
  }
}

.tab-content {
  padding: 10px 0;
}

.setting-form {
  max-width: 600px;
}

.form-tip {
  margin-left: 10px;
  color: #999;
  font-size: 13px;
}

.config-section {
  padding: 10px 0;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin-bottom: 16px;
}

.form-actions {
  margin-top: 24px;
  text-align: center;
}

.table-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;

  .toolbar-left {
    display: flex;
    align-items: center;
  }

  .toolbar-right {
    display: flex;
    align-items: center;
    gap: 8px;
  }
}

.pagination {
  margin-top: 20px;
  text-align: right;
}
</style>
