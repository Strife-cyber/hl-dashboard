<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { account } from '@/lib/appwrite'
import type { Models } from 'appwrite'

const auth = useAuthStore()

const sessions = ref<Models.Session[]>([])
const logs = ref<Models.Log[]>([])
const dataLoading = ref(true)
const activeNav = ref('dashboard')

const navItems = [
  { id: 'dashboard', label: 'Overview' },
  { id: 'sessions', label: 'Sessions' },
  { id: 'logs', label: 'Activity' },
  { id: 'account', label: 'Security' },
]

const stats = computed(() => [
  {
    label: 'Active Sessions',
    value: sessions.value.length,
    icon: 'monitor',
    color: '#4361ee',
    bg: 'rgba(67,97,238,0.1)',
    glow: 'rgba(67,97,238,0.3)',
  },
  {
    label: 'Account Status',
    value: auth.user?.status ? 'Active' : 'Inactive',
    icon: 'shield',
    color: '#10b981',
    bg: 'rgba(16,185,129,0.1)',
    glow: 'rgba(16,185,129,0.3)',
  },
  {
    label: 'Email Verified',
    value: auth.user?.emailVerification ? 'Verified' : 'Pending',
    icon: 'mail',
    color: auth.user?.emailVerification ? '#10b981' : '#f59e0b',
    bg: auth.user?.emailVerification ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
    glow: auth.user?.emailVerification ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)',
  },
  {
    label: 'MFA',
    value: auth.user?.mfa ? 'Enabled' : 'Disabled',
    icon: 'lock',
    color: auth.user?.mfa ? '#10b981' : '#fd366e',
    bg: auth.user?.mfa ? 'rgba(16,185,129,0.1)' : 'rgba(253,54,110,0.1)',
    glow: auth.user?.mfa ? 'rgba(16,185,129,0.3)' : 'rgba(253,54,110,0.3)',
  },
])

const memberSince = computed(() => {
  if (!auth.user?.$createdAt) return '—'
  return new Date(auth.user.$createdAt).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  })
})

const formatDate = (dateStr: string) => new Date(dateStr).toLocaleString('en-US', {
  month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true,
})

onMounted(async () => {
  dataLoading.value = true
  try {
    const [sessionRes, logRes] = await Promise.all([
      account.listSessions(),
      account.listLogs({ queries: [], total: false }),
    ])
    sessions.value = sessionRes.sessions
    logs.value = logRes.logs
  } finally {
    dataLoading.value = false
  }
})
</script>

