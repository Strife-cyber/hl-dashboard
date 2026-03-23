<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

const email = ref('')
const password = ref('')
const showPassword = ref(false)

const handleLogin = async () => {
  const success = await auth.login(email.value, password.value)
  if (success) {
    router.push({ name: 'dashboard' })
  }
}
</script>

<template>
  <div class="login-root">
    <!-- Animated background orbs -->
    <div class="orb orb-1"></div>
    <div class="orb orb-2"></div>
    <div class="orb orb-3"></div>

    <div class="login-card">
      <!-- Logo area -->
      <div class="logo-area">
        <div class="logo-icon">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14 2C7.373 2 2 7.373 2 14s5.373 12 12 12 12-5.373 12-12S20.627 2 14 2zm0 4a3 3 0 110 6 3 3 0 010-6zm0 16.2a8.64 8.64 0 01-7.2-3.84C6.84 16.2 11.52 15 14 15s7.16 1.2 7.2 3.36A8.64 8.64 0 0114 22.2z" fill="#FD366E"/>
          </svg>
        </div>
        <div class="logo-text">
          <h1>Welcome back</h1>
          <p>Sign in to your HL Dashboard</p>
        </div>
      </div>

      <!-- Error banner -->
      <Transition name="fade">
        <div v-if="auth.error" class="error-banner" @click="auth.clearError()">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <span>{{ auth.error }}</span>
          <span class="error-dismiss">✕</span>
        </div>
      </Transition>

      <!-- Form -->
      <form @submit.prevent="handleLogin" class="login-form">
        <div class="field-group">
          <label for="email">Email address</label>
          <div class="input-wrap">
            <svg class="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
            </svg>
            <input
              id="email"
              v-model="email"
              type="email"
              placeholder="you@example.com"
              autocomplete="email"
              required
            />
          </div>
        </div>

        <div class="field-group">
          <label for="password">Password</label>
          <div class="input-wrap">
            <svg class="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
            </svg>
            <input
              id="password"
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="••••••••"
              autocomplete="current-password"
              required
            />
            <button type="button" class="toggle-pw" @click="showPassword = !showPassword" tabindex="-1">
              <svg v-if="!showPassword" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
              </svg>
              <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            </button>
          </div>
        </div>

        <button type="submit" class="login-btn" :class="{ loading: auth.loading }" :disabled="auth.loading">
          <svg v-if="auth.loading" class="spin" width="18" height="18" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" stroke-width="3"/>
            <path d="M12 2a10 10 0 0110 10" stroke="white" stroke-width="3" stroke-linecap="round"/>
          </svg>
          <span>{{ auth.loading ? 'Signing in…' : 'Sign in' }}</span>
        </button>
      </form>

      <p class="footer-note">
        Secured by <span class="brand">Appwrite</span>
      </p>
    </div>
  </div>
</template>

<style scoped>
.login-root {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0d0d14;
  position: relative;
  overflow: hidden;
}

