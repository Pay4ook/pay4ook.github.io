// Saturn 3D — Desktop only (> 1024px)
if (window.innerWidth > 1024) {
  function init() {
    if (typeof THREE === 'undefined') { setTimeout(init, 50); return; }
    const wrap = document.getElementById('saturnScene');
    if (!wrap) return;

    // Scene
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 4);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(800, 600);
    wrap.appendChild(renderer.domElement);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    // Lights
    const ambient = new THREE.AmbientLight(0x404040);
    const sun = new THREE.DirectionalLight(0xffffff, 1.5);
    sun.position.set(5, 3, 5);
    const back = new THREE.DirectionalLight(0x888888, 0.5);
    back.position.set(-5, -3, -5);
    scene.add(ambient, sun, back);

    // Saturn (sphere)
    const planetGeo = new THREE.SphereGeometry(1, 32, 32);
    const planetMat = new THREE.MeshPhongMaterial({
      color: 0xd4941c,
      emissive: 0x3d2e10,
      specular: 0x555555,
      shininess: 15
    });
    const planet = new THREE.Mesh(planetGeo, planetMat);
    scene.add(planet);

    // Rings (3 layers)
    const rings = new THREE.Group();
    
    // Outer ring
    const outerGeo = new THREE.RingGeometry(1.5, 2.5, 64);
    const outerMat = new THREE.MeshBasicMaterial({
      color: 0xffd700, side: THREE.DoubleSide, transparent: true, opacity: 0.7
    });
    const outer = new THREE.Mesh(outerGeo, outerMat);
    outer.rotation.x = Math.PI * 0.4;
    rings.add(outer);

    // Middle ring (brighter)
    const midGeo = new THREE.RingGeometry(1.1, 1.45, 64);
    const midMat = new THREE.MeshBasicMaterial({
      color: 0xffc107, side: THREE.DoubleSide, transparent: true, opacity: 0.8
    });
    const mid = new THREE.Mesh(midGeo, midMat);
    mid.rotation.x = Math.PI * 0.4;
    rings.add(mid);

    // Inner ring
    const innerGeo = new THREE.RingGeometry(1.0, 1.1, 64);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xffb300, side: THREE.DoubleSide, transparent: true, opacity: 0.9
    });
    const inner = new THREE.Mesh(innerGeo, innerMat);
    inner.rotation.x = Math.PI * 0.4;
    rings.add(inner);

    scene.add(rings);

    // Particles
    const pCount = 2000;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = 1.05 + Math.random() * 1.6;
      pPos[i*3] = Math.cos(angle) * r;
      pPos[i*3+1] = (Math.random()-0.5) * 0.05;
      pPos[i*3+2] = Math.sin(angle) * r;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xffd700, size: 0.02, transparent: true, opacity: 0.8
    });
    const particles = new THREE.Points(pGeo, pMat);
    particles.rotation.x = Math.PI * 0.4;
    scene.add(particles);

    // Stars
    const sGeo = new THREE.BufferGeometry();
    const sPos = new Float32Array(1000 * 3);
    for (let i = 0; i < 1000; i++) {
      sPos[i*3] = (Math.random()-0.5) * 20;
      sPos[i*3+1] = (Math.random()-0.5) * 20;
      sPos[i*3+2] = (Math.random()-0.5) * 20;
    }
    sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    scene.add(new THREE.Points(sGeo, new THREE.PointsMaterial({
      color: 0xffffff, size: 0.03, transparent: true, opacity: 0.7
    })));

    // Drag to spin
    let dragging = false, prevX = 0, velocity = 0;
    renderer.domElement.addEventListener('mousedown', e => { dragging = true; prevX = e.clientX; });
    renderer.domElement.addEventListener('mousemove', e => {
      if (!dragging) return;
      const dx = e.clientX - prevX;
      rings.rotation.z += dx * 0.01;
      particles.rotation.z += dx * 0.01;
      velocity = dx * 0.01;
      prevX = e.clientX;
    });
    renderer.domElement.addEventListener('mouseup', () => { dragging = false; });
    renderer.domElement.addEventListener('mouseleave', () => { dragging = false; });

    // Touch for PC
    renderer.domElement.addEventListener('touchstart', e => { dragging = true; prevX = e.touches[0].clientX; }, {passive: false});
    renderer.domElement.addEventListener('touchmove', e => {
      if (!dragging) return;
      e.preventDefault();
      const dx = e.touches[0].clientX - prevX;
      rings.rotation.z += dx * 0.01;
      particles.rotation.z += dx * 0.01;
      velocity = dx * 0.01;
      prevX = e.touches[0].clientX;
    }, {passive: false});
    renderer.domElement.addEventListener('touchend', () => { dragging = false; });

    // Animate
    function animate() {
      requestAnimationFrame(animate);
      if (!dragging) {
        planet.rotation.y += 0.002;
        rings.rotation.z += 0.001;
        particles.rotation.z += 0.001;
        velocity *= 0.98;
        if (Math.abs(velocity) > 0.0001) {
          rings.rotation.z += velocity;
          particles.rotation.z += velocity;
        }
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
}
