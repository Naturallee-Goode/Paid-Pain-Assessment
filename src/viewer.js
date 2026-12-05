import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { getSupportedBodyArea, getSupportedBodyAreaForRegion } from "./body-areas.js";
import { buildMuscleCatalog, getSourceNodeName, parseAnatomyName } from "./muscle-catalog.js";

import { AREA_FOCUS_REGIONS, isWithinArea, getAreaCameraDistance } from "./body-area-focus.mjs";

import { mapMusclesToAreas } from "./muscle-area-mapping.mjs";
import { buildMuscleOptions, createMuscleId } from "./muscle-options.mjs";
import { buildAreaMuscleSearchIndex, findAreaMuscles } from "./area-muscle-search.mjs";
import { bodyMapStore } from "./body-map-store.mjs";
import { easeInOutQuad, getAnimationProgress } from "./animation-timing.mjs";
import { getPossibleMuscleDiagnoses } from "./muscle-diagnoses.mjs";
import { filterMuscleRecordsBySide, matchesSelectedSide } from "./body-side-filter.mjs";
import { MODEL_URL } from "./app-config.mjs";

const scene = new THREE.Scene()

const viewerContainer = document.getElementById("viewer")

const getContainerWidth = () => Math.max(1, viewerContainer.clientWidth || viewerContainer.offsetWidth || 300)
const getContainerHeight = () => Math.max(1, viewerContainer.clientHeight || viewerContainer.offsetHeight || 500)

const camera = new THREE.PerspectiveCamera(75, getContainerWidth() / getContainerHeight(), 0.1, 1000)
const renderer = new THREE.WebGLRenderer({antialias: true, alpha: true})
renderer.localClippingEnabled = true
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
renderer.setSize(getContainerWidth(), getContainerHeight())
renderer.domElement.style.display = "block"
renderer.domElement.style.width = "100%"
renderer.domElement.style.height = getContainerHeight() + "px"
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.1
renderer.outputColorSpace = THREE.SRGBColorSpace
viewerContainer.appendChild(renderer.domElement)

const resizeRenderer = () => {
  const w = getContainerWidth()
  const h = getContainerHeight()
  renderer.setSize(w, h, false)
  renderer.domElement.style.height = `${h}px`
  camera.aspect = w / h
  camera.updateProjectionMatrix()
}

if (typeof ResizeObserver !== 'undefined') {
  new ResizeObserver(resizeRenderer).observe(viewerContainer)
}
window.addEventListener("resize", resizeRenderer)

const ambient = new THREE.AmbientLight(0xffe0cc, 0.35)
scene.add(ambient)
const keyLight = new THREE.DirectionalLight(0xfff0e0, 2.2)
keyLight.position.set(2, 4, 3)
keyLight.castShadow = true
keyLight.shadow.mapSize.width = 2048
keyLight.shadow.mapSize.height = 2048
keyLight.shadow.camera.near = 0.1
keyLight.shadow.camera.far = 20
keyLight.shadow.camera.left = -2
keyLight.shadow.camera.right = 2
keyLight.shadow.camera.top = 2
keyLight.shadow.camera.bottom = -2
keyLight.shadow.bias = -0.001
scene.add(keyLight)
const fillLight = new THREE.DirectionalLight(0xc0d8ff, 0.4)
fillLight.position.set(-3, 2, 1)
scene.add(fillLight)
const rimLight = new THREE.DirectionalLight(0xff9966, 0.6)
rimLight.position.set(0, 3, -4)
scene.add(rimLight)
const bounceLight = new THREE.DirectionalLight(0xff6633, 0.15)
bounceLight.position.set(0, -3, 2)
scene.add(bounceLight)

const controls = new OrbitControls(camera, renderer.domElement)
controls.target.set(0, 0.85, 0)
controls.enableDamping = true
controls.dampingFactor = 0.05

controls.addEventListener('start', () => {
  if (animating) {
    animating = false
  }
})

renderer.domElement.addEventListener('wheel', () => {
  if (animating) {
    animating = false
  }
}, { passive: true })

