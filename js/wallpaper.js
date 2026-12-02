/* Living wallpaper. A few dozen dots, four agent nodes, and a row of bars.
   Pauses when the tab is hidden. One still frame if motion is reduced. */

(function () {
  const canvas = document.getElementById('os-wall');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = { x: -9999, y: -9999 };
  let running = !document.hidden;
  let raf = 0;
  let accent = '#3dffb0';
  let frame = 0;

  const dots = Array.from({ length: 56 }, () => ({
    x: Math.random(),
    y: Math.random(),
    vx: (Math.random() - 0.5) * 0.00035,
    vy: (Math.random() - 0.5) * 0.00035,
    r: 1.1 + Math.random() * 1.3,
  }));
  const agents = [0, 1, 2, 3].map(i => ({
    x: 0.18 + (i % 2) * 0.58,
    y: 0.22 + Math.floor(i / 2) * 0.38,
    phase: i * 1.3,
  }));

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function readAccent() {
    const value = getComputedStyle(document.body).getPropertyValue('--os-accent').trim();
    if (value) accent = value;
  }

  function draw() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const t = reduce ? 0.8 : performance.now() / 1000;
    if (frame++ % 45 === 0) readAccent();
    ctx.clearRect(0, 0, w, h);

    const bars = 16;
    const slot = w / bars;
    for (let i = 0; i < bars; i++) {
      const lift = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.65 + i * 0.55));
      const bh = lift * h * 0.22;
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.07 + lift * 0.06;
      ctx.fillRect(i * slot + 10, h - bh - 28, Math.max(4, slot - 20), bh);
    }
    ctx.globalAlpha = 1;

    ctx.lineWidth = 1;
    for (let i = 0; i < agents.length; i++) {
      for (let j = i + 1; j < agents.length; j++) {
        ctx.strokeStyle = accent;
        ctx.globalAlpha = 0.18 + 0.16 * Math.sin(t * 1.3 + i + j);
        ctx.beginPath();
        ctx.moveTo(agents[i].x * w, agents[i].y * h);
        ctx.lineTo(agents[j].x * w, agents[j].y * h);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    agents.forEach(node => {
      const pulse = reduce ? 5 : 4.5 + Math.sin(t * 2 + node.phase) * 1.4;
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(node.x * w, node.y * h, pulse, 0, Math.PI * 2);
      ctx.fill();
    });

    dots.forEach(dot => {
      if (!reduce) {
        dot.x += dot.vx;
        dot.y += dot.vy;
        const dx = mouse.x - dot.x * w;
        const dy = mouse.y - dot.y * h;
        const near = dx * dx + dy * dy;
        if (near < 200 * 200 && near > 4) {
          dot.x += (dx / w) * 0.0016;
          dot.y += (dy / h) * 0.0016;
        }
        if (dot.x < 0 || dot.x > 1) dot.vx *= -1;
        if (dot.y < 0 || dot.y > 1) dot.vy *= -1;
      }
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.arc(dot.x * w, dot.y * h, dot.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function loop() {
    if (!running || reduce) return;
    draw();
    raf = requestAnimationFrame(loop);
  }

  resize();
  readAccent();
  draw();
  window.addEventListener('resize', () => { resize(); if (reduce) draw(); });
  window.addEventListener('pointermove', event => {
    mouse.x = event.clientX;
    mouse.y = event.clientY;
  });
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running && !reduce) loop();
    else cancelAnimationFrame(raf);
  });
  if (!reduce) loop();
})();
