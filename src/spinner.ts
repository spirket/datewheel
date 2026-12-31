export function spinner(
  label: string,
  min: number,
  max: number,
  current: number,
  step: number,
  display: (v: number) => string,
  commit: (value: number) => void,
  cyclic = false,
  onMoving?: (moving: boolean) => void,
) {
  const node = document.createElement("div");
  node.className = "sdw-spin";
  node.tabIndex = 0;
  node.setAttribute("role", "spinbutton");
  node.setAttribute("aria-label", label);
  node.setAttribute("aria-valuemin", String(min));
  node.setAttribute("aria-valuemax", String(max));
  const items = Array.from({ length: 7 }, () => {
    const item = document.createElement("span");
    item.ariaHidden = "true";
    node.append(item);
    return item;
  });
  const span = max - min + step;
  const wrap = cyclic && span >= 5 * step;
  const normalize = (v: number) =>
    wrap
      ? min + ((((v - min) % span) + span) % span)
      : Math.max(min, Math.min(max, v));
  const cache = new Map<number, string>();
  let position = current,
    target = current,
    frame = 0,
    lastFrame = 0;
  function paint() {
    const center = Math.round((position - min) / step);
    items.forEach((item, i) => {
      const distance = i - 3 + center - (position - min) / step;
      const raw = min + (center + i - 3) * step;
      const value = wrap ? normalize(raw) : raw;
      if (value >= min && value <= max && !cache.has(value))
        cache.set(value, display(value));
      const text = cache.get(value) ?? "";
      if (item.textContent !== text) item.textContent = text;
      item.style.transform =
        "translateY(" +
        distance * 100 +
        "%) rotateX(" +
        -distance * 15 +
        "deg)";
      item.style.opacity = String(Math.max(0, 1 - Math.abs(distance) * 0.27));
      item.classList.toggle("sdw-active", Math.abs(distance) < 0.5);
    });
  }
  const reduce = () =>
    typeof requestAnimationFrame !== "function" ||
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  function tick(now: number) {
    frame = 0;
    if (!node.isConnected) {
      onMoving?.(false);
      return;
    }
    const dt = Math.max(1, Math.min(50, now - lastFrame));
    lastFrame = now;
    position += (target - position) * (1 - Math.exp(-dt / 47));
    if (Math.abs(target - position) < 0.008 * step) position = target;
    paint();
    if (position !== target) frame = requestAnimationFrame(tick);
    else onMoving?.(false);
  }
  function aria() {
    node.setAttribute("aria-valuenow", String(current));
    node.setAttribute("aria-valuetext", display(current));
  }
  function move(v: number) {
    target = wrap ? v : normalize(v);
    const next = normalize(target);
    if (next !== current) {
      current = next;
      aria();
      commit(current);
    }
    if (
      position === target ||
      reduce() ||
      Math.abs(position - target) > 10 * step
    ) {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      position = target;
      paint();
      onMoving?.(false);
    } else if (!frame) {
      onMoving?.(true);
      lastFrame = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  paint();
  aria();
  node.onkeydown = (e) => {
    const keys: Record<string, number> = {
      ArrowUp: target + step,
      ArrowDown: target - step,
      PageUp: target + 5 * step,
      PageDown: target - 5 * step,
      Home: min,
      End: max,
    };
    if (e.key in keys) {
      e.preventDefault();
      move(keys[e.key]);
    }
  };
  // Preserve fractional trackpad deltas. A detent advances one row, even during easing.
  let pixels = 0,
    lastWheel = -Infinity;
  node.onwheel = (e) => {
    if (e.ctrlKey || !e.deltaY || dragging) return;
    e.preventDefault();
    if (
      e.timeStamp - lastWheel > 160 ||
      Math.sign(pixels) !== Math.sign(e.deltaY)
    )
      pixels = 0;
    lastWheel = e.timeStamp;
    pixels += e.deltaMode === 0 ? e.deltaY : e.deltaY * 40;
    if (Math.abs(pixels) >= 36) {
      move(target + Math.sign(pixels) * step);
      pixels %= 36;
    }
  };
  let start = 0,
    last = 0,
    time = 0,
    speed = 0,
    base = 0,
    dragging = false,
    row = 0;
  node.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    node.setPointerCapture(e.pointerId);
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    dragging = true;
    row = node.clientHeight / 5;
    onMoving?.(true);
    base = position;
    start = last = e.clientY;
    time = e.timeStamp;
    speed = 0;
  };
  node.onpointermove = (e) => {
    if (!node.hasPointerCapture(e.pointerId)) return;
    speed = (last - e.clientY) / Math.max(8, e.timeStamp - time);
    last = e.clientY;
    time = e.timeStamp;
    const v = base + ((start - last) / row) * step;
    position = wrap ? v : normalize(v);
    paint();
  };
  node.onlostpointercapture = node.onpointercancel = () => {
    if (!dragging) return;
    dragging = false;
    move(target);
  };
  node.onpointerup = (e) => {
    if (!node.hasPointerCapture(e.pointerId)) return;
    dragging = false;
    const movement = start - e.clientY;
    const momentum =
      e.timeStamp - time > 80 || reduce()
        ? 0
        : Math.max(-180, Math.min(180, speed * 85));
    const delta =
      Math.abs(movement) < 5
        ? (e.clientY - node.getBoundingClientRect().top) / row - 2.5
        : (movement + momentum) / row;
    move(min + Math.round((base - min) / step + delta) * step);
  };
  return node;
}
