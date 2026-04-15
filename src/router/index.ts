import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import { isLoggedIn, getAuth } from '@/utils/auth'
import type { User } from '@/utils/auth'

declare module 'vue-router' {
  interface RouteMeta {
    title: string
    icon: string
    requiresAuth?: boolean
  }
}

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录', icon: 'User', requiresAuth: false }
  },
  {
    path: '/',
    redirect: (to) => {
      return isLoggedIn() ? '/overview' : '/login'
    }
  },
  {
    path: '/overview',
    name: 'Overview',
    component: () => import('@/views/Overview.vue'),
    meta: { title: '数据概览', icon: 'DataAnalysis', requiresAuth: true }
  },
  {
    path: '/query',
    name: 'Query',
    component: () => import('@/views/Query.vue'),
    meta: { title: '图书查询', icon: 'Search', requiresAuth: true }
  },
  {
    path: '/time-analysis',
    name: 'TimeAnalysis',
    component: () => import('@/views/TimeAnalysis.vue'),
    meta: { title: '时间维度分析', icon: 'Timer', requiresAuth: true }
  },
  {
    path: '/category-analysis',
    name: 'CategoryAnalysis',
    component: () => import('@/views/CategoryAnalysis.vue'),
    meta: { title: '类别维度分析', icon: 'Grid', requiresAuth: true }
  },
  {
    path: '/price-analysis',
    name: 'PriceAnalysis',
    component: () => import('@/views/PriceAnalysis.vue'),
    meta: { title: '价格评分分析', icon: 'TrendCharts', requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const requiresAuth = to.meta.requiresAuth
  const loggedIn = isLoggedIn()
  
  document.title = to.meta.title ? `${to.meta.title} - 亚马逊图书分析系统` : '亚马逊图书分析系统'
  
  if (requiresAuth && !loggedIn) {
    next({ path: '/login', query: { redirect: to.fullPath } })
  } else if (to.path === '/login' && loggedIn) {
    next({ path: '/overview' })
  } else {
    next()
  }
})

export default router
