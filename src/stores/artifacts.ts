import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
  type DocumentData,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'

export interface ArtifactFact {
  text: string
}

export interface Artifact {
  id: string
  title: string
  description: string
  era: string
  originLocation: string
  didYouKnow: string[]
  modelFileId: string
  bucketId: string
  thumbnailUrl: string
  videoUrl: string
  status: 'pending_media' | 'completed'
  createdAt?: unknown
}

const COLLECTION = 'artifacts'

const fromFirestore = (id: string, data: DocumentData): Artifact => ({
  id,
  title: data.title ?? '',
  description: data.description ?? '',
  era: data.era ?? '',
  originLocation: data.originLocation ?? '',
  didYouKnow: data.didYouKnow ?? [],
  modelFileId: data.modelFileId ?? '',
  bucketId: data.bucketId ?? '',
  thumbnailUrl: data.thumbnailUrl ?? '',
  videoUrl: data.videoUrl ?? '',
  status: data.status ?? 'pending_media',
  createdAt: data.createdAt,
})

export const useArtifactsStore = defineStore('artifacts', () => {
  const artifacts = ref<Artifact[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'))
      const snap = await getDocs(q)
      artifacts.value = snap.docs.map((d) => fromFirestore(d.id, d.data()))
    } catch (err) {
      console.error('fetchAll error', err)
      error.value = 'Failed to load artifacts.'
    } finally {
      loading.value = false
    }
  }

  async function createArtifact(
    data: Omit<Artifact, 'id' | 'createdAt'>,
  ): Promise<string> {
    const ref = await addDoc(collection(db, COLLECTION), {
      ...data,
      createdAt: serverTimestamp(),
    })
    await fetchAll()
    return ref.id
  }

  async function updateArtifact(
    id: string,
    data: Partial<Omit<Artifact, 'id' | 'createdAt'>>,
  ) {
    await updateDoc(doc(db, COLLECTION, id), data)
    // Update local state immediately
    const idx = artifacts.value.findIndex((a) => a.id === id)
    if (idx !== -1) {
      artifacts.value[idx] = { ...artifacts.value[idx], ...data } as Artifact
    }
  }

  return { artifacts, loading, error, fetchAll, createArtifact, updateArtifact }
})
