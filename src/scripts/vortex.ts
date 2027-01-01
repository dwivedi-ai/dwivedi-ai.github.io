// The same five point vortices and background drift as the static illustration.
const vortices = [
  [-1.6, 0.38, 1.25],
  [0.05, -0.48, -1.4],
  [1.54, 0.17, 1.18],
  [-0.52, 0.72, 0.48],
  [0.98, 1.04, -0.43],
];

const steps = 90;

function streamline(points = new Float32Array(steps * 2)) {
  let x = Math.random() * 6 - 3;
  let y = Math.random() * 3.6 - 1.8;
  for (let i = 0; i < steps; i++) {
    points[2 * i] = x;
    points[2 * i + 1] = y;
    let u = 0.62;
    let v = -0.18;
    for (const [cx, cy, strength] of vortices) {
      const dx = x - cx;
      const dy = y - cy;
      const spin = strength / (dx * dx + dy * dy + 0.012);
      u -= spin * dy;
      v += spin * dx;
    }
    // Limit speed near a core so the trail follows the curve.
    const step = 0.024 / (0.36 + Math.hypot(u, v));
    x += step * u;
    y += step * v;
  }
  return { points, phase: Math.random(), speed: 0.12 + Math.random() * 0.18 };
}

export function animateField(button: HTMLButtonElement) {
  const canvas = button.querySelector('canvas')!;
  const context = canvas.getContext('2d');
  if (!context) return;
  const ctx = context;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const trails: ReturnType<typeof streamline>[] = [];
  const playbackRate = 0.65;
  let visible = false;
  let paused = false;
  let frame = 0;
  let last = 0;
  let target = 0;

  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    if (now - last < 1000 / 24) return;
    const elapsed = Math.min(now - last, 64) / 1000;
    last = now;
    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = width / 620;
    ctx.lineCap = 'round';
    ctx.globalCompositeOperation = 'lighter';
    // Spread initialization across frames to avoid blocking the first paint.
    const count = Math.min(target, trails.length + Math.ceil(target / 12));
    while (trails.length < count) trails.push(streamline());
    for (const trail of trails) {
      trail.phase += elapsed * trail.speed * playbackRate;
      if (trail.phase >= 1) {
        Object.assign(trail, streamline(trail.points), { phase: 0 });
      }
      const { phase, points, speed } = trail;
      const position = phase * (steps - 1);
      const head = Math.floor(position);
      const fraction = position - head;
      const x = points[2 * head];
      const y = points[2 * head + 1];
      const fade = Math.max(0, 1 - (x / 3.1) ** 4 - (y / 1.93) ** 4);
      if (!fade) continue;
      ctx.globalAlpha = fade * Math.sin(Math.PI * phase) * 0.72;
      ctx.strokeStyle = speed > 0.26 ? '#b7dcff' : '#427fe7';
      ctx.beginPath();
      for (let i = Math.max(0, head - 7); i <= head; i++) {
        const j = 2 * i;
        const px = points[j] + fraction * (points[j + 2] - points[j]);
        const py = points[j + 1] + fraction * (points[j + 3] - points[j + 1]);
        ctx.lineTo((px / 6 + 0.5) * width, (py / 3.6 + 0.5) * height);
      }
      ctx.stroke();
    }
  }

  function sync() {
    cancelAnimationFrame(frame);
    button.disabled = reduced.matches;
    button.ariaLabel = paused ? 'Resume vortex animation' : 'Pause vortex animation';
    if (!visible || paused || reduced.matches || document.hidden) return;
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(button.clientWidth * scale);
    canvas.height = Math.round(button.clientHeight * scale);
    target = Math.round(button.clientWidth * 2);
    if (trails.length > target) trails.length = target;
    frame = requestAnimationFrame(draw);
  }

  button.addEventListener('click', () => {
    paused = !paused;
    sync();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(button);
  new ResizeObserver(sync).observe(button);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
}