const raycaster = new THREE.Raycaster()
const pointer = new THREE.Vector2()
const bodyMeshes = []
const meshVolume = new Map()
const meshMatName = new Map()
const meshSourceName = new Map()
const meshSide = new Map()
const meshBaseAppearance = new Map()
const muscleCatalog = []
let bodyAreaMuscles = {}
let muscleRecordsById = new Map()
let areaSearchIndex = new Map()
// Follow-up muscle-list UI can consume this without changing catalog ownership.
export function getMusclesForArea(areaId) {
  return Object.hasOwn(bodyAreaMuscles, areaId) ? [...bodyAreaMuscles[areaId]] : []
}

const searchInput = document.getElementById("searchInput")
const searchResults = document.getElementById("searchResults")
let activeSearchResultIndex = -1

const SPINE_X = 0
const SPINE_Z = 0

const ARM_X_THRESHOLD = 0.14

function getBodyArea(center) {
  const { x, y, z } = center
  const absX = Math.abs(x)
  const isArm = absX > ARM_X_THRESHOLD
  const isHandWidth = absX > 0.26
  const isLateralHip = absX > 0.11

  if(y > 1.55)  return "head"
  if(y > 1.42)  return isArm ? "shoulder" : "neck"
  if(y > 1.25)  return isArm ? "shoulder" : (z > 0 ? "chest" : "back")
  if(y > 1.10)  return isArm ? "upperarm" : (z > 0 ? "chest" : "back")
  if(y > 1.06)  return isArm ? "elbow" : (z > 0 ? "abdomen" : "back")
  if(y > 0.84)  return isArm ? (isHandWidth ? "wrist" : "forearm") : (!isLateralHip && z > 0.02 ? "abdomen" : "hip")
  if(y > 0.70)  return isArm ? (isHandWidth ? "hand" : "wrist") : (!isLateralHip && z > 0.02 ? "abdomen" : "hip")
  if(y > 0.62)  return isArm ? "hand" : "hip"
  if(y > 0.50)  return "thigh"
  if(y > 0.40)  return "knee"
  if(y > 0.18)  return z > -0.03 ? "lowerleg" : "calf"
  if(y > 0.08)  return "ankle"
  return "foot"
}

const MATERIAL_COLORS = {
  "Fascia":                  { color: 0xcc3322, roughness: 0.65, metalness: 0.05 },
  "Superficial":             { color: 0xbb2d1e, roughness: 0.70, metalness: 0.03 },
  "Internal rotator":        { color: 0xc0392b, roughness: 0.60, metalness: 0.05 },
  "External rotation":       { color: 0xbe3024, roughness: 0.60, metalness: 0.05 },
  "Flexion":                 { color: 0xb83225, roughness: 0.62, metalness: 0.05 },
  "Extension":               { color: 0xc13428, roughness: 0.62, metalness: 0.05 },
  "Biarticular":             { color: 0xba2f22, roughness: 0.63, metalness: 0.05 },
  "Abductor":                { color: 0xc43d30, roughness: 0.60, metalness: 0.05 },
  "Adductor":                { color: 0xbf3528, roughness: 0.60, metalness: 0.05 },
  "Trapezius":               { color: 0xc83e30, roughness: 0.58, metalness: 0.06 },
  "Diaphragm":               { color: 0xd04535, roughness: 0.55, metalness: 0.06 },
  "Masticator":              { color: 0xb52e22, roughness: 0.65, metalness: 0.04 },
  "Depressor":               { color: 0xb83020, roughness: 0.65, metalness: 0.04 },
  "Levator":                 { color: 0xba3122, roughness: 0.65, metalness: 0.04 },
  "Phonation":               { color: 0xc03828, roughness: 0.62, metalness: 0.04 },
  "Ingestion":               { color: 0xbc3425, roughness: 0.64, metalness: 0.04 },
  "Orbicularis/Constrictor": { color: 0xb52e20, roughness: 0.66, metalness: 0.04 },
  "Extension hand/foot":     { color: 0xbf3626, roughness: 0.62, metalness: 0.05 },
  "Flexion hand/foot":       { color: 0xba3124, roughness: 0.62, metalness: 0.05 },
  "Flexion fingers":         { color: 0xb83022, roughness: 0.63, metalness: 0.05 },
  "Extensor extremities":    { color: 0xc03827, roughness: 0.61, metalness: 0.05 },
  "Ligament":                { color: 0xe8c4a0, roughness: 0.75, metalness: 0.02 },
  "Tendon":                  { color: 0xf0d4b0, roughness: 0.72, metalness: 0.02 },
  "Cartilage":               { color: 0xe8e0d0, roughness: 0.55, metalness: 0.08 },
  "Articular capsule":       { color: 0xd4b896, roughness: 0.70, metalness: 0.02 },
  "Bursa":                   { color: 0xc8d8e8, roughness: 0.40, metalness: 0.10, opacity: 0.75 },
}
const DEFAULT_MUSCLE = { color: 0xc03828, roughness: 0.62, metalness: 0.05 }

