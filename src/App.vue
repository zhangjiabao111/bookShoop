<template>
  <div v-if="isLoginPage" class="login-wrapper">
    <router-view />
  </div>
  <el-container v-else class="app-container">
    <el-header class="app-header">
      <div class="header-left">
        <el-icon :size="32" color="#fff"><Reading /></el-icon>
        <span class="title">亚马逊畅销图书数据分析系统</span>
      </div>
      <div class="header-right">
        <span class="date">{{ currentDate }}</span>
        <el-dropdown @command="handleCommand" trigger="click">
          <span class="user-info">
            <el-avatar :size="36" class="user-avatar">
              <el-icon><User /></el-icon>
            </el-avatar>
            <span class="user-name">{{ currentUser?.username }}</span>
            <el-tag :type="roleTagType" size="small" class="role-tag">
              {{ currentUser?.role === 'admin' ? '管理员' : '用户' }}
            </el-tag>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">
                <el-icon><User /></el-icon>
                个人信息
              </el-dropdown-item>
              <el-dropdown-item command="settings">
                <el-icon><Setting /></el-icon>
                系统设置
              </el-dropdown-item>
              <el-dropdown-item divided command="logout">
                <el-icon><SwitchButton /></el-icon>
                退出登录
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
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

  <el-dialog
    v-model="logoutVisible"
    title="退出确认"
    width="400px"
    :show-close="false"
  >
    <div class="logout-content">
      <el-icon :size="48" color="#f56c6c"><Warning /></el-icon>
      <div class="logout-text">
        <p class="logout-title">确定要退出登录吗？</p>
        <p class="logout-desc">退出后您需要重新登录才能继续使用系统</p>
      </div>
    </div>
    <template #footer>
      <el-button @click="logoutVisible = false">取消</el-button>
      <el-button type="primary" @click="confirmLogout" :loading="logoutLoading">
        确认退出
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getAuth, clearAuth, logout } from '@/utils/auth'
import type { User } from '@/utils/auth'

const route = useRoute()
const router = useRouter()

const currentRoute = computed(() => route.path)
const isLoginPage = computed(() => route.path === '/login')

const currentUser = ref<User | null>(null)
const logoutVisible = ref(false)
const logoutLoading = ref(false)
const currentDate = ref('')

const roleTagType = computed(() => {
  return currentUser.value?.role === 'admin' ? 'danger' : 'primary'
})

const menuItems = [
  { path: '/overview', title: '数据概览', icon: 'DataAnalysis' },
  { path: '/query', title: '图书查询', icon: 'Search' },
  { path: '/time-analysis', title: '时间维度分析', icon: 'Timer' },
  { path: '/category-analysis', title: '类别维度分析', icon: 'Grid' },
  { path: '/price-analysis', title: '价格评分分析', icon: 'TrendCharts' }
]

function updateDate() {
  const now = new Date()
  currentDate.value = now.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  })
}

function loadUser() {
  const { user } = getAuth()
  currentUser.value = user
}

async function handleCommand(command: string) {
  switch (command) {
    case 'profile':
      ElMessage.info('个人信息功能开发中...')
      break
    case 'settings':
      ElMessage.info('系统设置功能开发中...')
      break
    case 'logout':
      logoutVisible.value = true
      break
  }
}

async function confirmLogout() {
  logoutLoading.value = true
  try {
    await logout()
    clearAuth()
    currentUser.value = null
    logoutVisible.value = false
    ElMessage.success('已安全退出登录')
    router.push('/login')
  } catch (error) {
    ElMessage.error('退出失败，请重试')
  } finally {
    logoutLoading.value = false
  }
}

watch(
  () => route.path,
  () => {
    if (!isLoginPage.value) {
      loadUser()
    }
  },
  { immediate: true }
)

onMounted(() => {
  updateDate()
  if (!isLoginPage.value) {
    loadUser()
  }
})
</script>

<style scoped>
.login-wrapper {
  min-height: 100vh;
}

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

.header-right {
  display: flex;
  align-items: center;
  gap: 24px;
}

.date {
  color: #fff;
  font-size: 14px;
  opacity: 0.9;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.1);
  transition: background 0.3s ease;
}

.user-info:hover {
  background: rgba(255, 255, 255, 0.2);
}

.user-avatar {
  background: rgba(255, 255, 255, 0.2);
}

.user-name {
  color: #fff;
  font-size: 14px;
  font-weight: 500;
}

.role-tag {
  margin-left: 4px;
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

.logout-content {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 20px 0;
}

.logout-text {
  flex: 1;
}

.logout-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 8px 0;
}

.logout-desc {
  font-size: 14px;
  color: #909399;
  margin: 0;
}
</style>
