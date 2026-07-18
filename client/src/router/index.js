import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import UsersView from '../views/UsersView.vue'
import { authToken } from '../auth.js'

const routes = [
  { path: '/', name: 'login', component: LoginView },
  { path: '/users', name: 'users', component: UsersView, meta: { requiresAuth: true } },
  { path: '/auth/callback', name: 'callback', component: () => import('../views/CallbackView.vue') }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  if (to.meta.requiresAuth && !authToken.value) {
    next('/')
  } else if (to.name === 'login' && authToken.value) {
    next('/users')
  } else {
    next()
  }
})

export default router