const loader = new GLTFLoader()
loader.load(
  MODEL_URL,
  (gltf) => {
    scene.add(gltf.scene)
    const catalogEntries = []
    gltf.scene.traverse((child) => {
      if(!child.isMesh) return
      child.castShadow = true
      child.receiveShadow = true
      const mat = child.material
      const matName = Array.isArray(mat) ? mat[0]?.name : mat?.name
      const sourceName = getSourceNodeName(gltf, child)
      meshSourceName.set(child.uuid, sourceName)
      catalogEntries.push({ mesh: child, sourceName, materialName: matName })
      if(matName === "Text"){
        const t = (m) => { m.transparent=true; m.opacity=0; m.depthWrite=false; m.needsUpdate=true }
        Array.isArray(mat) ? mat.forEach(t) : t(mat)
        child.castShadow = false
        child.receiveShadow = false
        return
      }
      meshMatName.set(child.uuid, matName)
      const preset = MATERIAL_COLORS[matName] || DEFAULT_MUSCLE
      child.material = new THREE.MeshPhysicalMaterial({
        color: preset.color, roughness: preset.roughness, metalness: preset.metalness,
        transparent: preset.opacity !== undefined, opacity: preset.opacity ?? 1.0,
        depthWrite: preset.opacity === undefined,
        sheen: 0.15, sheenColor: new THREE.Color(0xff8866), sheenRoughness: 0.8, envMapIntensity: 0.3,
      })
      meshBaseAppearance.set(child, { material: child.material, renderOrder: child.renderOrder })
      bodyMeshes.push(child)
      child.geometry.computeBoundingBox()
      const box = child.geometry.boundingBox
      const size = new THREE.Vector3()
      box.getSize(size)
      meshVolume.set(child.uuid, size.x * size.y * size.z)
    })

    muscleCatalog.push(...buildMuscleCatalog(catalogEntries))
    muscleCatalog.forEach(record => meshSide.set(record.mesh.uuid, record.side))
    // The mapping audit reports unmapped names separately; they are expected at runtime.
    bodyAreaMuscles = mapMusclesToAreas(muscleCatalog, { warn: () => {} }).byArea
    const muscleOptions = buildMuscleOptions(bodyAreaMuscles)
    muscleRecordsById = muscleOptions.recordsById
    areaSearchIndex = buildAreaMuscleSearchIndex(muscleOptions.optionsByArea, bodyAreaMuscles)
    bodyMapStore.setCatalog(muscleOptions.optionsByArea)

    // Hide loading overlay
    const overlay = document.getElementById("loadingOverlay")
    overlay.style.transition = "opacity 0.4s ease"
    overlay.style.opacity = "0"
    setTimeout(() => overlay.style.display = "none", 400)
  },
  (xhr) => {
    if(xhr.lengthComputable) {
      const pct = Math.round((xhr.loaded / xhr.total) * 100)
      document.getElementById("loadingBarFill").style.width = pct + "%"
      document.getElementById("loadingPercent").textContent = pct + "%"
    }
  },
  (error) => {
    console.error("GLB load error:", error)
    bodyMapStore.setCatalogError()
    document.getElementById("loadingLabel").textContent = "Failed to load model"
  }
)

const highlightMat = new THREE.MeshPhysicalMaterial({
  color: 0xff9900, emissive: 0xff6600, emissiveIntensity: 0.4,
  roughness: 0.4, metalness: 0.1, depthTest: false, depthWrite: false, transparent: true, opacity: 0.95
})

