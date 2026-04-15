<template>
  <el-container class="app-container">
    <el-header class="app-header">
      <div class="header-left">
        <el-icon :size="32" color="#fff"><Reading /></el-icon>
        <span class="title">亚马逊畅销图书数据分析系统</span>
      </div>
      <div class="header-right">
        <span class="date">{{ currentDate }}</span>
      </div>
    </el-header>
    <el-container>
      <el-aside width="220px" class="app-aside">
        <el-menu
          :default-active="currentRoute"
          class="aside-menu"
          router
          background-color="transparent"
          text-color="#fff"
          active-text-color="#fff"
        >
          <el-menu-item v-for="item in menuItems" :key="item.path" :index="item.path">
            <el-icon><component :is="item.icon" /></el-icon>
            <span>{{ item.title }}</span>
          </el-menu-item>
        </el-menu>
      </el-aside>
      <el-main class="app-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const currentRoute = computed(() => route.path)

const menuItems = [
  { path: '/overview', title: '数据概览', icon: 'DataAnalysis' },
  { path: '/query', title: '图书查询', icon: 'Search' },
  { path: '/time-analysis', title: '时间维度分析', icon: 'Timer' },
  { path: '/category-analysis', title: '类别维度分析', icon: 'Grid' },
  { path: '/price-analysis', title: '价格评分分析', icon: 'TrendCharts' }
]

const currentDate = ref('')

const updateDate = () => {
  const now = new Date()
  currentDate.value = now.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  })
}

updateDate()
</script>

<style scoped>
.app-container {
  height: 100%;
}

.app-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 30px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.title {
  color: #fff;
  font-size: 22px;
  font-weight: 600;
  letter-spacing: 1px;
}

.header-right .date {
  color: #fff;
  font-size: 14px;
  opacity: 0.9;
}

.app-aside {
  background: linear-gradient(180deg, #2d3748 0%, #1a202c 100%);
  padding-top: 20px;
}

.aside-menu {
  background: transparent;
  border-right: none;
}

.aside-menu .el-menu-item {
  margin: 4px 12px;
  border-radius: 8px;
  height: 50px;
  line-height: 50px;
}

.aside-menu .el-menu-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.app-main {
  background: #f0f2f5;
  padding: 20px;
}
</style>
