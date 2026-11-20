<template>
  <section class="login-page">
    <div class="login-hero">
      <div class="hero-overlay"></div>
      <div class="hero-content">
        <h1>Gestión de Empleados</h1>
        <p>Administra tu equipo, consulta indicadores y gestiona accesos por rol.</p>
      </div>
    </div>

    <div class="login-panel">
      <article class="auth-card">
        <!-- LOGIN -->
        <form v-if="tab === 'login'" class="auth-form" @submit.prevent="login" novalidate>
          <h1 class="card-title">Iniciar sesión</h1>

          <div v-if="GOOGLE_AUTH_ENABLED" class="social-row">
            <a class="social-btn" :href="`${API_URL}/auth/google`" title="Google">
              <svg width="20" height="20" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            </a>
          </div>

          <div v-if="GOOGLE_AUTH_ENABLED" class="divider"><span>o continúa con email</span></div>

          <div class="input-icon">
            <svg class="icon-left" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            <input type="text" v-model="loginForm.email" placeholder="Email" :class="{ invalid: loginErrors.email }" @input="loginErrors.email = ''">
            <button v-if="loginForm.email" type="button" class="clear-btn" @click="loginForm.email = ''; loginErrors.email = ''">&times;</button>
          </div>
          <span v-if="loginErrors.email" class="field-error">{{ loginErrors.email }}</span>

          <div class="input-icon">
            <svg class="icon-left" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <input :type="showLoginPass ? 'text' : 'password'" v-model="loginForm.password" placeholder="Contraseña" :class="{ invalid: loginErrors.password }" @input="loginErrors.password = ''">
            <button type="button" class="toggle-pass" @click="showLoginPass = !showLoginPass" tabindex="-1">
              <svg v-if="!showLoginPass" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              <svg v-else xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
            </button>
          </div>
          <span v-if="loginErrors.password" class="field-error">{{ loginErrors.password }}</span>

          <button class="btn btn-gradient" type="submit" :disabled="loading">
            {{ loading ? 'Ingresando…' : 'Iniciar sesión' }}
          </button>

          <div class="demo-access">
            <span>¿Solo quieres probarlo? Entra con una cuenta demo</span>
            <div class="demo-buttons">
              <button
                v-for="account in DEMO_ACCOUNTS"
                :key="account.email"
                type="button"
                class="btn btn-demo"
                :disabled="loading"
                @click="loginAsDemo(account)"
              >
                {{ account.label }}
              </button>
            </div>
          </div>

          <p class="card-footer">¿No tienes cuenta? <a href="#" @click.prevent="switchTab('register')">Regístrate</a></p>
        </form>

        <!-- REGISTER -->
        <form v-if="tab === 'register'" class="auth-form" @submit.prevent="register" novalidate>
          <h1 class="card-title">Crear cuenta</h1>

          <div v-if="GOOGLE_AUTH_ENABLED" class="social-row">
            <a class="social-btn" :href="`${API_URL}/auth/google`" title="Google">
              <svg width="20" height="20" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            </a>
          </div>

          <div v-if="GOOGLE_AUTH_ENABLED" class="divider"><span>o continúa con email</span></div>

          <div class="input-icon">
            <svg class="icon-left" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            <input type="text" v-model="registerForm.nombre" placeholder="Nombre" :class="{ invalid: regErrors.nombre }" @input="regErrors.nombre = ''">
          </div>
          <span v-if="regErrors.nombre" class="field-error">{{ regErrors.nombre }}</span>

          <div class="input-icon">
            <svg class="icon-left" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            <input type="text" v-model="registerForm.email" placeholder="Email" :class="{ invalid: regErrors.email }" @input="regErrors.email = ''">
          </div>
          <span v-if="regErrors.email" class="field-error">{{ regErrors.email }}</span>

          <div class="input-icon">
            <svg class="icon-left" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <input :type="showRegPass ? 'text' : 'password'" v-model="registerForm.password" placeholder="Contraseña (mín. 8, letras y números)" :class="{ invalid: regErrors.password }" @input="regErrors.password = ''">
            <button type="button" class="toggle-pass" @click="showRegPass = !showRegPass" tabindex="-1">
              <svg v-if="!showRegPass" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              <svg v-else xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
            </button>
          </div>
          <span v-if="regErrors.password" class="field-error">{{ regErrors.password }}</span>

          <div class="input-icon">
            <svg class="icon-left" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <input :type="showRegPass2 ? 'text' : 'password'" v-model="registerForm.confirmPassword" placeholder="Confirmar contraseña" :class="{ invalid: regErrors.confirmPassword }" @input="regErrors.confirmPassword = ''">
            <button type="button" class="toggle-pass" @click="showRegPass2 = !showRegPass2" tabindex="-1">
              <svg v-if="!showRegPass2" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              <svg v-else xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
            </button>
          </div>
          <span v-if="regErrors.confirmPassword" class="field-error">{{ regErrors.confirmPassword }}</span>

          <button class="btn btn-gradient" type="submit" :disabled="loading">Crear Cuenta</button>

          <p class="card-footer">¿Ya tienes cuenta? <a href="#" @click.prevent="switchTab('login')">Inicia sesión</a></p>
        </form>

        <output v-if="message" :class="['message', messageType]">{{ message }}</output>
        <div v-if="loading" class="spinner"></div>
      </article>
    </div>
  </section>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { API_URL, GOOGLE_AUTH_ENABLED } from '../config.js'