const areaHighlightMaterials = new Map()
function getAreaHighlightMaterial(area, box) {
  // These reviewed regions have reported whole-mesh spill. Keep other area
  // highlights unchanged while their boundaries are reviewed separately.
  if (!['neck', 'shoulder', 'forearm'].includes(area.id)) return highlightMat
  const side = area.x[0] > 0 && box.getCenter(new THREE.Vector3()).x < 0 ? -1 : 1
  const key = `${area.id}:${side}`
  if (areaHighlightMaterials.has(key)) return areaHighlightMaterials.get(key)
  const planes = [
    new THREE.Plane(new THREE.Vector3(0, 1, 0), -area.y[0]),
    new THREE.Plane(new THREE.Vector3(0, -1, 0), area.y[1]),
  ]
  if (area.x[0] > 0) {
    planes.push(new THREE.Plane(new THREE.Vector3(side, 0, 0), -area.x[0]))
    planes.push(new THREE.Plane(new THREE.Vector3(-side, 0, 0), area.x[1]))
  } else {
    planes.push(new THREE.Plane(new THREE.Vector3(1, 0, 0), area.x[1]))
    planes.push(new THREE.Plane(new THREE.Vector3(-1, 0, 0), area.x[1]))
  }
  if (area.front) planes.push(new THREE.Plane(new THREE.Vector3(0, 0, 1), 0))
  if (area.back) planes.push(new THREE.Plane(new THREE.Vector3(0, 0, -1), 0))
  const material = highlightMat.clone()
  material.clippingPlanes = planes
  areaHighlightMaterials.set(key, material)
  return material
}

const areaHighlights = new Map()
function restoreAreaHighlights() {
  for (const [mesh, original] of areaHighlights) {
    const base = meshBaseAppearance.get(mesh) ?? original
    mesh.material = base.material
    mesh.renderOrder = base.renderOrder
  }
  areaHighlights.clear()
}

function highlightSelectedMuscleSide(side) {
  const muscleId = bodyMapStore.getState().muscleId
  if (!muscleId) return false
  const matchingRecords = filterMuscleRecordsBySide(muscleRecordsById.get(muscleId) ?? [], side)
  restoreSelectedMesh()
  restoreAreaHighlights()

  // Keep the logical muscle selected without highlighting an unavailable counterpart.
  if (!matchingRecords.length) return true

  const [primary, ...additional] = matchingRecords
  selectedMesh = primary.mesh
  originalMat = selectedMesh.material
  originalRenderOrder = selectedMesh.renderOrder
  selectedMesh.material = highlightMat
  selectedMesh.renderOrder = 999

  for (const record of additional) {
    const mesh = record.mesh
    if (mesh === selectedMesh || areaHighlights.has(mesh)) continue
    areaHighlights.set(mesh, { material: mesh.material, renderOrder: mesh.renderOrder })
    mesh.material = highlightMat
    mesh.renderOrder = 999
  }
  return true
}

function focusBodyArea(id) {
  restoreSelectedMesh()
  restoreAreaHighlights()
  clearSearchResults()
  if (searchInput) searchInput.value = ''
  const area = AREA_FOCUS_REGIONS.find(item => item.id === id)
  if (!area) {
    startCameraAnim(defaultCamPos, defaultTarget, ZOOM_OUT_DURATION)
    document.getElementById('partTitle').textContent = 'Choose a body area'
    document.getElementById('partDescription').textContent = ''
    return
  }
  const bounds = new THREE.Box3()
  const selectedSide = bodyMapStore.getState().side
  const highlightedMeshes = new Set()
  for (const record of getMusclesForArea(id)) {
    const mesh = record.mesh
    if (highlightedMeshes.has(mesh)) continue
    if (!matchesSelectedSide(record.side, selectedSide)) continue
    highlightedMeshes.add(mesh)
    const box = new THREE.Box3().setFromObject(mesh)
    areaHighlights.set(mesh, { material: mesh.material, renderOrder: mesh.renderOrder })
    mesh.material = getAreaHighlightMaterial(area, box)
    mesh.renderOrder = 999
    bounds.union(box)
  }
  document.getElementById('partTitle').textContent = area.label
  document.getElementById('partDescription').textContent = bodyMeshes.length
    ? (bounds.isEmpty() ? 'No model region is available for this area yet.' : 'Rotate or zoom to explore this area.')
    : 'Your area is selected. The model will focus when it loads.'
  if (bounds.isEmpty()) {
    startCameraAnim(defaultCamPos, defaultTarget, ZOOM_OUT_DURATION)
    return
  }
  const center = bounds.getCenter(new THREE.Vector3())
  const size = bounds.getSize(new THREE.Vector3())
  const distance = getAreaCameraDistance(size, camera.fov, camera.aspect)
  const direction = area.back ? -1 : 1
  lastHorizDir.set(0, 0, direction)
  startCameraAnim(new THREE.Vector3(center.x, center.y, center.z + direction * Math.max(distance, .15)), center, ZOOM_IN_DURATION)
}

