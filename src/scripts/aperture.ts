import * as THREE from 'three';

export type Aperture = {
  active: boolean;
  setScroll: (progress: number) => void;
  setPaused: (paused: boolean) => void;
};

const noop = (): Aperture => ({ active: false, setScroll: () => {}, setPaused: () => {} });

// One authored WebGL moment. Everything is procedural: no remote model, texture,
// or runtime request is needed, and the poster remains the fallback.
export function createAperture(canvas: HTMLCanvasElement): Aperture {
  const renderer = ((): THREE.WebGLRenderer | undefined => {
    try {
      return new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      canvas.dataset.webgl = 'unavailable';
      return undefined;
    }
  })();
  if (!renderer) return noop();
  const gl = renderer;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 720px)');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 7.4);
  const group = new THREE.Group();
  scene.add(group);

  gl.setClearColor(0x000000, 0);
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  gl.outputColorSpace = THREE.SRGBColorSpace;

  const geometry = new THREE.TorusKnotGeometry(1.32, 0.27, 180, 28, 2, 3);
  const ribbon = new THREE.Mesh(
    geometry,
    new THREE.MeshPhysicalMaterial({
      color: 0x050505,
      metalness: 0.65,
      roughness: 0.32,
      clearcoat: 0.4,
      clearcoatRoughness: 0.25,
      side: THREE.DoubleSide,
    }),
  );
  group.add(ribbon);
  const wire = new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.075,
      depthWrite: false,
    }),
  );
  wire.scale.setScalar(1.004);
  group.add(wire);

  scene.add(new THREE.AmbientLight(0xffffff, 0.16));
  const key = new THREE.DirectionalLight(0xffffff, 1.15);
  key.position.set(3, 4, 5);
  scene.add(key);
  const rim = new THREE.PointLight(0xffffff, 5, 12);
  rim.position.set(-3, 1, 3);
  scene.add(rim);

  const count = compact.matches ? 3600 : 8500;
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const source = geometry.getAttribute('position');
  let seed = 9137;
  const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (let index = 0; index < count; index++) {
    const vertex = Math.floor(random() * source.count);
    const spread = 0.025 + random() * 0.11;
    positions[index * 3] = source.getX(vertex) + (random() - 0.5) * spread;
    positions[index * 3 + 1] = source.getY(vertex) + (random() - 0.5) * spread;
    positions[index * 3 + 2] = source.getZ(vertex) + (random() - 0.5) * spread;
    sizes[index] = 0.7 + random() * 2.1;
    phases[index] = random() * Math.PI * 2;
  }
  const particlesGeometry = new THREE.BufferGeometry();
  particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particlesGeometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  particlesGeometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  const particleMaterial = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      varying float vAlpha;
      void main() {
        vec3 p = position;
        p += vec3(sin(uTime * .35 + aPhase), cos(uTime * .28 + aPhase), sin(uTime * .31 + aPhase)) * .025;
        vec4 view = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = aSize * (14.0 / max(1.0, -view.z));
        gl_Position = projectionMatrix * view;
        vAlpha = .28 + .72 * (.5 + .5 * sin(uTime * .7 + aPhase));
      }
    `,
    fragmentShader: `
      varying float vAlpha;
      void main() {
        float d = distance(gl_PointCoord, vec2(.5));
        float alpha = smoothstep(.5, .04, d) * vAlpha;
        gl_FragColor = vec4(vec3(1.0), alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const particles = new THREE.Points(particlesGeometry, particleMaterial);
  group.add(particles);

  const ringMaterial = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
  });
  const rings: THREE.LineLoop[] = [];
  for (let ringIndex = 0; ringIndex < 3; ringIndex++) {
    const points: THREE.Vector3[] = [];
    const radius = 2.05 + ringIndex * 0.28;
    for (let step = 0; step < 180; step++) {
      const angle = (step / 180) * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.34, 0));
    }
    const ring = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(points),
      ringMaterial.clone(),
    );
    ring.rotation.set(-0.45 + ringIndex * 0.42, 0.2 + ringIndex * 0.55, ringIndex * 0.7);
    rings.push(ring);
    group.add(ring);
  }

  const starCount = compact.matches ? 450 : 1100;
  const starPositions = new Float32Array(starCount * 3);
  for (let index = 0; index < starCount; index++) {
    const radius = 3.5 + random() * 5;
    const theta = random() * Math.PI * 2;
    const phi = Math.acos(2 * random() - 1);
    starPositions[index * 3] = radius * Math.sin(phi) * Math.cos(theta);
    starPositions[index * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    starPositions[index * 3 + 2] = radius * Math.cos(phi);
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const stars = new THREE.Points(
    starGeometry,
    new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.018,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  scene.add(stars);

  let width = 1;
  let height = 1;
  let frame = 0;
  let previous = 0;
  let elapsed = 0;
  let paused = reduce.matches;
  let visible = true;
  let scroll = 0;
  const pointer = new THREE.Vector2();
  const pointerTarget = new THREE.Vector2();

  function resize() {
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    gl.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const wide = width > 800;
    group.position.set(wide ? 1.8 : 0, wide ? 0.1 : -1.25, 0);
    group.scale.setScalar(wide ? 0.74 : 0.58);
    render();
  }

  function render() {
    const wide = width > 800;
    group.rotation.x = -0.22 + pointer.y * 0.16 + scroll * 0.65;
    group.rotation.y = 0.35 + elapsed * 0.075 + pointer.x * 0.22 + scroll * 1.35;
    group.rotation.z = -0.12 + scroll * 0.35;
    group.position.y = (wide ? 0.1 : -1.25) - scroll * 0.35;
    camera.position.z = 8.2 + scroll * 1.8;
    stars.rotation.y = elapsed * 0.012;
    rings.forEach((ring, index) => {
      ring.rotation.y = 0.2 + index * 0.55 + elapsed * (0.025 + index * 0.008);
    });
    particleMaterial.uniforms.uTime.value = elapsed;
    gl.render(scene, camera);
  }

  function loop(now: number) {
    frame = 0;
    if (!visible) return;
    if (!paused && previous && now - previous < 24) {
      frame = requestAnimationFrame(loop);
      return;
    }
    const delta = previous ? Math.min((now - previous) / 1000, 0.05) : 0;
    previous = now;
    if (!paused) elapsed += delta;
    pointer.lerp(pointerTarget, 0.055);
    render();
    if (!paused) frame = requestAnimationFrame(loop);
  }
  function start() {
    if (!frame && visible && !paused) frame = requestAnimationFrame(loop);
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else if (frame) cancelAnimationFrame(frame);
    frame = 0;
  });
  visibility.observe(canvas);
  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    pointerTarget.set(
      ((event.clientX - rect.left) / rect.width - 0.5) * 2,
      -((event.clientY - rect.top) / rect.height - 0.5) * 2,
    );
    if (paused) {
      pointer.copy(pointerTarget);
      render();
    } else start();
  });
  canvas.addEventListener('pointerleave', () => {
    pointerTarget.set(0, 0);
    if (paused) {
      pointer.set(0, 0);
      render();
    }
  });
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    canvas.dataset.webgl = 'unavailable';
  });
  reduce.addEventListener('change', () => {
    paused = reduce.matches;
    if (paused) {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      render();
    } else start();
  });

  resize();
  canvas.dataset.webgl = 'ready';
  return {
    active: true,
    setScroll(progress) {
      scroll = Math.max(0, Math.min(1, progress));
      if (paused) render();
    },
    setPaused(value) {
      paused = value || reduce.matches;
      if (paused) {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        render();
      } else start();
    },
  };
}