/* Animated gradient orbs */
.orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.25;
  animation: drift 12s ease-in-out infinite;
}
.orb-1 {
  width: 480px; height: 480px;
  background: radial-gradient(circle, #FD366E, #9b1fe8);
  top: -120px; left: -120px;
  animation-duration: 14s;
}
.orb-2 {
  width: 360px; height: 360px;
  background: radial-gradient(circle, #4361ee, #3a0ca3);
  bottom: -80px; right: -80px;
  animation-duration: 11s;
  animation-delay: -4s;
}
.orb-3 {
  width: 280px; height: 280px;
  background: radial-gradient(circle, #7209b7, #560bad);
  top: 50%; left: 50%;
  transform: translate(-50%, -50%);
  animation-duration: 16s;
  animation-delay: -8s;
}

@keyframes drift {
  0%, 100% { transform: translate(0, 0) scale(1); }
  33% { transform: translate(30px, -20px) scale(1.06); }
  66% { transform: translate(-20px, 30px) scale(0.95); }
}

/* Glass card */
.login-card {
  position: relative;
  z-index: 10;
  width: 100%;
  max-width: 420px;
  margin: 1.5rem;
  padding: 2.5rem;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 24px;
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  box-shadow:
    0 0 0 1px rgba(255,255,255,0.05) inset,
    0 32px 80px rgba(0,0,0,0.5);
}

/* Logo */
.logo-area {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  margin-bottom: 2rem;
}
.logo-icon {
  width: 52px; height: 52px;
  display: flex; align-items: center; justify-content: center;
  background: rgba(253, 54, 110, 0.12);
  border: 1px solid rgba(253, 54, 110, 0.25);
  border-radius: 14px;
  flex-shrink: 0;
}
.logo-text h1 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #f0f0f5;
  margin: 0;
  line-height: 1.3;
}
.logo-text p {
  font-size: 0.8rem;
  color: rgba(240, 240, 245, 0.45);
  margin: 0;
}

/* Error banner */
.error-banner {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  background: rgba(255, 69, 58, 0.12);
  border: 1px solid rgba(255, 69, 58, 0.3);
  border-radius: 10px;
  color: #ff6b6b;
  font-size: 0.85rem;
  margin-bottom: 1.25rem;
  cursor: pointer;
}
.error-dismiss {
  margin-left: auto;
  opacity: 0.6;
  font-size: 0.75rem;
}

/* Form */
.login-form {
  display: flex;
  flex-direction: column;
  gap: 1.125rem;
}
.field-group {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}
.field-group label {
  font-size: 0.8rem;
  font-weight: 500;
  color: rgba(240, 240, 245, 0.6);
  letter-spacing: 0.02em;
}
.input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.input-icon {
  position: absolute;
  left: 0.875rem;
  color: rgba(240, 240, 245, 0.3);
  pointer-events: none;
}
.input-wrap input {
  width: 100%;
  padding: 0.75rem 2.8rem 0.75rem 2.6rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  color: #f0f0f5;
  font-size: 0.9rem;
  font-family: inherit;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
}
.input-wrap input::placeholder {
  color: rgba(240, 240, 245, 0.2);
}
.input-wrap input:focus {
  border-color: rgba(253, 54, 110, 0.5);
  box-shadow: 0 0 0 3px rgba(253, 54, 110, 0.1);
  background: rgba(255, 255, 255, 0.07);
}
.toggle-pw {
  position: absolute;
  right: 0.875rem;
  background: none;
  border: none;
  cursor: pointer;
  color: rgba(240, 240, 245, 0.3);
  display: flex;
  align-items: center;
  padding: 0;
  transition: color 0.2s;
}
.toggle-pw:hover {
  color: rgba(240, 240, 245, 0.7);
}

/* Login button */
.login-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  margin-top: 0.5rem;
  padding: 0.85rem;
  background: linear-gradient(135deg, #FD366E, #c41453);
  border: none;
  border-radius: 10px;
  color: white;
  font-size: 0.95rem;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: opacity 0.2s, transform 0.15s, box-shadow 0.2s;
  box-shadow: 0 4px 20px rgba(253, 54, 110, 0.35);
}
.login-btn:hover:not(:disabled) {
  opacity: 0.9;
  transform: translateY(-1px);
  box-shadow: 0 6px 28px rgba(253, 54, 110, 0.45);
}
.login-btn:active:not(:disabled) {
  transform: translateY(0);
}
.login-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}
.spin {
  animation: spin 0.9s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}

.footer-note {
  text-align: center;
  margin-top: 1.75rem;
  margin-bottom: 0;
  font-size: 0.75rem;
  color: rgba(240, 240, 245, 0.25);
}
.brand {
  color: rgba(253, 54, 110, 0.6);
  font-weight: 500;
}

/* Transitions */
.fade-enter-active, .fade-leave-active { transition: opacity 0.25s ease, transform 0.25s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; transform: translateY(-6px); }
</style>