let selectedMesh = null, originalMat = null, originalRenderOrder = 0

const ZOOM_IN_DURATION  = 650
const ZOOM_OUT_DURATION = 450
const CLICK_MAX_MOVE = 8
const CLICK_MAX_DURATION = 250

let animating = false
let animFrom = { pos: new THREE.Vector3(), target: new THREE.Vector3() }
let animTo   = { pos: new THREE.Vector3(), target: new THREE.Vector3() }
let animStartedAt = null
let animDuration = ZOOM_IN_DURATION
let pointerDownPoint = null
let pointerDownTime = 0
let pointerMoved = false

const DEFAULT_DIST = 2
const defaultCamPos = new THREE.Vector3(0, 0.85, DEFAULT_DIST)
const defaultTarget = new THREE.Vector3(0, 0.85, 0)
let lastHorizDir = new THREE.Vector3(0, 0, 1)

function startCameraAnim(toPos, toTarget, duration) {
  animFrom.pos.copy(camera.position)
  animFrom.target.copy(controls.target)
  animTo.pos.copy(toPos)
  animTo.target.copy(toTarget)
  animStartedAt = null
  animDuration = duration
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    camera.position.copy(toPos)
    controls.target.copy(toTarget)
    animating = false
    return
  }
  animating = true
}

function resetBodyMapView() {
  animating = false
  animStartedAt = null
  restoreSelectedMesh()
  restoreAreaHighlights()
  clearSearchResults()
  if (searchInput) searchInput.value = ''
  document.getElementById('partTitle').textContent = 'Choose a body area'
  document.getElementById('partDescription').textContent = ''
  const dampingEnabled = controls.enableDamping
  controls.enableDamping = false
  controls.reset()
  controls.enableDamping = dampingEnabled
  camera.position.copy(defaultCamPos)
  controls.target.copy(defaultTarget)
}

function getCameraPositionForMesh(mesh) {
  const box = new THREE.Box3().setFromObject(mesh)
  const meshCenter = new THREE.Vector3()
  box.getCenter(meshCenter)
  const meshSize = new THREE.Vector3()
  box.getSize(meshSize)
  const maxDim = Math.max(meshSize.x, meshSize.y, meshSize.z)
  const horizDir = new THREE.Vector3(meshCenter.x - SPINE_X, 0, meshCenter.z - SPINE_Z)
  if(horizDir.length() < 0.001) horizDir.set(0, 0, 1)
  else horizDir.normalize()
  const zoomDist = Math.max(maxDim * 3, 0.08)
  const camPos = new THREE.Vector3(
    meshCenter.x + horizDir.x * zoomDist, meshCenter.y, meshCenter.z + horizDir.z * zoomDist
  )
  return { camPos, meshCenter, horizDir }
}

function getZoomOutPosition(horizDir) {
  return {
    camPos: new THREE.Vector3(SPINE_X + horizDir.x * DEFAULT_DIST, defaultCamPos.y, SPINE_Z + horizDir.z * DEFAULT_DIST),
    target: new THREE.Vector3(SPINE_X, defaultTarget.y, SPINE_Z)
  }
}

function getSearchMatches(query) {
  const state = bodyMapStore.getState()
  if (!state.advanced || !state.areaId || state.catalogStatus !== 'ready') return []
  return findAreaMuscles(areaSearchIndex, state.areaId, query)
}

