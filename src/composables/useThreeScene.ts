import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  AmbientLight,
  DirectionalLight,
  Box3,
  Vector3,
  SRGBColorSpace,
  PCFSoftShadowMap,
  ACESFilmicToneMapping,
  type Object3D,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'
import { ref, shallowRef } from 'vue'

export function useThreeScene() {
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  const progress = ref(0)

  let renderer: WebGLRenderer | null = null
  let scene: Scene | null = null
  let camera: PerspectiveCamera | null = null
  let controls: OrbitControls | null = null
  let model: Object3D | null = null
  let animFrameId: number | null = null
  let isDisposed = false

  const modelRef = shallowRef<Object3D | null>(null)

  function initScene(canvas: HTMLCanvasElement, width = 1920, height = 1080) {
    isDisposed = false

    renderer = new WebGLRenderer({
      canvas,
      antialias: true,
      preserveDrawingBuffer: true, // needed for captureImage
      alpha: false,
    })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = PCFSoftShadowMap
    renderer.outputColorSpace = SRGBColorSpace
    renderer.toneMapping = ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.2

    scene = new Scene()

    camera = new PerspectiveCamera(45, width / height, 0.01, 1000)
    camera.position.set(-1, 1.5, 4) // Shifted left to avoid sidebar overlap

    // PBR Lighting setup
    const ambient = new AmbientLight(0xffffff, 0.4)
    scene.add(ambient)

    const key = new DirectionalLight(0xffffff, 2.5)
    key.position.set(5, 8, 5)
    key.castShadow = true
    key.shadow.mapSize.set(2048, 2048)
    scene.add(key)

    const fill = new DirectionalLight(0xc8d8ff, 0.8)
    fill.position.set(-5, 2, -3)
    scene.add(fill)

    const rim = new DirectionalLight(0xffd0a0, 0.6)
    rim.position.set(0, 5, -8)
    scene.add(rim)

    controls = new OrbitControls(camera, canvas)
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.autoRotate = false

    startRenderLoop()
    return { renderer, scene, camera }
  }

  function startRenderLoop() {
    if (isDisposed) return
    animFrameId = requestAnimationFrame(() => {
      startRenderLoop()
      if (controls) controls.update()
      if (renderer && scene && camera) renderer.render(scene, camera)
    })
  }

  async function loadGLB(url: string): Promise<void> {
    if (!scene) throw new Error('Scene not initialized')
    isLoading.value = true
    error.value = null
    progress.value = 0

    // Remove previous model
    if (model) {
      scene.remove(model)
      model = null
    }

    return new Promise((resolve, reject) => {
      const loader = new GLTFLoader()
      loader.load(
        url,
        (gltf) => {
          model = gltf.scene
          // Auto-center and scale
          const box = new Box3().setFromObject(model)
          const size = box.getSize(new Vector3())
          const center = box.getCenter(new Vector3())
          const maxDim = Math.max(size.x, size.y, size.z)
          const scale = 2.5 / maxDim
          model.scale.setScalar(scale)
          model.position.sub(center.multiplyScalar(scale))

          // Enable shadows on all meshes
          model.traverse((child) => {
            if ((child as any).isMesh) {
              child.castShadow = true
              child.receiveShadow = true
            }
          })

          scene!.add(model)
          modelRef.value = model

          // Frame the camera
          if (camera) {
            camera.position.set(-1, 1.2, 3.5) // Shifted left to avoid sidebar overlap
            camera.lookAt(0, 0, 0)
          }

          isLoading.value = false
          progress.value = 100
          resolve()
        },
        (evt) => {
          if (evt.total) {
            progress.value = Math.round((evt.loaded / evt.total) * 100)
          }
        },
        (err) => {
          error.value = 'Failed to load 3D model'
          isLoading.value = false
          reject(err)
        },
      )
    })
  }

  /**
   * Render the current frame to an offscreen canvas and return a PNG Blob.
   */
  async function captureImage(width = 1920, height = 1080): Promise<Blob> {
    if (!renderer || !scene || !camera) throw new Error('Scene not initialized')

    const origW = renderer.domElement.width
    const origH = renderer.domElement.height
    const origAspect = camera.aspect

    renderer.setSize(width, height)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)

    const blob = await new Promise<Blob>((resolve, reject) => {
      renderer!.domElement.toBlob((b) => {
        if (b) resolve(b)
        else reject(new Error('Canvas toBlob returned null'))
      }, 'image/png')
    })

    // Restore original size
    renderer.setSize(origW, origH)
    camera.aspect = origAspect
    camera.updateProjectionMatrix()

    return blob
  }

  /**
   * Animate model with configurable rotation and record via MediaRecorder → WebM Blob.
   */
  async function recordVideo(
    durationMs = 15000,
    width = 1920,
    height = 1080,
    rotationOptions: {
      xAxis?: boolean
      yAxis?: boolean
      zAxis?: boolean
      xSpeed?: number
      ySpeed?: number
      zSpeed?: number
    } = {}
  ): Promise<Blob> {
    if (!renderer || !scene || !camera || !model)
      throw new Error('Scene or model not ready')

    const {
      xAxis = true,
      yAxis = true,
      zAxis = false,
      xSpeed = 1,
      ySpeed = 1,
      zSpeed = 0.5
    } = rotationOptions

    const origW = renderer.domElement.width
    const origH = renderer.domElement.height
    const origAspect = camera.aspect

    renderer.setSize(width, height)
    camera.aspect = width / height
    camera.updateProjectionMatrix()

    // Stop the normal RAF loop temporarily
    if (animFrameId !== null) {
      cancelAnimationFrame(animFrameId)
      animFrameId = null
    }

    const stream = renderer.domElement.captureStream(60)
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm'
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 8_000_000 })
    const chunks: BlobPart[] = []
    recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data) }

    recorder.start(100)

    const startTime = performance.now()
    const startRotation = {
      x: model.rotation.x,
      y: model.rotation.y,
      z: model.rotation.z
    }

    await new Promise<void>((resolve) => {
      const frame = () => {
        const elapsed = performance.now() - startTime
        const t = Math.min(elapsed / durationMs, 1)

        // Apply rotation based on configuration
        if (xAxis && model) {
          model.rotation.x = startRotation.x + (t * Math.PI * 2 * xSpeed)
        }
        if (yAxis && model) {
          model.rotation.y = startRotation.y + (t * Math.PI * 2 * ySpeed)
        }
        if (zAxis && model) {
          model.rotation.z = startRotation.z + (t * Math.PI * 2 * zSpeed)
        }

        if (controls) controls.update()
        renderer!.render(scene!, camera!)

        if (elapsed < durationMs) {
          requestAnimationFrame(frame)
        } else {
          recorder.stop()
          resolve()
        }
      }
      requestAnimationFrame(frame)
    })

    // Wait for recorder to flush
    await new Promise<void>((res) => { recorder.onstop = () => res() })

    // Restore
    renderer.setSize(origW, origH)
    camera.aspect = origAspect
    camera.updateProjectionMatrix()
    startRenderLoop()

    return new Blob(chunks, { type: mimeType })
  }

  function dispose() {
    isDisposed = true
    if (animFrameId !== null) {
      cancelAnimationFrame(animFrameId)
      animFrameId = null
    }
    controls?.dispose()
    renderer?.dispose()
    scene = null
    camera = null
    renderer = null
    controls = null
    model = null
    modelRef.value = null
  }

  return {
    isLoading,
    error,
    progress,
    modelRef,
    initScene,
    loadGLB,
    captureImage,
    recordVideo,
    dispose,
  }
}
