<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useThreeScene } from '@/composables/useThreeScene'
import { uploadBlob, getFileViewUrl } from '@/lib/appwriteStorage'
import { useArtifactsStore, type Artifact } from '@/stores/artifacts'

const props = defineProps<{ artifact: Artifact }>()
const emit = defineEmits<{
  close: []
  done: []
}>()

const store = useArtifactsStore()
const threeScene = useThreeScene()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const phase = ref<'loading' | 'ready' | 'capturing' | 'recording' | 'preview' | 'confirming' | 'done' | 'error'>('loading')
const error = ref<string | null>(null)

// Captured media
const capturedImageBlob = ref<Blob | null>(null)
const capturedImageUrl = ref<string | null>(null)
const capturedVideoBlob = ref<Blob | null>(null)
const capturedVideoUrl = ref<string | null>(null)

const recordingProgress = ref(0)
let recordingTimer: ReturnType<typeof setInterval> | null = null

// Video rotation configuration
const videoRotationConfig = ref({
  xAxis: true,
  yAxis: true,
  zAxis: false,
  xSpeed: 0.5,
  ySpeed: 1,
  zSpeed: 0.3,
  duration: 15000
})

// Get the model URL from Appwrite
const modelUrl = getFileViewUrl(props.artifact.bucketId, props.artifact.modelFileId)

onMounted(async () => {
  await loadScene()
})

onUnmounted(() => {
  cleanup()
})

async function loadScene() {
  phase.value = 'loading'
  error.value = null
  try {
    if (!canvasRef.value) throw new Error('Canvas not ready')
    threeScene.initScene(canvasRef.value, 960, 540)
    await threeScene.loadGLB(modelUrl)
    phase.value = 'ready'
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load model'
    phase.value = 'error'
  }
}

async function captureImage() {
  phase.value = 'capturing'
  error.value = null
  try {
    const blob = await threeScene.captureImage(1920, 1080)
    capturedImageBlob.value = blob
    if (capturedImageUrl.value) URL.revokeObjectURL(capturedImageUrl.value)
    capturedImageUrl.value = URL.createObjectURL(blob)
    phase.value = 'ready' // Allow more captures
  } catch (err) {
    console.error('Image capture failed:', err)
    error.value = err instanceof Error ? err.message : 'Image capture failed'
    phase.value = 'error'
    // Reset to ready after a delay so user can try again
    setTimeout(() => {
      if (phase.value === 'error') {
        phase.value = 'ready'
      }
    }, 3000)
  }
}

async function recordVideo() {
  phase.value = 'recording'
  recordingProgress.value = 0
  error.value = null

  // Animate progress bar over configured duration
  const totalMs = videoRotationConfig.value.duration
  const start = Date.now()
  recordingTimer = setInterval(() => {
    recordingProgress.value = Math.min(
      Math.round(((Date.now() - start) / totalMs) * 100),
      99,
    )
  }, 100)

  try {
    const blob = await threeScene.recordVideo(
      totalMs, 
      1920, 
      1080,
      {
        xAxis: videoRotationConfig.value.xAxis,
        yAxis: videoRotationConfig.value.yAxis,
        zAxis: videoRotationConfig.value.zAxis,
        xSpeed: videoRotationConfig.value.xSpeed,
        ySpeed: videoRotationConfig.value.ySpeed,
        zSpeed: videoRotationConfig.value.zSpeed
      }
    )
    capturedVideoBlob.value = blob
    if (capturedVideoUrl.value) URL.revokeObjectURL(capturedVideoUrl.value)
    capturedVideoUrl.value = URL.createObjectURL(blob)
    recordingProgress.value = 100
    phase.value = 'ready' // Allow more captures
  } catch (err) {
    console.error('Video recording failed:', err)
    error.value = err instanceof Error ? err.message : 'Video recording failed'
    phase.value = 'error'
    // Reset to ready after a delay so user can try again
    setTimeout(() => {
      if (phase.value === 'error') {
        phase.value = 'ready'
      }
    }, 3000)
  } finally {
    if (recordingTimer) { clearInterval(recordingTimer); recordingTimer = null }
  }
}