function clearSearchResults() {
  if (!searchResults) return
  searchResults.innerHTML = ''
  searchResults.classList.remove('visible')
  activeSearchResultIndex = -1
  if (searchInput) {
    searchInput.setAttribute('aria-expanded', 'false')
    searchInput.removeAttribute('aria-activedescendant')
  }
}

function setActiveSearchResult(index) {
  if (!searchResults || !searchInput) return
  const items = [...searchResults.querySelectorAll('.search-result-item')]
  if (!items.length) return
  activeSearchResultIndex = (index + items.length) % items.length
  items.forEach((item, itemIndex) => {
    const active = itemIndex === activeSearchResultIndex
    item.setAttribute('aria-selected', String(active))
    item.tabIndex = -1
  })
  const activeItem = items[activeSearchResultIndex]
  searchInput.setAttribute('aria-activedescendant', activeItem.id)
  activeItem.scrollIntoView({ block: 'nearest' })
}

function chooseSearchResult(item) {
  const match = getSearchMatches('').find(entry => entry.id === item?.dataset.id)
  if (!match) return
  const side = bodyMapStore.getState().side
  const record = match.records.find(candidate => candidate.side === side) ?? match.records[0]
  selectBodyMesh(record.mesh, { synchronizeSide: false })
  if (searchInput) searchInput.value = match.label
  clearSearchResults()
}

function renderSearchResults(query) {
  if (!searchResults) return
  const matches = getSearchMatches(query)
  searchResults.innerHTML = ''
  activeSearchResultIndex = -1
  if (searchInput) searchInput.removeAttribute('aria-activedescendant')
  const state = bodyMapStore.getState()
  if (state.catalogStatus !== 'ready') {
    const message = state.catalogStatus === 'error'
      ? 'Muscle data is unavailable. You can continue with your body area.'
      : 'Muscle data is loading.'
    searchResults.innerHTML = `<li class="search-empty" role="option" aria-disabled="true">${message}</li>`
    searchResults.classList.add('visible')
    if (searchInput) searchInput.setAttribute('aria-expanded', 'true')
    return
  }
  if (!matches.length) {
    searchResults.innerHTML = '<li class="search-empty" role="option" aria-disabled="true">No muscles found in this area</li>'
    searchResults.classList.add('visible')
    if (searchInput) searchInput.setAttribute('aria-expanded', 'true')
    return
  }

  matches.forEach(({ id, label }, index) => {
    const item = document.createElement('li')
    item.className = 'search-result-item'
    item.id = `search-result-${index}`
    item.dataset.id = id
    item.setAttribute('role', 'option')
    item.setAttribute('aria-selected', 'false')
    item.tabIndex = -1
    item.textContent = label
    item.addEventListener('click', () => chooseSearchResult(item))
    searchResults.appendChild(item)
  })
  searchResults.classList.add('visible')
  if (searchInput) searchInput.setAttribute('aria-expanded', 'true')
}

function restoreSelectedMesh() {
  if (!selectedMesh || !originalMat) return
  const base = meshBaseAppearance.get(selectedMesh)
  selectedMesh.material = base?.material ?? originalMat
  selectedMesh.renderOrder = base?.renderOrder ?? originalRenderOrder
  selectedMesh = null
  originalMat = null
}

function clearSelection() {
  if (bodyMapStore.getState().areaId) bodyMapStore.clearArea({ source: 'viewer' })
  else focusBodyArea(null)
}

function getSelectableHit(hits) {
  return hits.find(hit => {
    const name = meshMatName.get(hit.object.uuid) ?? ""
    return name !== "Fascia"
  })?.object
}

function getCatalogAreaIdsForMesh(mesh) {
  return Object.entries(bodyAreaMuscles)
    .filter(([, records]) => records.some(record => record.mesh === mesh))
    .map(([areaId]) => areaId)
}

function resolveAreaForMesh(mesh, currentAreaId, center) {
  const catalogAreaIds = getCatalogAreaIdsForMesh(mesh)
  if (currentAreaId && catalogAreaIds.includes(currentAreaId)) {
    return getSupportedBodyArea(currentAreaId)
  }

  const detectedRegion = getBodyArea(center)
  const detectedArea = getSupportedBodyAreaForRegion(detectedRegion, center.y)
  if (detectedArea && catalogAreaIds.includes(detectedArea.id)) return detectedArea
  return getSupportedBodyArea(catalogAreaIds[0])
}

