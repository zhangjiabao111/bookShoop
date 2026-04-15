<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-left">
        <div class="brand">
          <el-icon :size="48" color="#fff"><Reading /></el-icon>
          <h1 class="title">亚马逊畅销图书数据分析系统</h1>
          <p class="subtitle">Amazon Bestseller Data Analysis System</p>
        </div>
        <div class="features">
          <div class="feature-item">
            <el-icon :size="24"><DataAnalysis /></el-icon>
            <span>多维度数据分析</span>
          </div>
          <div class="feature-item">
            <el-icon :size="24"><TrendCharts /></el-icon>
            <span>可视化图表展示</span>
          </div>
          <div class="feature-item">
            <el-icon :size="24"><Search /></el-icon>
            <span>智能组合查询</span>
          </div>
          <div class="feature-item">
            <el-icon :size="24"><Star /></el-icon>
            <span>高性价比推荐</span>
          </div>
        </div>
      </div>
      <div class="login-right">
        <div class="login-box">
          <h2 class="login-title">用户登录</h2>
          <p class="login-desc">请输入您的账号信息</p>
          
          <el-form
            ref="loginFormRef"
            :model="loginForm"
            :rules="loginRules"
            class="login-form"
            @submit.prevent="handleLogin"
          >
            <el-form-item prop="username">
              <el-input
                v-model="loginForm.username"
                placeholder="请输入用户名"
                :prefix-icon="User"
                size="large"
                class="login-input"
              />
            </el-form-item>
            
            <el-form-item prop="password">
              <el-input
                v-model="loginForm.password"
                type="password"
                placeholder="请输入密码"
                :prefix-icon="Lock"
                size="large"
                class="login-input"
                show-password
                @keyup.enter="handleLogin"
              />
            </el-form-item>
            
            <el-form-item>
              <el-checkbox v-model="rememberMe">记住我</el-checkbox>
            </el-form-item>
            
            <el-form-item>
              <el-button
                type="primary"
                size="large"
                :loading="loading"
                class="login-button"
                @click="handleLogin"
              >
                {{ loading ? '登录中...' : '登 录' }}
              </el-button>
            </el-form-item>
          </el-form>
          
          <div class="demo-accounts">
            <el-divider>测试账号</el-divider>
            <div class="account-list">
              <div class="account-item">
                <el-tag type="danger">管理员</el-tag>
                <span>admin / admin123</span>
              </div>
              <div class="account-item">
                <el-tag type="primary">普通用户</el-tag>
                <span>user / user123</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { login, saveAuth } from '@/utils/auth'
import type { LoginForm as LoginFormType } from '@/utils/auth'

const router = useRouter()
const loginFormRef = ref<FormInstance>()
const loading = ref(false)
const rememberMe = ref(true)

const loginForm = reactive<LoginFormType>({
  username: '',
  password: ''
})

const loginRules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 20, message: '用户名长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 4, max: 30, message: '密码长度在 4 到 30 个字符', trigger: 'blur' }
  ]
}

async function handleLogin() {
  if (!loginFormRef.value) return
  
  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        const { user, token } = await login(loginForm)
        saveAuth(user, token)
        ElMessage.success(`欢迎回来，${user.username}！`)
        router.push('/overview')
      } catch (error: any) {
        ElMessage.error(error.message || '登录失败，请重试')
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.login-container {
  width: 100%;
  max-width: 1100px;
  display: flex;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.login-left {
  width: 45%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 60px 40px;
  color: #fff;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.brand {
  text-align: center;
  margin-bottom: 40px;
}

.title {
  font-size: 26px;
  font-weight: 700;
  margin: 16px 0 8px;
  letter-spacing: 1px;
}

.subtitle {
  font-size: 14px;
  opacity: 0.8;
  letter-spacing: 0.5px;
}

.features {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  transition: transform 0.3s ease, background 0.3s ease;
}

.feature-item:hover {
  transform: translateY(-3px);
  background: rgba(255, 255, 255, 0.2);
}

.feature-item span {
  font-size: 14px;
  font-weight: 500;
}

.login-right {
  width: 55%;
  padding: 60px 80px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-box {
  width: 100%;
  max-width: 400px;
}

.login-title {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 8px;
}

.login-desc {
  font-size: 14px;
  color: #909399;
  margin-bottom: 32px;
}

.login-form {
  width: 100%;
}

.login-input {
  --el-input-bg-color: #f5f7fa;
}

.login-input :deep(.el-input__inner) {
  height: 50px;
  border-radius: 12px;
  font-size: 15px;
}

.login-button {
  width: 100%;
  height: 50px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.login-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 28px rgba(102, 126, 234, 0.5);
}

.demo-accounts {
  margin-top: 30px;
}

.demo-accounts :deep(.el-divider__text) {
  color: #909399;
  font-size: 12px;
}

.account-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.account-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: #f5f7fa;
  border-radius: 10px;
  font-size: 13px;
  color: #606266;
}

@media (max-width: 900px) {
  .login-container {
    flex-direction: column;
  }
  
  .login-left,
  .login-right {
    width: 100%;
  }
  
  .login-left {
    padding: 40px 30px;
  }
  
  .login-right {
    padding: 40px 30px;
  }
  
  .features {
    grid-template-columns: 1fr;
  }
}
</style>
