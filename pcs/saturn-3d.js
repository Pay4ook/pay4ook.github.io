// Saturn 3D — Three.js
(function() {
  'use strict';
  
  function init() {
    if (typeof THREE === 'undefined') {
      console.error('Three.js not loaded');
      return;
    }

    const container = document.getElementById('saturnContainer');
    const canvas = document.getElementById('saturn-canvas');
    if (!container || !canvas) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a1a);

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, 3.5);
    camera.lookAt(0, 0, 0);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.insertBefore(canvas, container.firstChild);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x404060, 0.8);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.8);
    directionalLight.position.set(5, 3, 5);
    const pointLight = new THREE.PointLight(0xffd700, 1.2, 15);
    pointLight.position.set(-3, 2, 3);
    scene.add(ambientLight, directionalLight, pointLight);

    // Saturn planet
    const planetGeometry = new THREE.SphereGeometry(0.6, 64, 64);
    const planetMaterial = new THREE.MeshPhongMaterial({
      color: 0xc4a44a,
      emissive: 0x3d2e10,
      specular: 0x555555,
      shininess: 30,
    });
    const planet = new THREE.Mesh(planetGeometry, planetMaterial);
    scene.add(planet);

    // Saturn rings
    const ringGroup = new THREE.Group();
    
    const ringBands = [
      { inner: 0.8, outer: 0.95, color: 0xb8940a, opacity: 0.7 },
      { inner: 0.95, outer: 1.05, color: 0xffd700, opacity: 0.9 },
      { inner: 1.05, outer: 1.2, color: 0xffcc00, opacity: 0.95 },
      { inner: 1.2, outer: 1.3, color: 0xb8940a, opacity: 0.75 },
      { inner: 1.3, outer: 1.5, color: 0xffd700, opacity: 0.85 },
      { inner: 1.5, outer: 1.6, color: 0xc4a44a, opacity: 0.6 },
    ];

    ringBands.forEach(band => {
      const geometry = new THREE.RingGeometry(band.inner, band.outer, 128);
      const material = new THREE.MeshBasicMaterial({
        color: band.color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: band.opacity,
      });
      const ring = new THREE.Mesh(geometry, material);
      ring.rotation.x = Math.PI * 0.42;
      ringGroup.add(ring);
    });

    scene.add(ringGroup);

    // Particles
    const particleCount = 800;
    const particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    
    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 0.8 + Math.random() * 0.9;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 0.08;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMaterial = new THREE.PointsMaterial({
      color: 0xffd700,
      size: 0.015,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    particles.rotation.x = Math.PI * 0.42;
    scene.add(particles);

    // Mouse interaction
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    canvas.addEventListener('mousedown', (e) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
      canvas.style.cursor = 'grabbing';
    });

    canvas.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const deltaX = e.clientX - previousMousePosition.x;
      planet.rotation.y += deltaX * 0.01;
      ringGroup.rotation.z += deltaX * 0.005;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    canvas.addEventListener('mouseup', () => {
      isDragging = false;
      canvas.style.cursor = 'grab';
    });

    canvas.addEventListener('mouseleave', () => {
      isDragging = false;
      canvas.style.cursor = 'grab';
    });

    // Animation loop
    function animate() {
      requestAnimationFrame(animate);
      
      if (!isDragging) {
        planet.rotation.y += 0.003;
        ringGroup.rotation.z += 0.0015;
        particles.rotation.z += 0.0015;
      }
      
      renderer.render(scene, camera);
    }
    
    animate();

    // Resize handler
    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);
  }

  // Wait for DOM and Three.js
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