function selectBodyMesh(mesh, { synchronizeSide = true } = {}) {
  if (!mesh) return
  const center = new THREE.Box3().setFromObject(mesh).getCenter(new THREE.Vector3())
  const state = bodyMapStore.getState()
  const supportedArea = resolveAreaForMesh(mesh, state.areaId, center)
  if (!supportedArea) return
  if (supportedArea.id !== state.areaId) {
    bodyMapStore.selectArea(supportedArea.id, { source: 'viewer-area' })
    return
  }
  if (!state.advanced) return
  const selectedRecord = muscleCatalog.find(record => record.mesh === mesh)
  const muscleId = selectedRecord ? createMuscleId(selectedRecord.sourceName) : null

  if (!synchronizeSide && muscleId && muscleId === state.muscleId) return
  restoreAreaHighlights()
  if (selectedMesh && selectedMesh.uuid === mesh.uuid) {
    clearSelection()
    return
  }

  restoreSelectedMesh()
  const matName = meshMatName.get(mesh.uuid) ?? 'Unknown'

  originalMat = mesh.material
  originalRenderOrder = mesh.renderOrder
  selectedMesh = mesh
  mesh.material = highlightMat
  mesh.renderOrder = 999

  if (selectedRecord) {
    bodyMapStore.selectMuscle(muscleId, { source: 'viewer-mesh' })
    if (synchronizeSide && selectedRecord.side) {
      bodyMapStore.setSide(selectedRecord.side, { source: 'viewer-mesh' })
    }
  }

  const focusedMesh = selectedMesh ?? mesh
  const { camPos, meshCenter, horizDir } = getCameraPositionForMesh(focusedMesh)
  lastHorizDir.copy(horizDir)
  startCameraAnim(camPos, meshCenter, ZOOM_IN_DURATION)
  updateInfoPanel(focusedMesh, matName, supportedArea)
}

function selectSearchResult(query) {
  const matches = getSearchMatches(query)
  if (!matches.length) return
  const match = matches[0]
  const side = bodyMapStore.getState().side
  const record = match.records.find(candidate => candidate.side === side) ?? match.records[0]
  selectBodyMesh(record.mesh, { synchronizeSide: false })
  if (searchInput) searchInput.value = match.label
  clearSearchResults()
}

function updateSearchResultsFromInput() {
  if (!searchInput) return
  const value = searchInput.value.trim()
  renderSearchResults(value)
}

function updateInfoPanel(mesh, matName, selectedArea = null) {
  const box = new THREE.Box3().setFromObject(mesh)
  const center = new THREE.Vector3()
  box.getCenter(center)

  const supportedArea = selectedArea ?? resolveAreaForMesh(mesh, bodyMapStore.getState().areaId, center)
  const area = supportedArea?.id ?? 'unknown'
  const areaLabel = supportedArea?.label ?? 'selected'

  console.log("Selected mesh:", mesh.name)
  console.log("Material:", matName)
  console.log("Area:", area, `| y:${center.y.toFixed(3)} x:${center.x.toFixed(3)} z:${center.z.toFixed(3)}`)

  const displayName = parseAnatomyName(meshSourceName.get(mesh.uuid) ?? mesh.name).displayName
  document.getElementById("partTitle").textContent = displayName

  const descEl = document.getElementById("partDescription")
  const diagnoses = getPossibleMuscleDiagnoses(supportedArea?.id)
  const intro = document.createElement('p')
  intro.textContent = `Possible diagnoses associated with this muscle in the ${areaLabel.toLowerCase()} area:`
  const list = document.createElement('ul')
  list.className = 'muscle-diagnosis-list'
  diagnoses.forEach((diagnosis) => {
    const item = document.createElement('li')
    item.textContent = diagnosis
    list.appendChild(item)
  })
  const disclaimer = document.createElement('p')
  disclaimer.className = 'muscle-diagnosis-disclaimer'
  disclaimer.textContent = 'Educational information only. These possibilities are not a medical diagnosis.'
  descEl.replaceChildren(intro, list, disclaimer)

}

