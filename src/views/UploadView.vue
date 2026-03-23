<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useArtifactsStore } from '@/stores/artifacts'
import { uploadChunked, getFileViewUrl } from '@/lib/appwriteStorage'

const router = useRouter()
const artifactsStore = useArtifactsStore()

const BUCKET_ID = import.meta.env.VITE_APPWRITE_BUCKET_ID as string

// ─── Step state ────────────────────────────────────────────────────────────────
const step = ref<1 | 2 | 3>(1)
const steps = ['Preview', 'Metadata', 'Upload']

// ─── Step 1: File & Preview ────────────────────────────────────────────────────
const fileInput = ref<HTMLInputElement | null>(null)
const selectedFile = ref<File | null>(null)
const blobUrl = ref<string | null>(null)
const fileError = ref<string | null>(null)

function handleFilePick(e: Event) {
  fileError.value = null
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  if (!file.name.match(/\.(glb|gltf)$/i)) {
    fileError.value = 'Please select a .glb or .gltf file.'
    return
  }
  // Revoke previous blob
  if (blobUrl.value) URL.revokeObjectURL(blobUrl.value)
  selectedFile.value = file
  blobUrl.value = URL.createObjectURL(file)
}

onUnmounted(() => {
  if (blobUrl.value) URL.revokeObjectURL(blobUrl.value)
})

const fileSize = computed(() => {
  if (!selectedFile.value) return ''
  const mb = selectedFile.value.size / 1024 / 1024
  return mb < 1 ? `${(mb * 1024).toFixed(0)} KB` : `${mb.toFixed(1)} MB`
})

// ─── Step 2: Metadata Form ─────────────────────────────────────────────────────
const title = ref('')
const description = ref('')
const era = ref('')
const originLocation = ref('')
const didYouKnow = ref<string[]>([''])
const metaError = ref<string | null>(null)

const ERA_OPTIONS = [
  'Prehistoric', 'Ancient (3000–500 BC)', 'Classical (500 BC–500 AD)',
  'Medieval (500–1500)', '16th Century', '17th Century', '18th Century',
  '19th Century', '20th Century', 'Modern',
]

function addFact() { didYouKnow.value.push('') }
function removeFact(i: number) {
  didYouKnow.value.splice(i, 1)
  if (didYouKnow.value.length === 0) didYouKnow.value.push('')
}

function validateMeta(): boolean {
  metaError.value = null
  if (!title.value.trim()) { metaError.value = 'Title is required.'; return false }
  if (!description.value.trim()) { metaError.value = 'Description is required.'; return false }
  if (!era.value) { metaError.value = 'Era is required.'; return false }
  return true
}

// ─── Step 3: Upload ────────────────────────────────────────────────────────────
const uploadProgress = ref(0)
const uploadStatus = ref<'idle' | 'uploading' | 'saving' | 'done' | 'error'>('idle')
const uploadError = ref<string | null>(null)
const createdId = ref<string | null>(null)

async function startUpload() {
  if (!selectedFile.value) return
  uploadStatus.value = 'uploading'
  uploadError.value = null
  uploadProgress.value = 0

  try {
    // Upload model binary to Appwrite
    const appwriteFile = await uploadChunked(
      BUCKET_ID,
      selectedFile.value,
      (pct) => { uploadProgress.value = pct },
    )

    uploadStatus.value = 'saving'

    // Save metadata to Firestore
    const facts = didYouKnow.value.filter((f) => f.trim().length > 0)
    const id = await artifactsStore.createArtifact({
      title: title.value.trim(),
      description: description.value.trim(),
      era: era.value,
      originLocation: originLocation.value.trim(),
      didYouKnow: facts,
      modelFileId: appwriteFile.$id,
      bucketId: BUCKET_ID,
      thumbnailUrl: '',
      videoUrl: '',
      status: 'pending_media',
    })
    createdId.value = id
    uploadStatus.value = 'done'
  } catch (err: unknown) {
    uploadStatus.value = 'error'
    uploadError.value = err instanceof Error ? err.message : 'Upload failed.'
  }
}

function goToGallery() { router.push({ name: 'gallery' }) }
function resetWizard() {
  step.value = 1
  selectedFile.value = null
  if (blobUrl.value) { URL.revokeObjectURL(blobUrl.value); blobUrl.value = null }
  title.value = ''; description.value = ''; era.value = ''; originLocation.value = ''
  didYouKnow.value = ['']
  uploadProgress.value = 0; uploadStatus.value = 'idle'; uploadError.value = null; createdId.value = null
}
</script>

