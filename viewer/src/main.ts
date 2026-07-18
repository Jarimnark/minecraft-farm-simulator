import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { farms, getFarm } from '../../src/index.js';
import { boundsOf, materialList } from '../../src/core/types.js';
import type { Structure } from '../../src/core/types.js';
import { displayOf } from '../../src/core/blocks.js';

// ── Scene setup ────────────────────────────────────────────────────────────
const sceneEl = document.querySelector<HTMLDivElement>('#scene')!;
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
sceneEl.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#14161a');

const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 500);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

scene.add(new THREE.AmbientLight(0xffffff, 0.75));
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.position.set(1, 2, 0.5);
scene.add(sun);
const fill = new THREE.DirectionalLight(0x8899ff, 0.4);
fill.position.set(-1, 0.5, -1);
scene.add(fill);

function resize(): void {
  const { clientWidth: w, clientHeight: h } = sceneEl;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);

// ── UI elements ────────────────────────────────────────────────────────────
const farmSelect = document.querySelector<HTMLSelectElement>('#farm-select')!;
const layerSlider = document.querySelector<HTMLInputElement>('#layer-slider')!;
const layerValue = document.querySelector<HTMLSpanElement>('#layer-value')!;
const layerNote = document.querySelector<HTMLDivElement>('#layer-note')!;
const farmName = document.querySelector<HTMLHeadingElement>('#farm-name')!;
const description = document.querySelector<HTMLParagraphElement>('#description')!;
const materialsEl = document.querySelector<HTMLUListElement>('#materials')!;
const materialsTitle = document.querySelector<HTMLHeadingElement>('#materials-title')!;
const annotationsEl = document.querySelector<HTMLUListElement>('#annotations')!;

for (const id of farms.keys()) {
  const opt = document.createElement('option');
  opt.value = id;
  opt.textContent = id;
  farmSelect.appendChild(opt);
}

// ── Rendering a structure ──────────────────────────────────────────────────
let structure: Structure = getFarm(farmSelect.value || [...farms.keys()][0]!);
let maxY = boundsOf(structure).max.y;
const blockGroup = new THREE.Group();
const markerGroup = new THREE.Group();
scene.add(blockGroup, markerGroup);

const boxGeo = new THREE.BoxGeometry(1, 1, 1);
const markerGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.06, 1.06, 1.06));
const markerMat = new THREE.LineBasicMaterial({ color: 0xffd966 });

function disposeGroup(group: THREE.Group): void {
  for (const child of [...group.children]) {
    group.remove(child);
    if (child instanceof THREE.InstancedMesh) child.material instanceof THREE.Material && child.material.dispose();
    if (child instanceof THREE.LineSegments) (child.material as THREE.Material).dispose?.();
  }
}

function rebuild(layer: number): void {
  disposeGroup(blockGroup);
  disposeGroup(markerGroup);
  const bounds = boundsOf(structure);
  const center = new THREE.Vector3(
    (bounds.min.x + bounds.max.x + 1) / 2,
    (bounds.min.y + bounds.max.y + 1) / 2,
    (bounds.min.z + bounds.max.z + 1) / 2,
  );

  // Group visible blocks by opacity class so transparency sorts correctly.
  const visible = structure.blocks.filter((b) => b.blockId !== 'air' && b.y <= layer);
  const groups = new Map<number, typeof visible>();
  for (const b of visible) {
    const opacity = displayOf(b.blockId).opacity ?? 1;
    if (!groups.has(opacity)) groups.set(opacity, []);
    groups.get(opacity)!.push(b);
  }

  const matrix = new THREE.Matrix4();
  const color = new THREE.Color();
  for (const [opacity, blocks] of groups) {
    const material = new THREE.MeshLambertMaterial({
      transparent: opacity < 1,
      opacity,
      depthWrite: opacity === 1,
    });
    const mesh = new THREE.InstancedMesh(boxGeo, material, blocks.length);
    blocks.forEach((b, i) => {
      matrix.makeTranslation(b.x + 0.5 - center.x, b.y + 0.5 - center.y, b.z + 0.5 - center.z);
      mesh.setMatrixAt(i, matrix);
      color.set(displayOf(b.blockId).color);
      // Dim finished layers so the current build layer pops.
      if (b.y < layer) color.multiplyScalar(0.45);
      mesh.setColorAt(i, color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    blockGroup.add(mesh);
  }

  // Annotation markers on the current layer.
  for (const a of structure.annotations.filter((a) => a.y === layer)) {
    const marker = new THREE.LineSegments(markerGeo, markerMat);
    marker.position.set(a.x + 0.5 - center.x, a.y + 0.5 - center.y, a.z + 0.5 - center.z);
    markerGroup.add(marker);
  }
}

function updatePanel(layer: number): void {
  const whole = layer >= maxY;
  layerValue.textContent = whole ? `Y ≤ ${layer} (whole farm)` : `Y = ${layer}`;
  layerNote.textContent =
    structure.meta.layerNotes?.[layer] ??
    (whole ? 'The complete farm. Drag the slider left to step through the build.' : '—');

  materialsTitle.textContent = whole ? 'Materials — whole farm' : 'Materials — this layer';
  const scope = whole
    ? structure.blocks
    : structure.blocks.filter((b) => b.y === layer);
  materialsEl.replaceChildren(
    ...[...materialList(scope)].map(([id, count]) => {
      const li = document.createElement('li');
      li.className = 'mat-row';
      const name = document.createElement('span');
      const swatch = document.createElement('span');
      swatch.className = 'swatch';
      swatch.style.background = displayOf(id).color;
      name.append(swatch, displayOf(id).name);
      const c = document.createElement('span');
      c.className = 'count';
      c.textContent = `×${count}`;
      li.append(name, c);
      return li;
    }),
  );

  const annotations = structure.annotations.filter((a) => (whole ? true : a.y === layer));
  annotationsEl.replaceChildren(
    ...annotations.map((a) => {
      const li = document.createElement('li');
      li.className = 'annotation';
      const label = document.createElement('span');
      label.className = 'label';
      label.textContent = a.label;
      const pos = document.createElement('span');
      pos.className = 'pos';
      pos.textContent = `(${a.x}, ${a.y}, ${a.z})`;
      li.append(label, pos);
      if (a.detail) {
        const detail = document.createElement('div');
        detail.className = 'detail';
        detail.textContent = a.detail;
        li.append(detail);
      }
      return li;
    }),
  );
  if (annotations.length === 0) {
    const li = document.createElement('li');
    li.className = 'annotation';
    li.textContent = '—';
    annotationsEl.append(li);
  }
}

function loadFarm(id: string): void {
  structure = getFarm(id);
  maxY = boundsOf(structure).max.y;
  farmName.textContent = structure.meta.name;
  description.textContent = `${structure.meta.description} (Java ${structure.meta.gameVersion})`;
  layerSlider.max = String(maxY);
  layerSlider.value = String(maxY);

  const bounds = boundsOf(structure);
  const radius = Math.max(bounds.size.x, bounds.size.y, bounds.size.z);
  camera.position.set(radius * 1.2, radius * 0.9, radius * 1.2);
  controls.target.set(0, 0, 0);
  controls.update();

  rebuild(maxY);
  updatePanel(maxY);
}

farmSelect.addEventListener('change', () => loadFarm(farmSelect.value));
layerSlider.addEventListener('input', () => {
  const layer = Number(layerSlider.value);
  rebuild(layer);
  updatePanel(layer);
});

resize();
loadFarm([...farms.keys()][0]!);

renderer.setAnimationLoop(() => {
  controls.update();
  renderer.render(scene, camera);
});