function handleViewerClick(e) {
  const rect = renderer.domElement.getBoundingClientRect()
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
  raycaster.setFromCamera(pointer, camera)
  const hits = raycaster.intersectObjects(bodyMeshes, false)
  const mesh = getSelectableHit(hits)

  if (!mesh) {
    clearSelection()
    return
  }

  selectBodyMesh(mesh)
}

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownTime = performance.now()
  pointerDownPoint = { x: e.clientX, y: e.clientY }
  pointerMoved = false
})

renderer.domElement.addEventListener('pointermove', (e) => {
  if (!pointerDownPoint) return
  const distance = Math.hypot(e.clientX - pointerDownPoint.x, e.clientY - pointerDownPoint.y)

  if (distance > CLICK_MAX_MOVE) {
    pointerMoved = true
  }

  if (pointerMoved && animating) {
    animating = false
  }
})

renderer.domElement.addEventListener('pointerup', (e) => {
  if (!pointerDownPoint) return
  const duration = performance.now() - pointerDownTime
  const distance = Math.hypot(e.clientX - pointerDownPoint.x, e.clientY - pointerDownPoint.y)
  pointerDownPoint = null

  if (!pointerMoved && duration <= CLICK_MAX_DURATION && distance <= CLICK_MAX_MOVE) {
    handleViewerClick(e)
  }
})

renderer.domElement.addEventListener('pointercancel', () => {
  pointerDownPoint = null
})

camera.position.copy(defaultCamPos)
controls.saveState()

if (searchInput) {
  searchInput.addEventListener('focus', updateSearchResultsFromInput)
  searchInput.addEventListener('click', updateSearchResultsFromInput)
  searchInput.addEventListener('input', updateSearchResultsFromInput)
  searchInput.addEventListener('keydown', (event) => {
    const items = searchResults ? [...searchResults.querySelectorAll('.search-result-item')] : []
    if (event.key === 'ArrowDown' && items.length) {
      event.preventDefault()
      setActiveSearchResult(activeSearchResultIndex + 1)
    } else if (event.key === 'ArrowUp' && items.length) {
      event.preventDefault()
      setActiveSearchResult(activeSearchResultIndex < 0 ? items.length - 1 : activeSearchResultIndex - 1)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      clearSearchResults()
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (activeSearchResultIndex >= 0) chooseSearchResult(items[activeSearchResultIndex])
      else selectSearchResult(searchInput.value)
    }
  })
}

document.addEventListener('click', (event) => {
  if (!searchResults || !searchInput) return
  if (event.target === searchInput || searchResults.contains(event.target)
    || document.getElementById('toggleMuscleView')?.contains(event.target)) return
  clearSearchResults()
})

bodyMapStore.subscribe((state, previous, action) => {
  if (action.type === 'reset') {
    resetBodyMapView()
    return
  }
  if (action.type === 'view' && !state.advanced) {
    focusBodyArea(state.areaId)
    return
  }
  const areaChanged = state.areaId !== previous.areaId
  const muscleChanged = state.muscleId !== previous.muscleId
  const sideChanged = state.side !== previous.side
  const modelBecameReady = action.type === 'catalog-ready'
  if (!areaChanged && (sideChanged || (muscleChanged && state.side)) && highlightSelectedMuscleSide(state.side)) return
  if ((areaChanged && action.source !== 'viewer-mesh') || sideChanged || modelBecameReady) {
    focusBodyArea(state.areaId)
  }
})

let renderLoopPaused = false
export function setViewerRenderLoopPaused(paused) {
  const wasPaused = renderLoopPaused
  renderLoopPaused = Boolean(paused)
  if (wasPaused && !renderLoopPaused) requestAnimationFrame(animate)
}

function animate(timestamp){
  if (renderLoopPaused) return
  requestAnimationFrame(animate)
  if(animating){
    if (animStartedAt === null) animStartedAt = timestamp
    const t = getAnimationProgress(animStartedAt, timestamp, animDuration)
    const ease = easeInOutQuad(t)
    camera.position.lerpVectors(animFrom.pos, animTo.pos, ease)
    controls.target.lerpVectors(animFrom.target, animTo.target, ease)
    if(t >= 1) animating = false
  }
  controls.update()
  renderer.render(scene,camera)
}

requestAnimationFrame(animate)
