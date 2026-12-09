// 메인 포스터: Figma A3 프레임(3508 × 4960)의 레이어를 그대로 겹쳐 그리고
// 입장 애니메이션 → 흔들림(idle) 순서로 움직여요.
// 레이어 좌표는 assets/img/poster/layers.json (Figma 프레임 px 기준)

export const FRAME = { w: 3508, h: 4960 };

// 레이어별 움직임
//  enter: 입장 방식   idle: 반복 움직임   o: 회전 기준점(transform-origin)   a: 흔들림 세기(도)
const MOTION = {
  "bg":          { enter: "zoom",  idle: "none" },
  "sil-logo":    { enter: "fade",  idle: "none",   t: 0.15 },
  "sil-concert": { enter: "fade",  idle: "none",   t: 0.15 },
  "sil-man":     { enter: "rise",  idle: "breath", t: 0.35, o: "50% 100%", a: 0.6 },
  "man":         { enter: "rise",  idle: "breath", t: 0.45, o: "50% 100%", a: 0.8 },  // 몸(도리토스) + 얼굴을 한 덩어리로
  "logo":        { enter: "slam",  idle: "pulse",  t: 1.45, o: "45% 55%",  a: 1.2 },
  "pizza":       { enter: "spin",  idle: "spin",   t: 1.75, o: "50% 50%" },
  "cctv":        { enter: "swing", idle: "swing",  t: 1.85, o: "30% 0%",   a: 7 },
  "concert":     { enter: "right", idle: "sway",   t: 1.95, o: "50% 50%",  a: 2.5 },
  "buzz":        { enter: "right", idle: "sway",   t: 2.1,  o: "50% 100%", a: 4 },
  "soldier1":    { enter: "pop",   idle: "wobble", t: 2.3,  o: "50% 100%", a: 10 },
  "yusoku":      { enter: "left",  idle: "sway",   t: 2.2,  o: "50% 50%",  a: 2.5 },
  "with-yusoku": { enter: "stamp", idle: "sway",   t: 2.45, o: "50% 50%",  a: 2 },
  "pole":        { enter: "rise",  idle: "sway",   t: 2.5,  o: "20% 100%", a: 1.2 },
  "trash":       { enter: "pop",   idle: "sway",   t: 2.6,  o: "50% 100%", a: 2.5 },
  "barrel":      { enter: "pop",   idle: "sway",   t: 2.65, o: "50% 100%", a: 2 },
  "soju":        { enter: "pop",   idle: "wobble", t: 2.75, o: "50% 100%", a: 6 },
  "pig-helmet":  { enter: "pop",   idle: "wobble", t: 2.8,  o: "50% 100%", a: 8 },
  "log":         { enter: "pop",   idle: "sway",   t: 2.85, o: "50% 50%",  a: 3 },
  "pig":         { enter: "pop",   idle: "wobble", t: 2.95, o: "50% 100%", a: 9 },
  "soldier2":    { enter: "pop",   idle: "wobble", t: 3.0,  o: "50% 100%", a: 10 },
  "bar":         { enter: "fade",  idle: "none",   t: 3.1 },
};

// 한 덩어리로 움직일 레이어 묶음 (묶음 id: 레이어 id 목록)
const GROUPS = { man: ["man-body", "man-head"] };

// 포스터 위 글자 (Figma 텍스트 레이어 위치 그대로, 실제 글자로 그려요)
function textLayers(C) {
  return `
    <div class="pt pt-info" style="left:1.4823%;top:41.8145%">
      <p>January 30, 2027, ${C.timeEn}</p><p>&nbsp;</p><p>&nbsp;</p>
      <p>${C.venueEn}</p><p>&nbsp;</p>
      <p>B1, 12 Juheung-gil, Seocho-gu,</p><p>Seoul, South Korea</p><p>&nbsp;</p>
      <p>TICKET PRICE : ${C.priceEn}</p><p>&nbsp;</p>
      <p>GUEST : Sycho, Jxell</p><p>and more...</p>
    </div>
    <p class="pt pt-ko" style="left:1.7104%;top:44.6573%">졸업연주</p>
    <p class="pt pt-bar" style="left:2.0525%;top:96.8952%">2027 년 1월 30일 18:00 펄스 라이브 홀 (${C.address.replace(", B1", " B1")})</p>`;
}

