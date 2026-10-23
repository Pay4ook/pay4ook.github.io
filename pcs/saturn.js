// Saturn 3D — Three.js (как на koltsa-saturn.vercel.app)
(function() {
  // Ждём загрузки Three.js
  if (typeof THREE === 'undefined') {
    setTimeout(arguments.callee, 100);
    return;
  }

  const wrap = document.getElementById('saturnScene');
  if (!wrap) return;

  // Scene
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0b1a);

  // Camera
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 4);

  // Renderer
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(800, 600);
  wrap.appendChild(renderer.domElement);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  // Lighting
  const ambient = new THREE.AmbientLight(0x404040, 1.0);
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
  dirLight.position.set(5, 3, 5);
  const pointLight = new THREE.PointLight(0xffd700, 0.8, 10);
  pointLight.position.set(-3, 2, 3);
  scene.add(ambient, dirLight, pointLight);

  // Saturn (Sphere)
  const planetGeo = new THREE.SphereGeometry(1, 64, 64);
  const planetMat = new THREE.MeshPhongMaterial({
    color: 0xd4941c,
    emissive: 0x3d2e10,
    specular: 0x555555,
    shininess: 25
  });
  const planet = new THREE.Mesh(planetGeo, planetMat);
  scene.add(planet);

  // Rings
  const ringGeo = new THREE.RingGeometry(1.4, 2.4, 128);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xffd700,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.8
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI * 0.42;
  scene.add(ring);

  // Particles
  const pCount = 1000;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const r = 1.3 + Math.random() * 1.2;
    pPos[i*3] = Math.cos(angle) * r;
    pPos[i*3+1] = (Math.random()-0.5) * 0.1;
    pPos[i*3+2] = Math.sin(angle) * r;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xffd700,
    size: 0.02,
    transparent: true,
    opacity: 0.8
  });
  const particles = new THREE.Points(pGeo, pMat);
  particles.rotation.x = Math.PI * 0.42;
  scene.add(particles);

  // Stars
  const sGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(500 * 3);
  for (let i = 0; i < 500; i++) {
    sPos[i*3] = (Math.random()-0.5)*20;
    sPos[i*3+1] = (Math.random()-0.5)*20;
    sPos[i*3+2] = (Math.random()-0.5)*20;
  }
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  scene.add(new THREE.Points(sGeo, new THREE.PointsMaterial({
    color: 0xffffff, size: 0.03, transparent: true, opacity: 0.7
  })));

  // Mouse drag to spin
  let isDragging = false;
  let prevX = 0;
  renderer.domElement.addEventListener('mousedown', (e) => { isDragging = true; prevX = e.clientX; });
  renderer.domElement.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - prevX;
    ring.rotation.z += dx * 0.005;
    particles.rotation.z += dx * 0.005;
    prevX = e.clientX;
  });
  renderer.domElement.addEventListener('mouseup', () => { isDragging = false; });
  renderer.domElement.addEventListener('mouseleave', () => { isDragging = false; });

  // Animation
  function animate() {
    requestAnimationFrame(animate);
    if (!isDragging) {
      planet.rotation.y += 0.005;
      ring.rotation.z += 0.002;
      particles.rotation.z += 0.002;
    }
    renderer.render(scene, camera);
  }
  animate();

  // Resize
  window.addEventListener('resize', () => {
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
})();
