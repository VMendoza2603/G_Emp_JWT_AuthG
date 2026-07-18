<template>
  <div class="app-bg"></div>
  <Navbar v-if="showNavbar" />
  <router-view />
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import Navbar from './components/Navbar.vue'
import { authToken } from './auth.js'

const route = useRoute()
const hiddenRoutes = ['login', 'callback']

const showNavbar = computed(() => !!authToken.value && !hiddenRoutes.includes(route.name))
</script>
