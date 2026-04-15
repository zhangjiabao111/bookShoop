<template>
  <el-container class="app-container">
    <el-header class="app-header">
      <div class="header-left">
        <div class="logo-wrapper">
          <el-icon :size="24" color="#409eff"><Reading /></el-icon>
        </div>
        <span class="title">亚马逊畅销图书数据分析系统</span>
      </div>
      <div class="header-right">
        <span class="date">{{ currentDate }}</span>
        <el-dropdown @command="handleCommand" trigger="click">
          <div class="user-info">
            <el-avatar :size="32" class="user-avatar">
              <el-icon :size="16"><component :is="userInfo?.avatar || 'User'" /></el-icon>
            </el-avatar>
            <span class="username">{{ userInfo?.username || '用户' }}</span>
            <el-icon class="dropdown-icon"><ArrowDown /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">
                <el-icon><User /></el-icon>
                <span>个人信息</span>
              </el-dropdown-item>
              <el-dropdown-item divided command="logout">
                <el-icon><SwitchButton /></el-icon>
                <span>退出登录</span>
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>
    <el-container class="main-container">
      <el-aside width="220px" class="app-aside">
        <el-menu
          :default-active="currentRoute"
          class="aside-menu"
          router
          :collapse-transition="false"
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
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import { getUserInfo, logout, type UserInfo } from '@/utils/auth'

const route = useRoute()
const router = useRouter()

const currentRoute = computed(() => route.path)
const userInfo = ref<UserInfo | null>(null)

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

const loadUserInfo = () => {
  userInfo.value = getUserInfo()
}

const handleLogout = async () => {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    logout()
    ElMessage.success('已退出登录')
    router.push('/login')
  } catch {
  }
}

const handleProfile = () => {
  ElMessage.info('个人信息功能开发中...')
}

const handleCommand = (command: string) => {
  switch (command) {
    case 'profile':
      handleProfile()
      break
    case 'logout':
      handleLogout()
      break
  }
}

let dateInterval: number | null = null

onMounted(() => {
  updateDate()
  loadUserInfo()
  
  dateInterval = window.setInterval(() => {
    updateDate()
  }, 60000)
})

onUnmounted(() => {
  if (dateInterval) {
    clearInterval(dateInterval)
  }
})
</script>

<style scoped>
.app-container {
  height: 100vh;
  overflow: hidden;
  background-color: #f5f7fa;
}

:deep(.el-header) {
  height: 60px !important;
  line-height: 60px !important;
  flex-shrink: 0;
  padding: 0 !important;
}

.main-container {
  height: calc(100vh - 60px);
  overflow: hidden;
}

.app-header {
  background-color: #fff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  position: relative;
  z-index: 100;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-wrapper {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  justify-content: center;
  align-items: center;
}

.logo-wrapper .el-icon {
  color: #fff !important;
}

.title {
  color: #303133;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 24px;
}

.date {
  color: #606266;
  font-size: 13px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 6px 12px;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.user-info:hover {
  background-color: #f5f7fa;
}

.user-avatar {
  background-color: #409eff;
}

.user-avatar .el-icon {
  color: #fff;
}

.username {
  color: #303133;
  font-size: 14px;
  font-weight: 500;
}

.dropdown-icon {
  color: #909399;
  font-size: 12px;
  transition: transform 0.2s ease;
}

:deep(.el-dropdown-menu__item) {
  display: flex;
  align-items: center;
  gap: 8px;
}

:deep(.el-aside) {
  width: 220px !important;
  flex-shrink: 0;
  border-right: 1px solid #e4e7ed;
}

.app-aside {
  background-color: #fff;
  height: 100%;
  overflow-y: auto;
}

.aside-menu {
  border-right: none !important;
  height: 100%;
}

:deep(.el-menu) {
  background-color: #fff !important;
  border-right: none !important;
}

:deep(.el-menu-item) {
  height: 50px !important;
  line-height: 50px !important;
  margin: 4px 12px !important;
  border-radius: 6px !important;
  color: #606266 !important;
}

:deep(.el-menu-item:hover) {
  background-color: #ecf5ff !important;
  color: #409eff !important;
}

:deep(.el-menu-item.is-active) {
  background-color: #ecf5ff !important;
  color: #409eff !important;
  font-weight: 500;
}

:deep(.el-menu-item .el-icon) {
  margin-right: 10px !important;
}

:deep(.el-main) {
  padding: 0 !important;
  overflow: hidden;
}

.app-main {
  background-color: #f5f7fa;
  padding: 20px;
  height: 100%;
  overflow-y: auto;
}
</style>
