import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import { authToken, isAdmin } from '../auth.js'

const routes = [
  { path: '/', name: 'login', component: LoginView },
  {
    path: '/empleados',
    name: 'employees',
    component: () => import('../views/EmployeesView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/usuarios',
    name: 'users',
    component: () => import('../views/UsersAdminView.vue'),
    meta: { requiresAuth: true, requiresAdmin: true },
  },
  { path: '/auth/callback', name: 'callback', component: () => import('../views/CallbackView.vue') },
  // Ruta antigua
  { path: '/users', redirect: '/empleados' },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  if (to.meta.requiresAuth && !authToken.value) return '/'
  if (to.meta.requiresAdmin && !isAdmin.value) return '/empleados'
  if (to.name === 'login' && authToken.value) return '/empleados'
})

export default router