export async function buildPoster(root, C) {
  const layers = await fetch("assets/img/poster/layers.json?v=3").then((r) => r.json());
  const frame = document.createElement("div");
  frame.className = "frame";
  const P = (v, base) => `${(v / base * 100).toFixed(4)}%`;
  const byId = Object.fromEntries(layers.map((L) => [L.id, L]));
  const groupOf = {};
  for (const [g, ids] of Object.entries(GROUPS)) for (const id of ids) groupOf[id] = g;
  const made = {};
  const img = (id) => `<img src="assets/img/poster/${id}.webp?v=3" alt="" draggable="false" ${id === "bg" ? 'fetchpriority="high"' : 'decoding="async"'}>`;
  const layerEl = (id, box) => {
    const m = MOTION[id] || { enter: "fade", idle: "none" };
    const el = document.createElement("div");
    el.className = `pl idle-${m.idle}`;
    el.dataset.id = id;
    el.style.cssText = `left:${P(box.x, FRAME.w)};top:${P(box.y, FRAME.h)};width:${P(box.w, FRAME.w)};height:${P(box.h, FRAME.h)};--o:${m.o || "50% 50%"};--a:${m.a || 0}deg;--d:${(3 + (box.w % 7) * 0.35).toFixed(2)}s;--dl:${(-(box.h % 5) * 0.6).toFixed(2)}s`;
    return el;
  };
  for (const L of layers) {
    const g = groupOf[L.id];
    if (g) {
      if (made[g]) continue;
      made[g] = true;
      const parts = GROUPS[g].map((id) => byId[id]).filter(Boolean);
      const x = Math.min(...parts.map((p) => p.x)), y = Math.min(...parts.map((p) => p.y));
      const box = { x, y, w: Math.max(...parts.map((p) => p.x + p.w)) - x, h: Math.max(...parts.map((p) => p.y + p.h)) - y };
      const el = layerEl(g, box);
      el.innerHTML = parts.map((p) => `<div class="pl-in" style="left:${P(p.x - x, box.w)};top:${P(p.y - y, box.h)};width:${P(p.w, box.w)};height:${P(p.h, box.h)}">${img(p.id)}</div>`).join("");
      frame.append(el);
      continue;
    }
    const el = layerEl(L.id, L);
    el.innerHTML = img(L.id);
    frame.append(el);
    // 글자는 막대 바로 위, 깡통 무리보다 위에
    if (L.id === "bar") frame.insertAdjacentHTML("beforeend", textLayers(C));
  }
  root.append(frame);


  // 이미지가 다 뜰 때까지 기다렸다가 시작 (최대 4초)
  const imgs = [...frame.querySelectorAll("img")];
  await Promise.race([
    Promise.all(imgs.map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; })))),
    new Promise((r) => setTimeout(r, 4000)),
  ]);
  return frame;
}

export function enterPoster(root, frame) {
  const g = window.gsap;
  const live = () => root.classList.add("is-live");
  root.classList.add("is-ready");
  if (!g) { live(); return; }
  const tl = g.timeline({ onComplete: live });
  const R = (a, b) => g.utils.random(a, b);
  for (const el of frame.querySelectorAll(".pl")) {
    const m = MOTION[el.dataset.id] || { enter: "fade" };
    const t = m.t || 0;
    g.set(el, { transformOrigin: m.o || "50% 50%" });
    switch (m.enter) {
      case "zoom":  tl.from(el, { scale: 1.18, opacity: 0, duration: 1.1, ease: "power2.out" }, t); break;
      case "fade":  tl.from(el, { opacity: 0, duration: 0.6 }, t); break;
      case "rise":  tl.from(el, { yPercent: 45, opacity: 0, duration: 0.9, ease: "back.out(1.3)" }, t); break;
      case "drop":  tl.from(el, { yPercent: -120, rotation: -18, opacity: 0, duration: 0.8, ease: "bounce.out" }, t); break;
      case "slam":  tl.from(el, { scale: 2.6, rotation: -12, opacity: 0, duration: 0.45, ease: "power4.in" }, t)
                      .to(frame, { keyframes: [{ xPercent: -1.2, yPercent: .45 }, { xPercent: 1, yPercent: -.35 }, { xPercent: -.5, yPercent: .2 }, { xPercent: 0, yPercent: 0 }], duration: 0.4, ease: "none" }, t + 0.45); break;
      case "spin":  tl.from(el, { rotation: -540, scale: 0.2, opacity: 0, duration: 1, ease: "power3.out" }, t); break;
      case "swing": tl.from(el, { yPercent: -160, rotation: 40, duration: 1, ease: "elastic.out(1, 0.45)" }, t); break;
      case "right": tl.from(el, { xPercent: 120, rotation: 25, opacity: 0, duration: 0.8, ease: "back.out(1.5)" }, t); break;
      case "left":  tl.from(el, { xPercent: -140, rotation: -25, opacity: 0, duration: 0.8, ease: "back.out(1.5)" }, t); break;
      case "stamp": tl.from(el, { scale: 2.2, rotation: R(-20, 20), opacity: 0, duration: 0.35, ease: "back.out(2)" }, t); break;
      case "pop":   tl.from(el, { scale: 0, rotation: R(-30, 30), duration: 0.5, ease: "back.out(2.4)" }, t); break;
    }
  }
  tl.from(frame.querySelectorAll(".pt-info p, .pt-ko"), { xPercent: -40, opacity: 0, duration: 0.45, stagger: 0.09, ease: "power3.out" }, 2.6);
  tl.from(frame.querySelector(".pt-bar"), { opacity: 0, duration: 0.5 }, 3.2);
}
