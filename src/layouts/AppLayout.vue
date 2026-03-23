<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const sidebarOpen = ref(false)

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid', route: 'dashboard' },
  { id: 'upload', label: 'Upload Model', icon: 'upload', route: 'upload' },
  { id: 'gallery', label: 'Gallery', icon: 'gallery', route: 'gallery' },
]

const handleLogout = async () => {
  await auth.logout()
  router.push({ name: 'login' })
}

const isRouteActive = (routeName: string) => {
  return route.name === routeName
}
</script>

<template>
  <div class="app-shell">
    <!-- Mobile overlay -->
    <div v-if="sidebarOpen" class="sidebar-overlay" @click="sidebarOpen = false"></div>

    <!-- Sidebar -->
    <aside class="sidebar" :class="{ open: sidebarOpen }">
      <!-- Brand -->
      <div class="sidebar-brand">
        <div class="brand-icon">
          <svg width="22" height="22" viewBox="0 0 28 28" fill="none">
            <path d="M14 2C7.373 2 2 7.373 2 14s5.373 12 12 12 12-5.373 12-12S20.627 2 14 2zm0 4a3 3 0 110 6 3 3 0 010-6zm0 16.2a8.64 8.64 0 01-7.2-3.84C6.84 16.2 11.52 15 14 15s7.16 1.2 7.2 3.36A8.64 8.64 0 0114 22.2z" fill="#FD366E"/>
          </svg>
        </div>
        <span class="brand-name">HL Dashboard</span>
      </div>

      <!-- Nav -->
      <nav class="sidebar-nav">
        <button
          v-for="item in navItems"
          :key="item.id"
          class="nav-item"
          :class="{ active: isRouteActive(item.id) }"
          @click="router.push({ name: item.route }); sidebarOpen = false"
        >
          <!-- Grid icon -->
          <svg v-if="item.icon === 'grid'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
          <!-- Upload icon -->
          <svg v-if="item.icon === 'upload'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
          <!-- Gallery icon -->
          <svg v-if="item.icon === 'gallery'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
          <span>{{ item.label }}</span>
        </button>
      </nav>

      <!-- User profile -->
      <div class="sidebar-user">
        <div class="user-avatar">{{ auth.user?.name?.charAt(0)?.toUpperCase() || auth.user?.email?.charAt(0)?.toUpperCase() || '?' }}</div>
        <div class="user-info">
          <div class="user-name">{{ auth.user?.name || 'User' }}</div>
          <div class="user-email">{{ auth.user?.email }}</div>
        </div>
        <button class="logout-btn" @click="handleLogout" title="Sign out">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
        </button>
      </div>
    </aside>

    <!-- Main content -->
    <main class="main-content">
      <!-- Topbar -->
      <header class="topbar">
        <button class="menu-toggle" @click="sidebarOpen = !sidebarOpen">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>
        <div class="topbar-title">
          <h1>{{ navItems.find(i => isRouteActive(i.id))?.label || 'Dashboard' }}</h1>
          <span class="topbar-sub">{{ new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) }}</span>
        </div>
        <div class="topbar-actions">
          <div class="status-pill">
            <span class="status-dot"></span>
            Connected
          </div>
        </div>
      </header>

      <div class="content-area">
        <RouterView />
      </div>
    </main>
  </div>
</template>

<style scoped>
/* ——— Layout ——— */
.app-shell {
  display: flex;
  min-height: 100vh;
  background: #0d0d14;
  color: #e0e0ea;
  font-family: inherit;
}

/* ——— Sidebar ——— */
.sidebar {
  width: 240px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: rgba(255,255,255,0.03);
  border-right: 1px solid rgba(255,255,255,0.07);
  padding: 1.25rem 0.75rem;
  transition: transform 0.25s ease;
}

@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    height: 100%;
    z-index: 50;
    transform: translateX(-100%);
  }
  .sidebar.open {
    transform: translateX(0);
  }
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.25rem 0.5rem 1.5rem;
}
.brand-icon {
  width: 36px; height: 36px;
  background: rgba(253,54,110,0.1);
  border: 1px solid rgba(253,54,110,0.2);
  border-radius: 9px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.brand-name {
  font-size: 0.95rem;
  font-weight: 600;
  color: #f0f0f5;
  letter-spacing: -0.01em;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
}
.nav-item {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.625rem 0.75rem;
  border: none;
  background: none;
  border-radius: 9px;
  color: rgba(224,224,234,0.45);
  font-size: 0.88rem;
  font-family: inherit;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
  text-align: left;
  width: 100%;
}
.nav-item:hover {
  background: rgba(255,255,255,0.05);
  color: rgba(224,224,234,0.85);
}
.nav-item.active {
  background: rgba(253,54,110,0.12);
  color: #fd366e;
  border: 1px solid rgba(253,54,110,0.2);
}

.sidebar-user {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.75rem;
  border-top: 1px solid rgba(255,255,255,0.07);
  margin-top: auto;
}
.user-avatar {
  width: 34px; height: 34px;
  background: linear-gradient(135deg, #fd366e, #9b1fe8);
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.85rem;
  font-weight: 700;
  color: white;
  flex-shrink: 0;
}
.user-info { flex: 1; min-width: 0; }
.user-name {
  font-size: 0.82rem;
  font-weight: 600;
  color: #f0f0f5;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.user-email {
  font-size: 0.72rem;
  color: rgba(224,224,234,0.35);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.logout-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: rgba(224,224,234,0.3);
  display: flex;
  align-items: center;
  padding: 4px;
  border-radius: 6px;
  transition: color 0.2s, background 0.2s;
  flex-shrink: 0;
}
.logout-btn:hover {
  color: #fd366e;
  background: rgba(253,54,110,0.1);
}

/* ——— Mobile sidebar overlay ——— */
.sidebar-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  z-index: 40;
}

/* ——— Main content ——— */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

/* ——— Topbar ——— */
.topbar {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid rgba(255,255,255,0.07);
  background: rgba(255,255,255,0.02);
}
.menu-toggle {
  display: none;
  background: none;
  border: none;
  cursor: pointer;
  color: rgba(224,224,234,0.5);
  padding: 4px;
  border-radius: 6px;
}
@media (max-width: 768px) {
  .menu-toggle { display: block; }
}
.topbar-title { flex: 1; }
.topbar-title h1 {
  font-size: 1.1rem;
  font-weight: 600;
  color: #f0f0f5;
  margin: 0;
}
.topbar-sub {
  font-size: 0.75rem;
  color: rgba(224,224,234,0.35);
}
.status-pill {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.35rem 0.75rem;
  background: rgba(16,185,129,0.1);
  border: 1px solid rgba(16,185,129,0.25);
  border-radius: 20px;
  font-size: 0.78rem;
  color: #10b981;
  font-weight: 500;
}
.status-dot {
  width: 7px; height: 7px;
  background: #10b981;
  border-radius: 50%;
  animation: pulse-dot 2s ease-in-out infinite;
}
@keyframes pulse-dot {
  0%,100% { opacity: 1; }
  50% { opacity: 0.4; }
}

/* ——— Content area ——— */
.content-area {
  padding: 1.5rem;
  overflow-y: auto;
  flex: 1;
}
</style>
