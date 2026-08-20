const lerp = (a, b, n) => (1 - n) * a + n * b;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);

// Cursor animation

const cursor = document.querySelector(".cursor");

let mouseX = 9999;
let mouseY = 9999;

window.addEventListener("mousemove", (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

let cx = mouseX,
  cy = mouseY,
  lastX = mouseX,
  lastY = mouseY;

function animate() {
  cx = lerp(cx, mouseX, 0.18);
  cy = lerp(cy, mouseY, 0.18);

  //   speed + direction from how far the mouse moved since last frame
  const vx = mouseX - lastX;
  const vy = mouseY - lastY;
  lastX = mouseX;
  lastY = mouseY;
  const speed = clamp(Math.hypot(vx, vy), 0, 40);
  const stretch = 1 + speed / 60;
  const angle = Math.atan2(vy, vx) * (180 / Math.PI);

  cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0) rotate(${angle}deg) scaleX(${stretch}) scaleY(${1 / (stretch * 0.4 + 0.6)})`;

  requestAnimationFrame(animate);
}
animate();

// pointer field animation
const title = document.getElementById("heroTitle");

title.querySelectorAll(".word").forEach((word) => {
  const text = word.textContent;
  word.textContent = "";
  [...text].forEach((ch) => {
    const span = document.createElement("span");
    span.className = "ch";
    span.textContent = ch;
    word.appendChild(span);
  });
});

const chars = [...title.querySelectorAll(".ch")];

const state = chars.map(() => ({ x: 0, y: 0, tx: 0, ty: 0 }));
let rects = [];

// MEASURE EACH CHARACTER'S CENTER ONCE, AND AGAIN ON RESIZE -
// NEVER INSIDE THE ANIMATION LOOP, IT'S EXPENSIVE
function measure() {
  rects = chars.map((el) => {
    const r = el.getBoundingClientRect();
    return { cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
  });
}
measure();
window.addEventListener("resize", measure);

const RADIUS = 240;
const STRENGTH = 34;

function animate2() {
  for (let i = 0; i < chars.length; i++) {
    const r = rects[i];
    const d = dist(cx, cy, r.cx, r.cy);

    if (d < RADIUS) {
      const falloff = 1 - d / RADIUS; // 1 = RIGHT AT THE CURSOR, 0 = AT THE EDGE
      const angle = Math.atan2(r.cy - cy, r.cx - cx);
      state[i].tx = Math.cos(angle) * falloff * STRENGTH;
      state[i].ty = Math.sin(angle) * falloff * STRENGTH;
    } else {
      state[i].tx = 0;
      state[i].ty = 0;
    }

    state[i].x = lerp(state[i].x, state[i].tx, 0.14);
    state[i].y = lerp(state[i].y, state[i].ty, 0.14);
    chars[i].style.transform =
      `translate3d(${state[i].x}px, ${state[i].y}px, 0)`;
  }
  requestAnimationFrame(animate2);
}
animate2();

// image trail effect
const zone = document.querySelector("[data-trail-zone]");
const layer = document.getElementById("trailLayer");

const images = [
  //   "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
  //   "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80",
  //   "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80",
  //   "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80",
  //   "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80",

  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRD5EXnHKKxlx4PQtx1suPPClPkDJlV8qAPzTTcpqz-8Q&s=10",
  "https://img.magnific.com/premium-photo/indian-female-model-red-saree_13329-2624.jpg",
  "https://i.pinimg.com/736x/c1/5d/02/c15d020633bd1f59d15979ae9219912c.jpg",
  "https://i.pinimg.com/1200x/14/aa/a1/14aaa1af7d9558d87ca7ee5c03c01420.jpg",
  "https://cdn2.stylecraze.com/wp-content/uploads/2018/05/1.-Aishwarya-Rai.jpg.avif",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
];

// pre-create a fixed pool of elements and reuse them
const POOL_SIZE = 10;
const pool = [];
for (let i = 0; i < POOL_SIZE; i++) {
  const el = document.createElement("div");
  el.className = "trailItem";
  const img = document.createElement("img");
  img.src = images[i % images.length];
  el.appendChild(img);
  layer.appendChild(el);
  pool.push(el);
}

let poolIndex = 0;
let lastTx = null,
  lastTy = null;
let inside = true;

zone.addEventListener("mouseenter", () => {
  inside = true;
});

zone.addEventListener("mouseleave", () => {
  inside = false;
  lastTx = null;
  lastTy = null;
});

window.addEventListener("mousemove", (e) => {
  inside = true;
  if (lastTx === null) {
    lastTx = e.clientX;
    lastTy = e.clientY;
  }

  // Only spawn once the cursor has moved far enough (60px)
  if (dist(e.clientX, e.clientY, lastTx, lastTy) < 60) return;
  lastTx = e.clientX;
  lastTy = e.clientY;

  const el = pool[poolIndex % POOL_SIZE];
  poolIndex++;
  const rot = (Math.random() * 16 - 8).toFixed(1);
  const posX = e.clientX - 75;
  const posY = e.clientY - 95;

  el.classList.remove("show");
  el.style.transition = "none";
  el.style.transform = `translate3d(${posX}px, ${posY}px, 0) scale(0.6) rotate(${rot}deg)`;
  void el.offsetWidth; // force reflow so transition restarts cleanly

  el.style.transition = "";
  requestAnimationFrame(() => {
    el.classList.add("show");
    el.style.transform = `translate3d(${posX}px, ${posY}px, 0) scale(1) rotate(${rot}deg)`;
  });

  clearTimeout(el._hideTimer);
  el._hideTimer = setTimeout(() => {
    el.classList.remove("show");
    el.style.transform = `translate3d(${posX}px, ${posY}px, 0) scale(0.8) rotate(${rot}deg)`;
  }, 800);
});