<template>
  <div class="dashboard-page">
    <!-- Loading state -->
    <div v-if="dataLoading" class="loading-state">
      <div class="loader-ring"></div>
      <span>Loading dashboard…</span>
    </div>

    <div v-else class="content-container">
      <!-- Internal Tabs -->
      <div class="tab-header">
        <button 
          v-for="item in navItems" 
          :key="item.id"
          class="tab-link"
          :class="{ active: activeNav === item.id }"
          @click="activeNav = item.id"
        >
          {{ item.label }}
        </button>
      </div>

      <!-- DASHBOARD VIEW -->
      <section v-if="activeNav === 'dashboard'" class="view-section">
        <div class="stats-grid">
          <div v-for="(stat, i) in stats" :key="i" class="stat-card" :style="{ '--card-glow': stat.glow }">
            <div class="stat-icon-wrap" :style="{ background: stat.bg, color: stat.color }">
              <svg v-if="stat.icon === 'monitor'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
              <svg v-if="stat.icon === 'shield'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              <svg v-if="stat.icon === 'mail'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              <svg v-if="stat.icon === 'lock'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
            </div>
            <div class="stat-body">
              <div class="stat-value" :style="{ color: stat.color }">{{ stat.value }}</div>
              <div class="stat-label">{{ stat.label }}</div>
            </div>
          </div>
        </div>

        <div class="info-row">
          <div class="info-card">
            <div class="info-card-header">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              Account Details
            </div>
            <div class="info-row-grid">
              <div class="info-field"><span class="info-label">Name</span><span class="info-val">{{ auth.user?.name || '—' }}</span></div>
              <div class="info-field"><span class="info-label">Email</span><span class="info-val">{{ auth.user?.email }}</span></div>
              <div class="info-field"><span class="info-label">User ID</span><span class="info-val mono text-xs">{{ auth.user?.$id }}</span></div>
              <div class="info-field"><span class="info-label">Member since</span><span class="info-val">{{ memberSince }}</span></div>
            </div>
          </div>

          <div class="info-card">
            <div class="info-card-header">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
              Recent Sessions
            </div>
            <div v-if="sessions.length === 0" class="empty-state-inline">No sessions found</div>
            <div v-else class="mini-list">
              <div v-for="s in sessions.slice(0, 4)" :key="s.$id" class="mini-item">
                <div class="mini-icon">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/></svg>
                </div>
                <div class="mini-info">
                  <span class="mini-title">{{ s.clientName || 'Unknown client' }}</span>
                  <span class="mini-sub">{{ s.osName || '—' }} · {{ formatDate(s.$createdAt) }}</span>
                </div>
                <div class="current-badge" v-if="s.current">Current</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- SESSIONS VIEW -->
      <section v-if="activeNav === 'sessions'" class="view-section">
        <div class="table-card">
          <div class="table-card-header">
            <h2>Active Sessions</h2>
            <span class="badge">{{ sessions.length }}</span>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr><th>Client</th><th>Device / OS</th><th>IP Address</th><th>Country</th><th>Created</th><th>Status</th></tr>
              </thead>
              <tbody>
                <tr v-if="sessions.length === 0"><td colspan="6" class="empty-cell">No active sessions found</td></tr>
                <tr v-for="s in sessions" :key="s.$id">
                  <td>{{ s.clientName || '—' }}</td>
                  <td>{{ [s.deviceBrand, s.osName].filter(Boolean).join(' / ') || '—' }}</td>
                  <td class="mono">{{ s.ip }}</td>
                  <td>{{ s.countryName || '—' }}</td>
                  <td>{{ formatDate(s.$createdAt) }}</td>
                  <td><span class="pill" :class="s.current ? 'pill-green' : 'pill-gray'">{{ s.current ? 'Current' : 'Active' }}</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- LOGS VIEW -->
      <section v-if="activeNav === 'logs'" class="view-section">
        <div class="table-card">
          <div class="table-card-header">
            <h2>Activity Logs</h2>
            <span class="badge">{{ logs.length }}</span>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr><th>Event</th><th>IP</th><th>Location</th><th>Device</th><th>Time</th></tr>
              </thead>
              <tbody>
                <tr v-if="logs.length === 0"><td colspan="5" class="empty-cell">No logs found</td></tr>
                <tr v-for="log in logs" :key="log.time">
                  <td><span class="event-tag">{{ log.event }}</span></td>
                  <td class="mono">{{ log.ip }}</td>
                  <td>{{ [log.countryCode, log.countryName].filter(Boolean).join(' · ') || '—' }}</td>
                  <td>{{ [log.clientName, log.osName].filter(Boolean).join(' / ') || '—' }}</td>
                  <td>{{ formatDate(log.time) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- ACCOUNT VIEW -->
      <section v-if="activeNav === 'account'" class="view-section">
        <div class="account-grid">
          <div class="info-card">
            <div class="info-card-header">Security Overview</div>
            <div class="security-list">
              <div class="security-item">
                <span>Email Verification</span>
                <span class="pill" :class="auth.user?.emailVerification ? 'pill-green' : 'pill-yellow'">{{ auth.user?.emailVerification ? 'Verified' : 'Pending' }}</span>
              </div>
              <div class="security-item">
                <span>Multi-Factor Auth (MFA)</span>
                <span class="pill" :class="auth.user?.mfa ? 'pill-green' : 'pill-red'">{{ auth.user?.mfa ? 'Enabled' : 'Disabled' }}</span>
              </div>
              <div class="security-item">
                <span>Account Status</span>
                <span class="pill" :class="auth.user?.status ? 'pill-green' : 'pill-red'">{{ auth.user?.status ? 'Active' : 'Blocked' }}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.dashboard-page {
  animation: fadeUp 0.4s ease both;
}

.tab-header {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
  padding: 0.25rem;
  background: rgba(255,255,255,0.03);
  border-radius: 12px;
  width: max-content;
}

.tab-link {
  padding: 0.5rem 1rem;
  border: none;
  background: none;
  border-radius: 9px;
  color: rgba(224,224,234,0.4);
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.tab-link:hover {
  color: rgba(224,224,234,0.8);
  background: rgba(255,255,255,0.05);
}

.tab-link.active {
  background: rgba(253,54,110,0.12);
  color: #fd366e;
  border: 1px solid rgba(253,54,110,0.2);
}

.view-section {
  animation: fadeUp 0.3s ease both;
}

/* Reusing styles from previous version but scoped to component */
.stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 1.5rem; }
.stat-card { display: flex; align-items: center; gap: 1rem; padding: 1.25rem; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 14px; }
.stat-icon-wrap { width: 44px; height: 44px; border-radius: 11px; display: flex; align-items: center; justify-content: center; }
.stat-value { font-size: 1.3rem; font-weight: 700; }
.stat-label { font-size: 0.78rem; color: rgba(224,224,234,0.4); }

.info-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem; margin-bottom: 1rem; }
.info-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 14px; padding: 1.25rem; }
.info-card-header { display: flex; align-items: center; gap: 0.5rem; font-size: 0.8rem; font-weight: 600; color: rgba(224,224,234,0.5); text-transform: uppercase; margin-bottom: 1rem; }
.info-row-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
.info-field { display: flex; flex-direction: column; gap: 3px; }
.info-label { font-size: 0.74rem; color: rgba(224,224,234,0.35); }
.info-val { font-size: 0.87rem; color: #e0e0ea; }

.table-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 14px; overflow: hidden; }
.table-card-header { display: flex; align-items: center; gap: 0.75rem; padding: 1.125rem 1.5rem; border-bottom: 1px solid rgba(255,255,255,0.07); }
.badge { background: rgba(255,255,255,0.05); padding: 2px 8px; border-radius: 6px; font-size: 0.75rem; }