import { setSession } from '../auth.js'
import { api } from '../api.js'

// Cuentas públicas de demostración (el servidor no les permite eliminar datos)
const DEMO_ACCOUNTS = [
  { label: 'Administrador demo', email: 'admin@demo.com', password: 'Demo1234' },
  { label: 'Consulta demo', email: 'consulta@demo.com', password: 'Demo1234' },
]

const router = useRouter()
const route = useRoute()

const tab = ref('login')
const loading = ref(false)
const message = ref('')
const messageType = ref('')
const showLoginPass = ref(false)
const showRegPass = ref(false)
const showRegPass2 = ref(false)

const loginForm = reactive({ email: '', password: '' })
const registerForm = reactive({ nombre: '', email: '', password: '', confirmPassword: '' })

const loginErrors = reactive({ email: '', password: '' })
const regErrors = reactive({ nombre: '', email: '', password: '', confirmPassword: '' })

  const emailRegex = /^[^\s@]{2,}@[^\s@]{2,}\.[a-zA-Z]{2,}$/

function validateLogin() {
  let valid = true
  loginErrors.email = ''
  loginErrors.password = ''

  if (!loginForm.email.trim()) {
    loginErrors.email = 'El email es obligatorio'
    valid = false
  } else if (!emailRegex.test(loginForm.email.trim())) {
    loginErrors.email = 'Ingresa un email válido (ej: usuario@dominio.com)'
    valid = false
  }

  if (!loginForm.password) {
    loginErrors.password = 'La contraseña es obligatoria'
    valid = false
  }

  return valid
}

function validateRegister() {
  let valid = true
  regErrors.nombre = ''
  regErrors.email = ''
  regErrors.password = ''
  regErrors.confirmPassword = ''

  if (!registerForm.nombre.trim()) {
    regErrors.nombre = 'El nombre es obligatorio'
    valid = false
  } else if (registerForm.nombre.trim().length < 3) {
    regErrors.nombre = 'El nombre debe tener al menos 3 caracteres'
    valid = false
  }

  if (!registerForm.email.trim()) {
    regErrors.email = 'El email es obligatorio'
    valid = false
  } else if (!emailRegex.test(registerForm.email.trim())) {
    regErrors.email = 'Ingresa un email válido (ej: usuario@dominio.com)'
    valid = false
  }

  if (!registerForm.password) {
    regErrors.password = 'La contraseña es obligatoria'
    valid = false
  } else if (registerForm.password.length < 8) {
    regErrors.password = 'La contraseña debe tener al menos 8 caracteres'
    valid = false
  } else if (!/[A-Za-z]/.test(registerForm.password) || !/\d/.test(registerForm.password)) {
    regErrors.password = 'La contraseña debe incluir letras y números'
    valid = false
  }

  if (!registerForm.confirmPassword) {
    regErrors.confirmPassword = 'Confirmá tu contraseña'
    valid = false
  } else if (registerForm.password !== registerForm.confirmPassword) {
    regErrors.confirmPassword = 'Las contraseñas no coinciden'
    valid = false
  }

  return valid
}

function switchTab(target) {
  tab.value = target
  message.value = ''
  loginErrors.email = ''
  loginErrors.password = ''
  regErrors.nombre = ''
  regErrors.email = ''
  regErrors.password = ''
  regErrors.confirmPassword = ''
}

async function authenticate(path, body) {
  loading.value = true
  message.value = ''
  try {
    const data = await api(path, { method: 'POST', body })
    setSession(data.token, data.user)
    router.push('/empleados')
  } catch (error) {
    message.value = error.message
    messageType.value = 'error'
  } finally {
    loading.value = false
  }
}

function login() {
  if (!validateLogin()) return
  authenticate('/auth/login', { email: loginForm.email.trim(), password: loginForm.password })
}

function loginAsDemo(account) {
  loginForm.email = account.email
  loginForm.password = account.password
  authenticate('/auth/login', { email: account.email, password: account.password })
}

function register() {
  if (!validateRegister()) return
  authenticate('/auth/register', {
    nombre: registerForm.nombre.trim(),
    email: registerForm.email.trim(),
    password: registerForm.password,
  })
}

onMounted(() => {
  if (route.query.error === 'auth_failed') {
    message.value = 'No se pudo iniciar sesión con Google'
    messageType.value = 'error'
  }
})
</script>