async function confirmAndUpload() {
  if (!capturedImageBlob.value && !capturedVideoBlob.value) return
  phase.value = 'confirming'
  error.value = null

  try {
    const { bucketId, id } = props.artifact
    const updates: Partial<Artifact> = { status: 'completed' }

    if (capturedImageBlob.value) {
      const imageId = await uploadBlob(
        bucketId,
        capturedImageBlob.value,
        `${id}-thumbnail.png`,
      )
      updates.thumbnailUrl = getFileViewUrl(bucketId, imageId)
    }

    if (capturedVideoBlob.value) {
      const videoId = await uploadBlob(
        bucketId,
        capturedVideoBlob.value,
        `${id}-360.webm`,
      )
      updates.videoUrl = getFileViewUrl(bucketId, videoId)
    }

    await store.updateArtifact(id, updates)
    phase.value = 'done'
    
    // Reset for more captures if needed
    setTimeout(() => {
      capturedImageBlob.value = null
      capturedVideoBlob.value = null
      if (capturedImageUrl.value) URL.revokeObjectURL(capturedImageUrl.value)
      if (capturedVideoUrl.value) URL.revokeObjectURL(capturedVideoUrl.value)
      capturedImageUrl.value = null
      capturedVideoUrl.value = null
      phase.value = 'ready'
    }, 2000)
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Upload failed'
    phase.value = 'error'
    // Reset to ready after a delay so user can try again
    setTimeout(() => {
      if (phase.value === 'error') {
        phase.value = 'ready'
      }
    }, 3000)
  }
}

function cleanup() {
  threeScene.dispose()
  if (recordingTimer) { clearInterval(recordingTimer); recordingTimer = null }
  if (capturedImageUrl.value) URL.revokeObjectURL(capturedImageUrl.value)
  if (capturedVideoUrl.value) URL.revokeObjectURL(capturedVideoUrl.value)
}

function close() {
  cleanup()
  emit('close')
}
function done() {
  cleanup()
  emit('done')
}
</script>

