<template>
  <div class="login-container">
    <div class="login-bg"></div>
    <div class="login-box">
      <div class="login-header">
        <el-icon :size="48" color="#409EFF"><DataAnalysis /></el-icon>
        <h1 class="title">污染源自动监控系统</h1>
        <p class="subtitle">环保执法调度平台</p>
      </div>
      
      <el-form :model="loginForm" :rules="loginRules" ref="loginFormRef" class="login-form">
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="请输入用户名"
            size="large"
            prefix-icon="User"
          />
        </el-form-item>
        
        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            size="large"
            prefix-icon="Lock"
            show-password
            @keyup.enter="handleLogin"
          />
        </el-form-item>
        
        <el-form-item>
          <el-checkbox v-model="loginForm.remember">记住登录</el-checkbox>
          <span style="float: right; color: #999; font-size: 12px;">默认密码: 123456</span>
        </el-form-item>
        
        <el-button
          type="primary"
          size="large"
          class="login-btn"
          :loading="loading"
          @click="handleLogin"
        >
          登 录
        </el-button>
      </el-form>
      
      <div class="quick-login">
        <span>快速登录：</span>
        <el-tag type="primary" effect="plain" class="quick-tag" @click="quickLogin('admin')">管理员</el-tag>
        <el-tag type="success" effect="plain" class="quick-tag" @click="quickLogin('leader')">局领导</el-tag>
        <el-tag type="warning" effect="plain" class="quick-tag" @click="quickLogin('inspector')">执法员</el-tag>
        <el-tag type="info" effect="plain" class="quick-tag" @click="quickLogin('enterprise')">企业</el-tag>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const loading = ref(false)
const loginFormRef = ref<FormInstance>()

const loginForm = reactive({
  username: 'admin',
  password: '123456',
  remember: false
})

const loginRules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ]
}

async function handleLogin() {
  if (!loginFormRef.value) return
  
  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        const success = await userStore.login(loginForm.username, loginForm.password)
        if (success) {
          ElMessage.success('登录成功')
          const redirect = route.query.redirect as string || '/dashboard'
          router.push(redirect)
        } else {
          ElMessage.error('用户名或密码错误')
        }
      } finally {
        loading.value = false
      }
    }
  })
}

function quickLogin(role: string) {
  const usernameMap: Record<string, string> = {
    admin: 'admin',
    leader: 'leader',
    inspector: 'inspector1',
    enterprise: 'enterprise1'
  }
  loginForm.username = usernameMap[role] || 'admin'
  loginForm.password = '123456'
  handleLogin()
}
</script>

<style scoped lang="scss">
.login-container {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}

.login-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  opacity: 0.9;
  
  &::before {
    content: '';
    position: absolute;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 60%);
    animation: rotate 30s linear infinite;
  }
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.login-box {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 420px;
  padding: 40px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(10px);
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
  
  .title {
    font-size: 24px;
    font-weight: 600;
    color: #333;
    margin: 16px 0 8px 0;
  }
  
  .subtitle {
    font-size: 14px;
    color: #999;
  }
}

.login-form {
  .login-btn {
    width: 100%;
    height: 44px;
    font-size: 16px;
    margin-top: 10px;
  }
}

.quick-login {
  margin-top: 20px;
  text-align: center;
  font-size: 13px;
  color: #999;
  
  .quick-tag {
    margin: 0 4px;
    cursor: pointer;
    transition: all 0.2s;
    
    &:hover {
      opacity: 0.8;
    }
  }
}
</style>
