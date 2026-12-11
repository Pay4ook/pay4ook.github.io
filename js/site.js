(function() {
  function injectWorksBackground() {
    // Находим секцию с проектами по тексту заголовка
    var allSections = document.querySelectorAll('section');
    var target = null;
    for (var i = 0; i < allSections.length; i++) {
      if (allSections[i].textContent.indexOf('Демонстрационные работы') !== -1) {
        target = allSections[i];
        break;
      }
    }
    if (!target) {
      console.log('Секция #works не найдена');
      return;
    }
    
    // Делаем секцию relative чтобы absolute дети позиционировались внутри
    target.style.position = 'relative';
    target.style.overflow = 'hidden';
    
    // Создаём контейнер фона
    var bg = document.createElement('div');
    bg.setAttribute('aria-hidden', 'true');
    bg.style.cssText = 'position:absolute;inset:0;z-index:0;pointer-events:none;';
    
    // 30 золотых точек-звёзд (сетка 6x5 + случайное смещение ±20px)
    var dotCount = 30;
    var gridCols = 6;
    var gridRows = 5;
    var minSize = 4;
    var maxSize = 8;
    var minOpacity = 0.7;
    var maxOpacity = 0.9;
    
    // Генерируем позиции в виде сетки с разбросом
    var dotsStyle = [];
    for (var i = 0; i < dotCount; i++) {
      var col = i % gridCols;
      var row = Math.floor(i / gridCols);
      // Базовая позиция в процентах
      var baseLeft = (col / gridCols) * 100 + (Math.random() - 0.5) * 20; // ±20px разброс
      var baseTop = (row / gridRows) * 100 + (Math.random() - 0.5) * 20; // ±20px разброс
      var size = minSize + Math.random() * (maxSize - minSize);
      var opacity = minOpacity + Math.random() * (maxOpacity - minOpacity);
      // Тёплый box-shadow
      var boxShadow = '0 0 12px rgba(166,124,82,0.6), 0 0 4px rgba(139,109,71,0.8)';
      dotsStyle.push({
        left: baseLeft,
        top: baseTop,
        size: size,
        opacity: opacity,
        boxShadow: boxShadow
      });
    }
    
    // Добавляем точки на страницу
    dotsStyle.forEach(function(d) {
      var el = document.createElement('div');
      el.style.cssText = 'position:absolute;width:'+d.size+'px;height:'+d.size+'px;background:#a67c52;border-radius:50%;left:'+d.left+'%;top:'+d.top+'%;opacity:'+d.opacity+';box-shadow:'+d.boxShadow+';';
      // Анимация пульсации
      var pulseDelay = 3 + Math.random() * 4;
      var pulseDuration = 1 + Math.random() * 2;
      el.style.animation = 'worksStarPulse ' + pulseDelay + 's ease-in-out ' + pulseDuration + 's infinite';
      bg.appendChild(el);
    });
    
    // Создаем SVG линии созвездий (между точками с расстоянием <15% ширины секции)
    var svgNS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('style', 'position:absolute;inset:0;pointer-events:none;width:100%;height:100%;z-index:0;');
    svg.setAttribute('aria-hidden', 'true');
    
    // Собираем координаты точек для расчета расстояний
    var pointCoords = [];
    bg.querySelectorAll('[border-radius]').forEach(function(el) {
      var style = window.getComputedStyle(el);
      var left = parseFloat(style.left);
      var top = parseFloat(style.top);
      pointCoords.push({left: left, top: top});
    });
    
    // Рисуем линии между близкими точками
    var sectionWidth = target.clientWidth;
    var maxDist = sectionWidth * 0.15; // 15% от ширины
    
    for (var i = 0; i < pointCoords.length; i++) {
      for (var j = i + 1; j < pointCoords.length; j++) {
        var dx = pointCoords[i].left - pointCoords[j].left;
        var dy = pointCoords[i].top - pointCoords[j].top;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) {
          var line = document.createElementNS(svgNS, 'line');
          line.setAttribute('x1', pointCoords[i].left + '%');
          line.setAttribute('y1', pointCoords[i].top + '%');
          line.setAttribute('x2', pointCoords[j].left + '%');
          line.setAttribute('y2', pointCoords[j].top + '%');
          line.setAttribute('stroke', '#a67c52');
          line.setAttribute('opacity', '0.15');
          line.setAttribute('stroke-width', '1');
          svg.appendChild(line);
        }
      }
    }
    
    bg.appendChild(svg);
    
    // 4 больших тёплых свечения
    var glows = [[20,30,500],[70,60,600],[40,80,400],[85,20,450]];
    glows.forEach(function(g) {
      var el = document.createElement('div');
      el.style.cssText = 'position:absolute;width:'+g[2]+'px;height:'+g[2]+'px;left:'+g[0]+'%;top:'+g[1]+'%;background:radial-gradient(circle, rgba(166,124,82,0.18) 0%, rgba(139,109,71,0.08) 40%, transparent 70%);border-radius:50%;filter:blur(80px);transform:translate(-50%,-50%);';
      bg.appendChild(el);
    });
    
    // Вставляем в начало секции
    target.insertBefore(bg, target.firstChild);
    
    // Поднимаем весь существующий контент поверх фона
    var children = target.children;
    for (var i = 1; i < children.length; i++) {
      children[i].style.position = 'relative';
      children[i].style.zIndex = '2';
    }
    
    console.log('Фон добавлен в секцию:', target.id || target.className);
  }
  
  // Вызываем после загрузки DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectWorksBackground);
  } else {
    injectWorksBackground();
  }
})();