<template>
  <!-- Full-screen overlay -->
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
    <div class="relative w-full h-full max-h-[95vh] bg-[#0d0d14] rounded-2xl border border-white/10 shadow-2xl overflow-hidden flex flex-col">

      <!-- Header -->
      <div class="flex items-center justify-between px-6 py-4 border-b border-white/8 shrink-0">
        <div>
          <h2 class="font-semibold text-white">Generate Media</h2>
          <p class="text-white/40 text-xs">{{ artifact.title }} · {{ artifact.era }}</p>
        </div>
        <button @click="close" class="text-white/40 hover:text-white transition p-1 rounded-lg hover:bg-white/5">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <!-- Body: Canvas + Controls -->
      <div class="flex flex-1 overflow-hidden min-h-0 max-sm:flex-col">

        <!-- Three.js Canvas -->
        <div class="flex-1 relative bg-black min-h-0 max-sm:min-h-[50vh] min-w-0">
          <canvas
            ref="canvasRef"
            class="w-full h-full"
            style="display: block;"
          />

          <!-- Loading overlay on canvas -->
          <div v-if="phase === 'loading'" class="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/70">
            <div class="w-8 h-8 border-2 border-white/10 border-t-[#fd366e] rounded-full animate-spin"></div>
            <span class="text-white/60 text-sm">Loading model…</span>
            <div class="w-48 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div class="h-full bg-[#fd366e] rounded-full transition-all" :style="{ width: threeScene.progress.value + '%' }"></div>
            </div>
          </div>

          <!-- Recording overlay -->
          <div v-if="phase === 'recording'" class="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/50">
            <div class="flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/20 border border-red-500/30">
              <div class="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></div>
              <span class="text-red-400 text-sm font-semibold">Recording…</span>
            </div>
            <div class="w-48 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div class="h-full bg-red-500 rounded-full transition-all" :style="{ width: recordingProgress + '%' }"></div>
            </div>
            <span class="text-white/40 text-xs">{{ recordingProgress }}% · 360° rotation</span>
          </div>

          <!-- Capturing overlay -->
          <div v-if="phase === 'capturing'" class="absolute inset-0 flex items-center justify-center bg-black/40">
            <div class="flex items-center gap-3 px-5 py-3 rounded-xl bg-[#4361ee]/20 border border-[#4361ee]/30">
              <svg class="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="rgba(67,97,238,0.3)" stroke-width="3"/><path d="M12 2a10 10 0 0110 10" stroke="#4361ee" stroke-width="3" stroke-linecap="round"/></svg>
              <span class="text-[#4361ee] text-sm font-semibold">Capturing 1920×1080…</span>
            </div>
          </div>
        </div>

        <!-- Right panel: Controls + Preview -->
        <div class="w-96 shrink-0 border-l border-white/8 flex flex-col overflow-y-auto bg-white/2 max-sm:max-w-full max-sm:border-l-0 max-sm:border-t max-sm:w-full">

          <!-- Controls -->
          <div class="p-5 space-y-3 border-b border-white/8">
            <p class="text-xs text-white/40 font-medium uppercase tracking-wider">Capture</p>

            <!-- Video Rotation Configuration -->
            <div class="space-y-3 p-3 rounded-xl bg-white/2 border border-white/5">
              <p class="text-xs text-white/50 font-medium">Video Rotation Settings</p>
              
              <!-- Duration -->
              <div class="space-y-1">
                <label class="text-xs text-white/40">Duration: {{ videoRotationConfig.duration / 1000 }}s</label>
                <input 
                  v-model.number="videoRotationConfig.duration" 
                  type="range" 
                  min="5000" 
                  max="30000" 
                  step="1000"
                  class="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <!-- Rotation Axes -->
              <div class="space-y-2">
                <p class="text-xs text-white/40">Rotation Axes:</p>
                <div class="flex gap-2">
                  <label class="flex items-center gap-1 text-xs">
                    <input 
                      v-model="videoRotationConfig.xAxis" 
                      type="checkbox" 
                      class="rounded border-white/20 bg-white/10"
                    />
                    X-Axis (Tilt)
                  </label>
                  <label class="flex items-center gap-1 text-xs">
                    <input 
                      v-model="videoRotationConfig.yAxis" 
                      type="checkbox" 
                      class="rounded border-white/20 bg-white/10"
                    />
                    Y-Axis (Spin)
                  </label>
                  <label class="flex items-center gap-1 text-xs">
                    <input 
                      v-model="videoRotationConfig.zAxis" 
                      type="checkbox" 
                      class="rounded border-white/20 bg-white/10"
                    />
                    Z-Axis (Roll)
                  </label>
                </div>
              </div>

              <!-- Speed Controls -->
              <div class="space-y-2">
                <p class="text-xs text-white/40">Rotation Speed:</p>
                <div class="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <label class="text-white/30">X: {{ videoRotationConfig.xSpeed }}x</label>
                    <input 
                      v-model.number="videoRotationConfig.xSpeed" 
                      type="range" 
                      min="0.1" 
                      max="2" 
                      step="0.1"
                      class="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                  <div>
                    <label class="text-white/30">Y: {{ videoRotationConfig.ySpeed }}x</label>
                    <input 
                      v-model.number="videoRotationConfig.ySpeed" 
                      type="range" 
                      min="0.1" 
                      max="2" 
                      step="0.1"
                      class="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                  <div>
                    <label class="text-white/30">Z: {{ videoRotationConfig.zSpeed }}x</label>
                    <input 
                      v-model.number="videoRotationConfig.zSpeed" 
                      type="range" 
                      min="0.1" 
                      max="2" 
                      step="0.1"
                      class="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>

            <!-- Error state -->
            <div v-if="phase === 'error'" class="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
              <div class="flex items-start gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                <div class="flex-1">
                  <p class="font-semibold">Operation failed</p>
                  <p class="mt-1 text-red-400/70">{{ error }}</p>
                </div>
              </div>
              <button @click="loadScene" class="mt-2 w-full py-1.5 rounded-lg bg-red-500/20 border border-red-500/30 hover:bg-red-500/30 transition text-xs font-semibold">
                Retry
              </button>
            </div>

            <!-- Done state -->
            <div v-if="phase === 'done'" class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-semibold text-center">
              ✓ Media saved!
              <p class="text-xs font-normal mt-1 text-emerald-400/70">Firestore document updated</p>
            </div>

            <template v-if="phase !== 'done' && phase !== 'error'">
              <button
                @click="captureImage"
                :disabled="phase === 'loading' || phase === 'capturing' || phase === 'recording' || phase === 'confirming'"
                class="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-[#4361ee]/15 border border-[#4361ee]/25 text-[#4361ee] text-sm font-semibold hover:bg-[#4361ee]/25 disabled:opacity-30 disabled:cursor-not-allowed transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="12" cy="12" r="4"/></svg>
                <span>{{ phase === 'capturing' ? 'Capturing...' : 'Capture Image (1080p)' }}</span>
                <svg v-if="phase === 'capturing'" class="animate-spin ml-auto" width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="rgba(67,97,238,0.3)" stroke-width="3"/><path d="M12 2a10 10 0 0110 10" stroke="#4361ee" stroke-width="3" stroke-linecap="round"/></svg>
              </button>

              <button
                @click="recordVideo"
                :disabled="phase === 'loading' || phase === 'capturing' || phase === 'recording' || phase === 'confirming'"
                class="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-red-500/15 border border-red-500/25 text-red-400 text-sm font-semibold hover:bg-red-500/25 disabled:opacity-30 disabled:cursor-not-allowed transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>
                <span>{{ phase === 'recording' ? 'Recording...' : `Record Video (${videoRotationConfig.duration / 1000}s)` }}</span>
                <div v-if="phase === 'recording'" class="ml-auto flex items-center gap-2">
                  <div class="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                  <span class="text-xs">{{ recordingProgress }}%</span>
                </div>
              </button>
            </template>
          </div>

          <!-- Preview panel -->
          <div v-if="capturedImageUrl || capturedVideoUrl" class="p-5 space-y-4 border-b border-white/8 flex-1 max-sm:max-h-64">
            <p class="text-xs text-white/40 font-medium uppercase tracking-wider">Preview</p>

            <!-- Image preview -->
            <div v-if="capturedImageUrl" class="space-y-1.5">
              <p class="text-xs text-white/40">Thumbnail (PNG 1920×1080)</p>
              <div class="rounded-xl overflow-hidden border border-white/10 aspect-video">
                <img :src="capturedImageUrl" alt="Captured thumbnail" class="w-full h-full object-cover" />
              </div>
            </div>

            <!-- Video preview -->
            <div v-if="capturedVideoUrl" class="space-y-1.5">
              <p class="text-xs text-white/40">360° Video (WebM)</p>
              <div class="rounded-xl overflow-hidden border border-white/10 aspect-video bg-black">
                <video :src="capturedVideoUrl" autoplay loop muted playsinline class="w-full h-full object-cover" />
              </div>
            </div>
          </div>

          <!-- Confirm button -->
          <div v-if="(capturedImageBlob || capturedVideoBlob) && phase !== 'done'" class="p-5 mt-auto shrink-0 bg-white/3 border-t border-white/8">
            <div class="space-y-3">
              <div class="flex items-center gap-2 text-xs text-white/40">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                <span>Ready to upload to Appwrite</span>
              </div>
              <button
                @click="confirmAndUpload"
                :disabled="phase === 'confirming'"
                class="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#fd366e] text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <svg v-if="phase === 'confirming'" class="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" stroke-width="3"/><path d="M12 2a10 10 0 0110 10" stroke="white" stroke-width="3" stroke-linecap="round"/></svg>
                <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                <span>{{ phase === 'confirming' ? 'Uploading…' : 'Confirm & Upload' }}</span>
              </button>
              <p class="text-white/30 text-xs text-center">
                Updates Firestore document with media URLs
              </p>
            </div>
          </div>

          <!-- Done: close button -->
          <div v-if="phase === 'done'" class="p-5 mt-auto shrink-0">
            <button
              @click="done"
              class="w-full py-3 rounded-xl bg-emerald-600 text-sm font-semibold hover:opacity-90 transition"
            >
              Back to Gallery
            </button>
          </div>

        </div>
      </div>
    </div>
  </div>
</template>