.data-table { width: 100%; border-collapse: collapse; }
.data-table th { text-align: left; padding: 1rem 1.5rem; font-size: 0.75rem; color: rgba(224,224,234,0.3); text-transform: uppercase; }
.data-table td { padding: 1rem 1.5rem; font-size: 0.85rem; border-top: 1px solid rgba(255,255,255,0.05); }

.pill { padding: 3px 10px; border-radius: 20px; font-size: 0.72rem; font-weight: 600; }
.pill-green { background: rgba(16,185,129,0.1); color: #10b981; }
.pill-yellow { background: rgba(245,158,11,0.1); color: #f59e0b; }
.pill-red { background: rgba(239,68,68,0.1); color: #ef4444; }
.pill-gray { background: rgba(255,255,255,0.05); color: rgba(224,224,234,0.4); }

.loading-state { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1rem; min-height: 400px; }
.loader-ring { width: 40px; height: 40px; border: 3px solid rgba(255,255,255,0.05); border-top-color: #fd366e; border-radius: 50%; animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes fadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

.security-list { display: flex; flex-direction: column; gap: 0.75rem; }
.security-item { display: flex; justify-content: space-between; align-items: center; padding: 0.75rem; background: rgba(255,255,255,0.02); border-radius: 10px; }

.mini-list { display: flex; flex-direction: column; gap: 0.5rem; }
.mini-item { display: flex; align-items: center; gap: 0.75rem; padding: 0.5rem; background: rgba(255,255,255,0.02); border-radius: 8px; }
.mini-icon { width: 30px; height: 30px; background: rgba(67,97,238,0.1); color: #4361ee; border-radius: 6px; display: flex; align-items: center; justify-content: center; }
.mini-title { font-size: 0.8rem; font-weight: 500; }
.mini-sub { font-size: 0.7rem; color: rgba(224,224,234,0.3); }
.current-badge { font-size: 0.65rem; color: #10b981; background: rgba(16,185,129,0.1); padding: 1px 6px; border-radius: 4px; }
</style>