<template>
  <div class="upload-view py-6">
    <!-- Step indicator -->
    <div class="px-6 py-5 flex items-center gap-0 max-w-3xl mx-auto">
      <template v-for="(s, i) in steps" :key="i">
        <div class="flex items-center gap-2">
          <div
            class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300"
            :class="step > i + 1 ? 'bg-[#fd366e] text-white' : step === i + 1 ? 'bg-[#fd366e]/20 border border-[#fd366e]/50 text-[#fd366e]' : 'bg-white/5 border border-white/10 text-white/30'"
          >
            <svg v-if="step > i + 1" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
            <span v-else>{{ i + 1 }}</span>
          </div>
          <span class="text-sm" :class="step === i + 1 ? 'text-white' : 'text-white/30'">{{ s }}</span>
        </div>
        <div v-if="i < steps.length - 1" class="flex-1 h-px mx-3" :class="step > i + 1 ? 'bg-[#fd366e]/40' : 'bg-white/8'"></div>
      </template>
    </div>

    <div class="max-w-3xl mx-auto px-6 pb-16">

      <!-- ═══ STEP 1: File & Preview ═══ -->
      <div v-if="step === 1" class="space-y-6">
        <!-- Drop zone -->
        <div
          class="border-2 border-dashed border-white/15 rounded-2xl p-10 text-center cursor-pointer hover:border-[#fd366e]/50 hover:bg-[#fd366e]/5 transition-all duration-200"
          @click="fileInput?.click()"
        >
          <div class="mb-4 inline-flex p-4 rounded-xl bg-white/5">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="1.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
          </div>
          <p class="text-white/70 font-medium">Click to pick a 3D model</p>
          <p class="text-white/30 text-sm mt-1">Supported: .glb, .gltf</p>
          <input ref="fileInput" type="file" accept=".glb,.gltf" class="hidden" @change="handleFilePick" />
        </div>

        <p v-if="fileError" class="text-red-400 text-sm flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          {{ fileError }}
        </p>

        <!-- model-viewer preview -->
        <div v-if="blobUrl" class="rounded-2xl overflow-hidden border border-white/10 bg-black/40">
          <model-viewer
            :src="blobUrl"
            auto-rotate
            camera-controls
            shadow-intensity="1"
            style="width:100%;height:400px;background:transparent;"
          />
          <div class="px-4 py-3 border-t border-white/8 flex items-center justify-between">
            <div>
              <p class="text-sm font-medium">{{ selectedFile?.name }}</p>
              <p class="text-white/40 text-xs">{{ fileSize }}</p>
            </div>
            <button @click="fileInput?.click()" class="text-xs text-[#fd366e] hover:underline">Change file</button>
          </div>
        </div>

        <div class="flex justify-end">
          <button
            class="px-6 py-2.5 rounded-xl bg-[#fd366e] font-semibold text-sm hover:opacity-90 transition disabled:opacity-30"
            :disabled="!selectedFile"
            @click="step = 2"
          >
            Continue → Metadata
          </button>
        </div>
      </div>

      <!-- ═══ STEP 2: Metadata Form ═══ -->
      <div v-if="step === 2" class="space-y-5">
        <div class="grid grid-cols-1 gap-5">

          <div class="space-y-1.5">
            <label class="text-sm text-white/60 font-medium">Title *</label>
            <input v-model="title" type="text" placeholder="e.g., Ancient Greek Amphora"
              class="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/20 focus:outline-none focus:border-[#fd366e]/50 focus:bg-white/7 transition text-sm" />
          </div>

          <div class="space-y-1.5">
            <label class="text-sm text-white/60 font-medium">Description *</label>
            <textarea v-model="description" rows="4" placeholder="Describe the artifact, its historical context and significance…"
              class="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/20 focus:outline-none focus:border-[#fd366e]/50 focus:bg-white/7 transition text-sm resize-none" />
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1.5">
              <label class="text-sm text-white/60 font-medium">Era *</label>
              <select v-model="era"
                class="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-[#fd366e]/50 transition text-sm">
                <option value="" class="bg-[#1a1a2e]">Select era…</option>
                <option v-for="opt in ERA_OPTIONS" :key="opt" :value="opt" class="bg-[#1a1a2e]">{{ opt }}</option>
              </select>
            </div>
            <div class="space-y-1.5">
              <label class="text-sm text-white/60 font-medium">Origin Location</label>
              <input v-model="originLocation" type="text" placeholder="e.g., Athens, Greece"
                class="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/20 focus:outline-none focus:border-[#fd366e]/50 transition text-sm" />
            </div>
          </div>

          <!-- Did You Know facts -->
          <div class="space-y-2.5">
            <label class="text-sm text-white/60 font-medium">Did You Know? (facts)</label>
            <div v-for="(_, i) in didYouKnow" :key="i" class="flex gap-2">
              <input v-model="didYouKnow[i]" type="text" :placeholder="`Fact ${i + 1}…`"
                class="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/20 focus:outline-none focus:border-[#fd366e]/50 transition text-sm" />
              <button @click="removeFact(i)" class="px-3 py-2.5 rounded-xl bg-white/5 hover:bg-red-500/20 text-white/40 hover:text-red-400 transition text-sm">✕</button>
            </div>
            <button @click="addFact" class="text-sm text-[#fd366e] hover:underline flex items-center gap-1.5">
              <span>+</span> Add fact
            </button>
          </div>
        </div>

        <p v-if="metaError" class="text-red-400 text-sm flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          {{ metaError }}
        </p>

        <div class="flex justify-between">
          <button @click="step = 1" class="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/8 text-sm transition">← Back</button>
          <button
            class="px-6 py-2.5 rounded-xl bg-[#fd366e] font-semibold text-sm hover:opacity-90 transition"
            @click="() => { if (validateMeta()) { step = 3; startUpload() } }"
          >
            Upload Model →
          </button>
        </div>
      </div>

      <!-- ═══ STEP 3: Upload Progress ═══ -->
      <div v-if="step === 3" class="space-y-8">
        <div class="rounded-2xl border border-white/10 bg-white/3 p-8 text-center space-y-6">

          <!-- Uploading -->
          <template v-if="uploadStatus === 'uploading'">
            <div class="inline-flex p-4 rounded-2xl bg-[#4361ee]/10 mb-2">
              <svg class="animate-spin" width="32" height="32" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="rgba(67,97,238,0.2)" stroke-width="3"/>
                <path d="M12 2a10 10 0 0110 10" stroke="#4361ee" stroke-width="3" stroke-linecap="round"/>
              </svg>
            </div>
            <h2 class="text-lg font-semibold">Uploading model…</h2>
            <p class="text-white/40 text-sm">{{ uploadProgress }}% — Uploading to Appwrite Storage</p>
            <div class="w-full h-2 bg-white/8 rounded-full overflow-hidden">
              <div class="h-full bg-[#4361ee] rounded-full transition-all duration-300" :style="{ width: uploadProgress + '%' }"></div>
            </div>
          </template>

          <!-- Saving -->
          <template v-else-if="uploadStatus === 'saving'">
            <div class="inline-flex p-4 rounded-2xl bg-purple-500/10 mb-2">
              <svg class="animate-pulse" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" stroke-width="1.5"><path d="M4 7h16M4 12h16M4 17h10"/></svg>
            </div>
            <h2 class="text-lg font-semibold">Saving metadata…</h2>
            <p class="text-white/40 text-sm">Creating Firestore document</p>
          </template>

          <!-- Done -->
          <template v-else-if="uploadStatus === 'done'">
            <div class="inline-flex p-4 rounded-2xl bg-green-500/10 mb-2">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            </div>
            <h2 class="text-lg font-semibold text-green-400">Upload complete!</h2>
            <p class="text-white/50 text-sm">Artifact saved. Generate thumbnail + video from the gallery.</p>
            <div class="flex gap-3 justify-center mt-4">
              <button @click="goToGallery" class="px-6 py-2.5 rounded-xl bg-[#fd366e] font-semibold text-sm hover:opacity-90 transition">View in Gallery</button>
              <button @click="resetWizard" class="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/8 text-sm transition">Upload another</button>
            </div>
          </template>

          <!-- Error -->
          <template v-else-if="uploadStatus === 'error'">
            <div class="inline-flex p-4 rounded-2xl bg-red-500/10 mb-2">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
            </div>
            <h2 class="text-lg font-semibold text-red-400">Upload failed</h2>
            <p class="text-white/50 text-sm">{{ uploadError }}</p>
            <div class="flex gap-3 justify-center mt-4">
              <button @click="step = 2" class="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/8 text-sm transition">← Back to form</button>
              <button @click="startUpload" class="px-6 py-2.5 rounded-xl bg-[#fd366e] font-semibold text-sm hover:opacity-90 transition">Retry</button>
            </div>
          </template>

        </div>
      </div>
    </div>
  </div>
</template>
