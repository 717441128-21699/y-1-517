import { createRouter, createWebHashHistory, RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '登录', requiresAuth: false }
  },
  {
    path: '/',
    component: () => import('@/layout/index.vue'),
    redirect: '/dashboard',
    meta: { requiresAuth: true },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '监控总览', icon: 'DataAnalysis' }
      },
      {
        path: 'monitor',
        name: 'Monitor',
        component: () => import('@/views/monitor/index.vue'),
        meta: { title: '实时监测', icon: 'Monitor' }
      },
      {
        path: 'warnings',
        name: 'Warnings',
        component: () => import('@/views/warnings/index.vue'),
        meta: { title: '超标预警', icon: 'Warning' }
      },
      {
        path: 'workorders',
        name: 'WorkOrders',
        component: () => import('@/views/workorders/index.vue'),
        meta: { title: '执法工单', icon: 'Document' }
      },
      {
        path: 'workorders/:id',
        name: 'WorkOrderDetail',
        component: () => import('@/views/workorders/detail.vue'),
        meta: { title: '工单详情', hidden: true }
      },
      {
        path: 'enterprises',
        name: 'Enterprises',
        component: () => import('@/views/enterprises/index.vue'),
        meta: { title: '企业管理', icon: 'OfficeBuilding' }
      },
      {
        path: 'maintenance',
        name: 'Maintenance',
        component: () => import('@/views/maintenance/index.vue'),
        meta: { title: '设备维保', icon: 'Tools' }
      },
      {
        path: 'rectification',
        name: 'Rectification',
        component: () => import('@/views/rectification/index.vue'),
        meta: { title: '整改管理', icon: 'Check' }
      },
      {
        path: 'statistics',
        name: 'Statistics',
        component: () => import('@/views/statistics/index.vue'),
        meta: { title: '统计报表', icon: 'PieChart' }
      },
      {
        path: 'gis-map',
        name: 'GISMap',
        component: () => import('@/views/gis-map/index.vue'),
        meta: { title: 'GIS地图', icon: 'Location' }
      },
      {
        path: 'enforcement-teams',
        name: 'EnforcementTeams',
        component: () => import('@/views/teams/index.vue'),
        meta: { title: '执法队伍', icon: 'User' }
      },
      {
        path: 'system',
        name: 'System',
        component: () => import('@/views/system/index.vue'),
        meta: { title: '系统设置', icon: 'Setting' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  if (to.meta.requiresAuth) {
    if (!userStore.isLoggedIn) {
      userStore.checkAuth()
    }
    
    if (userStore.isLoggedIn) {
      next()
    } else {
      next({ path: '/login', query: { redirect: to.fullPath } })
    }
  } else {
    next()
  }
})

export default router
