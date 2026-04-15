import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/overview'
  },
  {
    path: '/overview',
    name: 'Overview',
    component: () => import('@/views/Overview.vue'),
    meta: { title: '数据概览', icon: 'DataAnalysis' }
  },
  {
    path: '/query',
    name: 'Query',
    component: () => import('@/views/Query.vue'),
    meta: { title: '图书查询', icon: 'Search' }
  },
  {
    path: '/time-analysis',
    name: 'TimeAnalysis',
    component: () => import('@/views/TimeAnalysis.vue'),
    meta: { title: '时间维度分析', icon: 'Timer' }
  },
  {
    path: '/category-analysis',
    name: 'CategoryAnalysis',
    component: () => import('@/views/CategoryAnalysis.vue'),
    meta: { title: '类别维度分析', icon: 'Grid' }
  },
  {
    path: '/price-analysis',
    name: 'PriceAnalysis',
    component: () => import('@/views/PriceAnalysis.vue'),
    meta: { title: '价格评分分析', icon: 'TrendCharts' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
