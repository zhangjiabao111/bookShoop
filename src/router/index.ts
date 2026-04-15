import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import { isLoggedIn } from '@/utils/auth'
import { ElMessage } from 'element-plus'
import Layout from '@/layouts/Layout.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录', requiresAuth: false }
  },
  {
    path: '/',
    component: Layout,
    redirect: '/overview',
    children: [
      {
        path: 'overview',
        name: 'Overview',
        component: () => import('@/views/Overview.vue'),
        meta: { title: '数据概览', icon: 'DataAnalysis', requiresAuth: true }
      },
      {
        path: 'query',
        name: 'Query',
        component: () => import('@/views/Query.vue'),
        meta: { title: '图书查询', icon: 'Search', requiresAuth: true }
      },
      {
        path: 'time-analysis',
        name: 'TimeAnalysis',
        component: () => import('@/views/TimeAnalysis.vue'),
        meta: { title: '时间维度分析', icon: 'Timer', requiresAuth: true }
      },
      {
        path: 'category-analysis',
        name: 'CategoryAnalysis',
        component: () => import('@/views/CategoryAnalysis.vue'),
        meta: { title: '类别维度分析', icon: 'Grid', requiresAuth: true }
      },
      {
        path: 'price-analysis',
        name: 'PriceAnalysis',
        component: () => import('@/views/PriceAnalysis.vue'),
        meta: { title: '价格评分分析', icon: 'TrendCharts', requiresAuth: true }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, _from, next) => {
  document.title = to.meta.title ? `${to.meta.title} - 亚马逊畅销图书数据分析系统` : '亚马逊畅销图书数据分析系统'
  
  const requiresAuth = to.meta.requiresAuth !== false
  
  if (requiresAuth && !isLoggedIn()) {
    ElMessage.warning('请先登录')
    next({ path: '/login', query: { redirect: to.fullPath } })
    return
  }
  
  if (to.path === '/login' && isLoggedIn()) {
    next({ path: '/overview' })
    return
  }
  
  next()
})

export default router
