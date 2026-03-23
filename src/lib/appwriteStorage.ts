import { Storage, ID } from 'appwrite'
import { client } from '@/lib/appwrite'

const storage = new Storage(client)

const CHUNK_SIZE = 5 * 1024 * 1024 // 5 MB

/**
 * Upload a file to Appwrite Storage in 5MB chunks.
 * @param bucketId  Target bucket
 * @param file      File to upload
 * @param onProgress  Callback with 0–100 progress value
 * @returns Appwrite file object
 */
export async function uploadChunked(
  bucketId: string,
  file: File,
  onProgress?: (pct: number) => void,
) {
  const fileId = ID.unique()
  
  // Appwrite Web SDK accepts File/Blob directly in createFile.
  const result = await storage.createFile(
    bucketId,
    fileId,
    file,
    undefined,
    (progress) => {
      // progress.progress is 0-100
      const pct = Math.round(progress.progress)
      onProgress?.(pct)
    },
  )

  onProgress?.(100)
  return result
}

/**
 * Get a public view URL for an Appwrite file.
 */
export function getFileViewUrl(bucketId: string, fileId: string): string {
  const endpoint = import.meta.env.VITE_APPWRITE_ENDPOINT as string
  const projectId = import.meta.env.VITE_APPWRITE_PROJECT_ID as string
  return `${endpoint}/storage/buckets/${bucketId}/files/${fileId}/view?project=${projectId}`
}

/**
 * Upload a Blob (e.g., PNG/WebM from canvas capture) to Appwrite Storage.
 */
export async function uploadBlob(
  bucketId: string,
  blob: Blob,
  filename: string,
  onProgress?: (pct: number) => void,
): Promise<string> {
  const file = new File([blob], filename, { type: blob.type })
  const result = await uploadChunked(bucketId, file, onProgress)
  return result.$id
}

export { storage }