/* Global Reactor Background */
(function() {
  var canvas, ctx, particles = [], lines = [], mouseX = 0, mouseY = 0;
  var reducedMotion = false;
  
  function supportsReduceMotion() {
    if ('matchMedia' in window) {
      try {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      } catch(e) { return false; }
    }
    return false;
  }
  
  function isMobile() {
    return window.innerWidth < 768;
  }
  
  var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  var particleCount = isMobile() ? 35 : 70;
  
  function init() {
    if (supportsReduceMotion()) return;
    
    canvas = document.getElementById('reactor-bg');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    
    canvas.width = Math.min(window.innerWidth * dpr, 2560);
    canvas.height = Math.min(window.innerHeight * dpr, 1440);
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    
    // Create particles
    for (var i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        radius: 1.5 + Math.random() * 1.5,
        alpha: 1
      });
    }
    
    // Create lines between close particles
    function createLines() {
      lines = [];
      for (var i = 0; i < particles.length; i++) {
        for (var j = i + 1; j < particles.length; j++) {
          var dx = particles[i].x - particles[j].x;
          var dy = particles[i].y - particles[j].y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 130) {
            lines.push({i: i, j: j, dist: dist, alpha: 0.25 * (1 - dist / 130)});
          }
        }
      }
    }
    
    window.addEventListener('resize', function() {
      canvas.width = Math.min(window.innerWidth * dpr, 2560);
      canvas.height = Math.min(window.innerHeight * dpr, 1440);
    });
    
    window.addEventListener('mousemove', function(e) {
      mouseX = e.clientX * dpr;
      mouseY = e.clientY * dpr;
    });
    
    document.addEventListener('visibilitychange', function() {
      if (document.hidden) {
        cancelAnimationFrame(animId);
      } else {
        animate();
      }
    });
    
    animate();
  }
  
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Move particles
    particles.forEach(function(p) {
      p.x += p.vx;
      p.y += p.vy;
      
      // Bounce off edges
      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      
      // Repel from mouse
      var dx = p.x - mouseX;
      var dy = p.y - mouseY;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 160 && dist > 0) {
        var force = (160 - dist) / 160;
        p.x -= (dx / dist) * force * 0.5;
        p.y -= (dy / dist) * force * 0.5;
      }
    });
    
    // Create lines
    createLines();
    
    // Draw particles
    particles.forEach(function(p) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, ' + p.alpha + ')';
      ctx.shadowColor = 'rgba(166, 124, 82, 0.8)';
      ctx.shadowBlur = 2;
      ctx.fill();
    });
    
    // Draw lines
    lines.forEach(function(l) {
      ctx.beginPath();
      ctx.moveTo(particles[l.i].x, particles[l.i].y);
      ctx.lineTo(particles[l.j].x, particles[l.j].y);
      ctx.strokeStyle = 'rgba(166, 124, 82, ' + l.alpha + ')';
      ctx.lineWidth = 1;
      ctx.stroke();
    });
    
    animId = requestAnimationFrame(animate);
  }
  
  init();
})();