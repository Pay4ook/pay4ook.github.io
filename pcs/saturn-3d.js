// ========================
// SATURN 3D — Desktop Only (PC)
// ========================
(function() {
  // Mobile check
  if (window.innerWidth < 1024) return;

  function init() {
    const wrap = document.getElementById('saturnScene');
    if (!wrap) return;
    
    // Wait for Three.js to load
    if (typeof THREE === 'undefined') {
      setTimeout(init, 50);
      return;
    }

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0b1a);

    // Camera
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
    camera.position.set(0, 0, 4);
    camera.lookAt(0, 0, 0);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(800, 600);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    wrap.appendChild(renderer.domElement);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    // Lighting
    const ambient = new THREE.AmbientLight(0x404040, 1.0);
    scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(5, 3, 5);
    scene.add(dirLight);

    const pointLight = new THREE.PointLight(0xffd700, 0.8, 10);
    pointLight.position.set(-3, 2, 3);
    scene.add(pointLight);

    // Saturn Planet (Sphere)
    const planetGeo = new THREE.SphereGeometry(1, 64, 64);
    const planetMat = new THREE.MeshPhongMaterial({
      color: 0xd4941c,
      emissive: 0x3d2e10,
      specular: 0x444444,
      shininess: 25,
      flatShading: false
    });
    const planet = new THREE.Mesh(planetGeo, planetMat);
    scene.add(planet);

    // Saturn Rings (RingGeometry)
    const ringGeo = new THREE.RingGeometry(1.4, 2.4, 128);
    
    // Texture for rings
    const ringCanvas = document.createElement('canvas');
    ringCanvas.width = 512; ringCanvas.height = 512;
    const ctx = ringCanvas.getContext('2d');
    const grad = ctx.createRadialGradient(256, 256, 180, 256, 256, 380);
    grad.addColorStop(0, 'rgba(200,140,0,0.1)');
    grad.addColorStop(0.2, 'rgba(255,180,0,0.7)');
    grad.addColorStop(0.4, 'rgba(255,215,0,0.9)');
    grad.addColorStop(0.5, 'rgba(200,140,0,0.2)'); // Cassini division
    grad.addColorStop(0.6, 'rgba(255,180,0,0.8)');
    grad.addColorStop(1, 'rgba(200,140,0,0.1)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    const ringTex = new THREE.CanvasTexture(ringCanvas);
    const ringMat = new THREE.MeshBasicMaterial({
      map: ringTex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI * 0.42; // Tilt ~75 degrees
    scene.add(ring);

    // Particles (Gold dust around rings)
    const particleCount = 800;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = 1.3 + Math.random() * 1.2;
      pPos[i * 3] = Math.cos(angle) * r;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 0.1;
      pPos[i * 3 + 2] = Math.sin(angle) * r;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xffd700,
      size: 0.03,
      transparent: true,
      opacity: 0.7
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
      color: 0xffffff, size: 0.04, transparent: true, opacity: 0.6
    })));

    // Mouse interaction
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
  }

  init();
})();
