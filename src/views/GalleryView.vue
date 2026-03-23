<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useArtifactsStore, type Artifact } from '@/stores/artifacts'
import MediaGenerator from '@/components/MediaGenerator.vue'

const router = useRouter()
const store = useArtifactsStore()

const selectedArtifact = ref<Artifact | null>(null)
const showDetails = ref<Artifact | null>(null)

onMounted(async () => {
  await store.fetchAll()
})

function openMediaGenerator(artifact: Artifact) {
  selectedArtifact.value = artifact
}

function showArtifactDetails(artifact: Artifact) {
  showDetails.value = artifact
}

function onMediaDone() {
  selectedArtifact.value = null
  store.fetchAll()
}

const statusColor: Record<string, string> = {
  pending_media: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
  completed: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
}
const statusLabel: Record<string, string> = {
  pending_media: 'Pending Media',
  completed: 'Completed',
}
</script>

<template>
  <div class="gallery-view">
    <!-- Loading state -->
    <div v-if="store.loading" class="flex flex-col items-center justify-center py-32 gap-4 text-white/30">
      <div class="w-8 h-8 border-2 border-white/10 border-t-[#fd366e] rounded-full animate-spin"></div>
      <span class="text-sm">Loading artifacts…</span>
    </div>

    <!-- Error state -->
    <div v-else-if="store.error" class="m-8 p-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
      {{ store.error }}
    </div>

    <!-- Empty state -->
    <div v-else-if="store.artifacts.length === 0" class="flex flex-col items-center justify-center py-32 gap-5 text-center px-6">
      <div class="p-6 rounded-2xl bg-white/3 border border-white/8">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="1"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/></svg>
      </div>
      <div>
        <h2 class="text-lg font-semibold text-white/70">No artifacts yet</h2>
        <p class="text-white/30 text-sm mt-1">Upload your first 3D model to get started</p>
      </div>
      <button @click="router.push({ name: 'upload' })" class="px-6 py-2.5 rounded-xl bg-[#fd366e] text-sm font-semibold hover:opacity-90 transition">
        Upload first artifact
      </button>
    </div>

    <!-- Gallery grid -->
    <div v-else class="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      <div
        v-for="artifact in store.artifacts"
        :key="artifact.id"
        class="group rounded-2xl border border-white/8 bg-white/3 overflow-hidden hover:border-white/15 transition-all duration-200 hover:-translate-y-0.5"
      >
        <!-- Thumbnail / Placeholder -->
        <div class="relative aspect-video bg-black/40 overflow-hidden">
          <img
            v-if="artifact.thumbnailUrl"
            :src="artifact.thumbnailUrl"
            :alt="artifact.title"
            class="w-full h-full object-cover"
          />
          <div v-else class="w-full h-full flex items-center justify-center">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="1"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
          </div>

          <!-- Video badge -->
          <div v-if="artifact.videoUrl" class="absolute top-2 right-2 bg-black/60 backdrop-blur-sm rounded-lg px-2 py-1 flex items-center gap-1">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="white"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            <span class="text-white text-xs font-medium">360°</span>
          </div>

          <!-- Generate media overlay (visible on hover) -->
          <div
            v-if="artifact.status === 'pending_media'"
            class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center"
          >
            <button
              @click="openMediaGenerator(artifact)"
              class="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#fd366e] text-sm font-semibold hover:opacity-90 active:scale-95 transition-all"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>
              Generate Media
            </button>
          </div>
        </div>

        <!-- Card body -->
        <div class="p-4 space-y-3">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <h3 class="font-semibold text-sm leading-snug truncate">{{ artifact.title }}</h3>
              <p class="text-white/40 text-xs">{{ artifact.era }}</p>
            </div>
            <span
              class="shrink-0 text-xs font-medium px-2 py-0.5 rounded-full border"
              :class="statusColor[artifact.status] ?? 'bg-white/5 text-white/30 border-white/10'"
            >
              {{ statusLabel[artifact.status] ?? artifact.status }}
            </span>
          </div>

          <p class="text-white/40 text-xs line-clamp-2">{{ artifact.description }}</p>

          <div class="flex gap-2 pt-1">
            <button
              v-if="artifact.status === 'pending_media'"
              @click="openMediaGenerator(artifact)"
              class="flex-1 py-1.5 rounded-lg bg-[#fd366e]/15 border border-[#fd366e]/25 text-[#fd366e] text-xs font-semibold hover:bg-[#fd366e]/25 transition"
            >
              Generate Media
            </button>
            <button
              v-else
              @click="showArtifactDetails(artifact)"
              class="flex-1 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white/40 text-xs font-semibold hover:bg-white/8 transition"
            >
              View Details
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- MediaGenerator overlay -->
    <Teleport to="body">
      <MediaGenerator
        v-if="selectedArtifact"
        :artifact="selectedArtifact"
        @close="selectedArtifact = null"
        @done="onMediaDone"
      />
    </Teleport>

    <!-- Artifact Details Modal -->
    <Teleport to="body">
      <div v-if="showDetails" class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
        <div class="relative w-full max-w-2xl bg-[#0d0d14] rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
          <!-- Header -->
          <div class="flex items-center justify-between px-6 py-4 border-b border-white/8">
            <div>
              <h2 class="font-semibold text-white">{{ showDetails.title }}</h2>
              <p class="text-white/40 text-xs">{{ showDetails.era }}</p>
            </div>
            <button @click="showDetails = null" class="text-white/40 hover:text-white transition p-1 rounded-lg hover:bg-white/5">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>

          <!-- Content -->
          <div class="p-6 space-y-6">
            <!-- Preview -->
            <div class="aspect-video bg-black/40 rounded-xl overflow-hidden">
              <img
                v-if="showDetails.thumbnailUrl"
                :src="showDetails.thumbnailUrl"
                :alt="showDetails.title"
                class="w-full h-full object-cover"
              />
              <div v-else class="w-full h-full flex items-center justify-center">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="1"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
              </div>
            </div>

            <!-- Information -->
            <div class="space-y-4">
              <div>
                <h3 class="text-sm font-semibold text-white mb-2">Description</h3>
                <p class="text-white/60 text-sm">{{ showDetails.description }}</p>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div>
                  <h3 class="text-sm font-semibold text-white mb-2">Status</h3>
                  <span
                    class="text-xs font-medium px-2 py-1 rounded-full border"
                    :class="statusColor[showDetails.status] ?? 'bg-white/5 text-white/30 border-white/10'"
                  >
                    {{ statusLabel[showDetails.status] ?? showDetails.status }}
                  </span>
                </div>
                <div>
                  <h3 class="text-sm font-semibold text-white mb-2">Media</h3>
                  <div class="space-y-1">
                    <div v-if="showDetails.thumbnailUrl" class="flex items-center gap-2 text-xs text-white/60">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="12" cy="12" r="4"/></svg>
                      Thumbnail available
                    </div>
                    <div v-if="showDetails.videoUrl" class="flex items-center gap-2 text-xs text-white/60">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="white"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                      360° video available
                    </div>
                  </div>
                </div>
              </div>

              <!-- Actions -->
              <div class="flex gap-3 pt-4">
                <button
                  v-if="showDetails.status === 'pending_media'"
                  @click="openMediaGenerator(showDetails); showDetails = null"
                  class="flex-1 py-2.5 rounded-xl bg-[#fd366e] text-sm font-semibold hover:opacity-90 transition"
                >
                  Generate Media
                </button>
                <button
                  v-else
                  @click="openMediaGenerator(showDetails); showDetails = null"
                  class="flex-1 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white/40 text-sm font-semibold hover:bg-white/8 transition"
                >
                  Update Media
                </button>
                <button
                  @click="showDetails = null"
                  class="flex-1 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white/40 text-sm font-semibold hover:bg-white/8 transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
