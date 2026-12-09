import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.172.0/build/three.module.js";

const canvas = document.getElementById("threeScene");
if (canvas) {
  let renderer;
  try {
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x090f20, 0.035);
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(8.8, 7.2, 12.8);
    camera.lookAt(0, 2.5, 0);

    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    scene.add(new THREE.AmbientLight(0x9da9ff, 1.25));
    const blueLight = new THREE.PointLight(0x4e9fff, 110, 28);
    blueLight.position.set(5, 8, 5); scene.add(blueLight);
    const violetLight = new THREE.PointLight(0x8d5dff, 135, 24);
    violetLight.position.set(-4, 7, -3); scene.add(violetLight);
    const cyanLight = new THREE.PointLight(0x35d9ef, 75, 18);
    cyanLight.position.set(0, 2, 6); scene.add(cyanLight);

    const site = new THREE.Group();
    scene.add(site);
    const glass = new THREE.MeshPhysicalMaterial({ color: 0x263c91, metalness: 0.65, roughness: 0.2, transparent: true, opacity: 0.54, emissive: 0x151c6e, emissiveIntensity: 0.42, transmission: 0.12 });
    const slabMat = new THREE.MeshStandardMaterial({ color: 0x263b71, metalness: 0.7, roughness: 0.3, emissive: 0x282a8c, emissiveIntensity: 0.26, transparent: true, opacity: 0.78 });
    const edgeMat = new THREE.LineBasicMaterial({ color: 0x9d91ff, transparent: true, opacity: 0.88 });
    const cyanEdge = new THREE.LineBasicMaterial({ color: 0x53dff0, transparent: true, opacity: 0.8 });
    const windowMat = new THREE.MeshStandardMaterial({ color: 0x3454b0, emissive: 0x354cce, emissiveIntensity: 0.8, metalness: 0.4, roughness: 0.22, transparent: true, opacity: 0.92 });

    function createTower({ x, z, floors, width, depth, label }) {
      const tower = new THREE.Group();
      tower.position.set(x, 0, z);
      site.add(tower);
      const floorHeight = 0.43;
      for (let f = 0; f < floors; f++) {
        const y = f * floorHeight + 0.18;
        const slab = new THREE.Mesh(new THREE.BoxGeometry(width, 0.13, depth), slabMat);
        slab.position.y = y;
        tower.add(slab);
        const outline = new THREE.LineSegments(new THREE.EdgesGeometry(slab.geometry), f % 2 ? edgeMat : cyanEdge);
        outline.position.copy(slab.position);
        tower.add(outline);

        // Translucent facade volume and glowing vertical frame lines.
        const facade = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, 0.34, depth * 0.94), glass);
        facade.position.y = y + 0.23;
        tower.add(facade);
        const facadeEdges = new THREE.LineSegments(new THREE.EdgesGeometry(facade.geometry), edgeMat);
        facadeEdges.position.copy(facade.position);
        tower.add(facadeEdges);

        for (let c = 0; c < 4; c++) {
          const col = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.4, 0.035), glass);
          col.position.set(c % 2 ? width * 0.46 : -width * 0.46, y + 0.22, c < 2 ? -depth * 0.46 : depth * 0.46);
          tower.add(col);
        }
        // Illuminated window bays on the front and right elevations.
        const bays = Math.max(2, Math.floor(width / 0.35));
        for (let b = 0; b < bays; b++) {
          const pane = new THREE.Mesh(new THREE.BoxGeometry(width / bays * 0.58, 0.18, 0.018), windowMat);
          pane.position.set(-width * 0.36 + b * (width * 0.72 / Math.max(1, bays - 1)), y + 0.23, depth * 0.49);
          tower.add(pane);
          const sidePane = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.18, depth / 3.7), windowMat);
          sidePane.position.set(width * 0.49, y + 0.23, -depth * 0.29 + (b % 3) * depth * 0.29);
          tower.add(sidePane);
        }
      }
      const crown = new THREE.Mesh(new THREE.BoxGeometry(width * 0.72, 0.38, depth * 0.72), slabMat);
      crown.position.y = floors * floorHeight + 0.23;
      tower.add(crown);
      const crownEdge = new THREE.LineSegments(new THREE.EdgesGeometry(crown.geometry), cyanEdge);
      crownEdge.position.copy(crown.position);
      tower.add(crownEdge);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), new THREE.MeshBasicMaterial({ color: 0x71efff }));
      beacon.position.set(0, floors * floorHeight + 0.48, 0);
      tower.add(beacon);
      tower.userData.label = label;
      return tower;
    }

    const towerA = createTower({ x: -2.25, z: 0.15, floors: 8, width: 1.45, depth: 1.38, label: "TOWER A" });
    const towerB = createTower({ x: 0, z: -0.62, floors: 12, width: 1.62, depth: 1.5, label: "TOWER B" });
    const towerC = createTower({ x: 2.2, z: 0.3, floors: 7, width: 1.4, depth: 1.35, label: "TOWER C" });

    function addCrane(x, z, height, armLength, rotation = 0) {
      const crane = new THREE.Group();
      crane.position.set(x, 0, z);
      crane.rotation.y = rotation;
      const metal = new THREE.MeshStandardMaterial({ color: 0x8f8bff, emissive: 0x5e55df, emissiveIntensity: 0.58, metalness: 0.7, roughness: 0.26 });
      const gold = new THREE.MeshStandardMaterial({ color: 0xe7b4ff, emissive: 0x9e62ee, emissiveIntensity: 0.35, metalness: 0.65, roughness: 0.3 });
      const mast = new THREE.Mesh(new THREE.BoxGeometry(0.055, height, 0.055), metal);
      mast.position.y = height / 2;
      crane.add(mast);
      const boom = new THREE.Mesh(new THREE.BoxGeometry(armLength, 0.06, 0.06), gold);
      boom.position.set(armLength * 0.28, height - 0.1, 0);
      crane.add(boom);
      const rear = new THREE.Mesh(new THREE.BoxGeometry(armLength * 0.34, 0.07, 0.07), metal);
      rear.position.set(-armLength * 0.34, height - 0.1, 0);
      crane.add(rear);
      const cable = new THREE.Mesh(new THREE.BoxGeometry(0.018, 1.2, 0.018), gold);
      cable.position.set(armLength * 0.55, height - 0.7, 0);
      crane.add(cable);
      const hook = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.018, 6, 14, Math.PI), gold);
      hook.position.set(armLength * 0.55, height - 1.32, 0);
      hook.rotation.z = Math.PI;
      crane.add(hook);
      const brace = new THREE.Mesh(new THREE.BoxGeometry(armLength * 0.78, 0.025, 0.025), metal);
      brace.position.set(armLength * 0.2, height - 0.55, 0);
      brace.rotation.z = -0.19;
      crane.add(brace);
      site.add(crane);
      return crane;
    }
    const craneA = addCrane(-2.8, -0.9, 5.1, 3.1, 0.12);
    const craneB = addCrane(0.2, -2.3, 6.3, 3.7, -0.12);
    const craneC = addCrane(2.8, 1.2, 4.5, 2.6, 0.45);

    // Floating digital-twin foundation and luminous site grid.
    const platform = new THREE.Mesh(new THREE.BoxGeometry(8.1, 0.12, 5.5), new THREE.MeshStandardMaterial({ color: 0x141c4d, metalness: 0.85, roughness: 0.28, emissive: 0x272c87, emissiveIntensity: 0.36, transparent: true, opacity: 0.8 }));
    platform.position.y = -0.16;
    site.add(platform);
    const platformEdges = new THREE.LineSegments(new THREE.EdgesGeometry(platform.geometry), cyanEdge);
    platformEdges.position.copy(platform.position);
    site.add(platformEdges);
    const grid = new THREE.GridHelper(15, 36, 0x3e70c9, 0x29365f);
    grid.position.y = -0.08;
    grid.material.transparent = true;
    grid.material.opacity = 0.38;
    site.add(grid);

    const orbitMat = new THREE.MeshBasicMaterial({ color: 0x796cff, transparent: true, opacity: 0.36 });
    const orbit1 = new THREE.Mesh(new THREE.TorusGeometry(4.25, 0.012, 5, 160), orbitMat);
    orbit1.rotation.x = Math.PI / 2.55;
    orbit1.position.y = 1.45;
    site.add(orbit1);
    const orbit2 = new THREE.Mesh(new THREE.TorusGeometry(3.65, 0.009, 5, 150), new THREE.MeshBasicMaterial({ color: 0x46d9e8, transparent: true, opacity: 0.3 }));
    orbit2.rotation.x = Math.PI / 2.2;
    orbit2.rotation.z = 0.45;
    orbit2.position.y = 2.2;
    site.add(orbit2);

    // Small glowing site nodes and vertical data beacons.
    const nodePositions = [];
    for (let i = 0; i < 42; i++) {
      const x = (Math.random() - 0.5) * 8.8;
      const y = 0.25 + Math.random() * 5.4;
      const z = (Math.random() - 0.5) * 5.8;
      nodePositions.push(x, y, z);
    }
    const nodeGeometry = new THREE.BufferGeometry();
    nodeGeometry.setAttribute("position", new THREE.Float32BufferAttribute(nodePositions, 3));
    const nodeCloud = new THREE.Points(nodeGeometry, new THREE.PointsMaterial({ color: 0x9b9aff, size: 0.055, transparent: true, opacity: 0.92, sizeAttenuation: true }));
    site.add(nodeCloud);
    const particlePositions = new Float32Array(260 * 3);
    for (let i = 0; i < 260; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 12;
      particlePositions[i * 3 + 1] = Math.random() * 7.5;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 9;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    const particles = new THREE.Points(particleGeometry, new THREE.PointsMaterial({ color: 0x66cfff, size: 0.025, transparent: true, opacity: 0.65 }));
    site.add(particles);

    const pointer = { x: 0, y: 0 };
    let clickPulse = 0;
    const onPointerMove = (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onClick = () => { clickPulse = 1; };
    const onFocus = () => { pointer.x = 0; pointer.y = 0; clickPulse = 1; };
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("click", onClick);
    window.addEventListener("buildwise-focus-model", onFocus);

    const resize = () => {
      const width = canvas.clientWidth || 520;
      const height = canvas.clientHeight || 410;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener("resize", resize);

    const clock = new THREE.Clock();
    let raf = 0;
    let disposed = false;
    const animate = () => {
      if (disposed) return;
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      site.rotation.y += (pointer.x * 0.105 - site.rotation.y) * 0.018;
      site.rotation.x += (-pointer.y * 0.025 - site.rotation.x) * 0.018;
      towerA.position.y = Math.sin(t * 0.8) * 0.018;
      towerB.position.y = Math.sin(t * 0.8 + 0.8) * 0.025;
      towerC.position.y = Math.sin(t * 0.8 + 1.6) * 0.018;
      craneA.rotation.y = 0.12 + Math.sin(t * 0.22) * 0.06;
      craneB.rotation.y = -0.12 + Math.sin(t * 0.18 + 1) * 0.06;
      craneC.rotation.y = 0.45 + Math.sin(t * 0.2 + 2) * 0.08;
      orbit1.rotation.z = t * 0.055;
      orbit2.rotation.z = 0.45 - t * 0.04;
      particles.rotation.y = t * 0.012;
      nodeCloud.rotation.y = -t * 0.018;
      clickPulse = Math.max(0, clickPulse - 0.012);
      orbitMat.opacity = 0.28 + clickPulse * 0.38 + Math.sin(t * 1.5) * 0.045;
      blueLight.intensity = 95 + Math.sin(t * 1.2) * 12;
      renderer.render(scene, camera);
    };
    animate();

    const cleanup = () => {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("buildwise-focus-model", onFocus);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("click", onClick);
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
    };
    window.addEventListener("pagehide", cleanup, { once: true });
  } catch (error) {
    console.warn("Three.js digital twin could not initialize. Check internet access and WebGL support.", error);
    const fallback = document.createElement("div");
    fallback.className = "scene-load-fallback";
    fallback.innerHTML = "<b>3D MODEL UNAVAILABLE</b><span>Enable WebGL and internet access to load the interactive site model.</span>";
    canvas.parentElement?.appendChild(fallback);
  }
}
