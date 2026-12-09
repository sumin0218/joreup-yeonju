import { buildPoster, enterPoster } from "./poster.js?v=3";

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const data = await fetch("data/site.json?v=5").then((r) => r.json());
const C = data.concert, LINKS = { ...data.links, mapUrl: C.mapUrl };

// data-f="키" 자리에 공연 정보 채우기
function fill(root = document) {
  root.querySelectorAll("[data-f]").forEach((el) => { el.textContent = C[el.dataset.f] ?? ""; });
}

// 링크 연결. 구글폼 주소가 아직 없으면 두둥 티켓으로
function wireLinks() {
  document.querySelectorAll("[data-link]").forEach((a) => {
    const k = a.dataset.link;
    let href = LINKS[k];
    if (k === "bookingForm" && !href) { href = LINKS.ticket; a.classList.add("is-fallback"); }
    if (href) a.href = href; else a.removeAttribute("href");
  });
}

function renderAlbums() {
  $("#album-list").innerHTML = data.albums.map((a, i) => `
    <article class="album ${i % 2 ? "rev" : ""}">
      <a class="album-cover" ${a.link ? `href="${esc(a.link)}" target="_blank" rel="noopener"` : ""}><img src="${esc(a.cover)}" alt="${esc(a.title)} 앨범 커버" loading="lazy"></a>
      <div class="album-body">
        <p class="album-no">ALBUM ${String(i + 1).padStart(2, "0")}</p>
        <h3 class="album-title ${/[가-힣]/.test(a.title) ? "ko" : ""}">${esc(a.title)}</h3>
        ${a.titleEn && a.titleEn !== a.title ? `<p class="album-en">${esc(a.titleEn)}</p>` : ""}
        ${a.release ? `<p class="album-date">RELEASED ${esc(a.release)}</p>` : ""}
        ${a.desc ? `<p class="album-desc">${esc(a.desc)}</p>` : ""}
        ${a.tracks.length ? `<ol class="tracks">${a.tracks.map((t) => `
          <li><button class="trk" type="button" data-src="${esc(t.preview)}" data-title="${esc(t.title)}" aria-label="${esc(t.title)} 15초 미리듣기">
            <span class="trk-no">${String(t.no).padStart(2, "0")}</span>
            <span class="trk-tt"><b class="${/[가-힣]/.test(t.title) ? "ko" : ""}">${esc(t.title)}</b>${t.feat ? `<small>${esc(t.feat)}</small>` : ""}</span>
            <span class="trk-ic" aria-hidden="true"></span>
            <i class="trk-bar" aria-hidden="true"></i>
          </button></li>`).join("")}</ol>
          <p class="tracks-hint">곡을 누르면 15초 미리듣기</p>` : ""}
        ${a.link ? `<a class="album-link" href="${esc(a.link)}" target="_blank" rel="noopener">▶ 멜론에서 듣기 <b>↗</b></a>` : ""}
      </div>
    </article>`).join("");
}

function renderLineup() {
  const P = data.performers;
  $("#lineup-list").innerHTML = `
    <div class="lu-group">
      <h3 class="lu-head">MAIN ARTIST</h3>
      <ul class="lu-main">${P.main.map((p) => `
        <li class="pf main">
          <div class="pf-photo">${p.photo ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy">` : `<span aria-hidden="true">${esc((p.nameEn || p.name)[0])}</span>`}</div>
          <p class="pf-name">${esc(p.name)}</p>
          ${p.nameEn ? `<p class="pf-en">${esc(p.nameEn)}</p>` : ""}
        </li>`).join("")}
      </ul>
    </div>
    <div class="lu-group">
      <h3 class="lu-head">GUEST</h3>
      <ul class="lu-guests">${P.guests.map((g, i) => `<li style="--r:${[-2, 1.5, -1, 2, -1.5, 1][i % 6]}deg">${esc(g)}</li>`).join("")}</ul>
    </div>`;
}

// 배경음악: 기본은 켜짐. 브라우저가 자동재생을 막으면 첫 터치/클릭 때 시작해요
function initSound() {
  const btn = $(".sound"), audio = $("#bgm"), lb = $(".sound-lb");
  audio.volume = 0.6;
  let want = true;
  const set = (on) => {
    btn.setAttribute("aria-pressed", on);
    btn.setAttribute("aria-label", on ? "배경음악 끄기" : "배경음악 켜기");
    lb.textContent = on ? "SOUND ON" : "SOUND OFF";
    document.body.classList.toggle("sound-on", on);
  };
  const start = async () => {
    if (!want || !audio.paused) return true;
    try { await audio.play(); return true; } catch (e) { return false; }
  };
  const arm = () => {
    const go = async (e) => {
      if (e.target.closest(".sound")) return; // 버튼은 아래 토글이 처리
      if (await start()) off();
    };
    const off = () => ["pointerdown", "keydown", "touchend"].forEach((t) => removeEventListener(t, go, true));
    ["pointerdown", "keydown", "touchend"].forEach((t) => addEventListener(t, go, true));
  };
  set(true);
  start().then((ok) => { if (!ok) arm(); });
  btn.addEventListener("click", async () => {
    if (want) { want = false; audio.pause(); set(false); }
    else { want = true; set(true); if (!(await start())) set(false); }
  });
}

// 15초 미리듣기: 한 번에 한 곡, 재생 중엔 배경음악을 잠시 멈췄다가 끝나면 다시 켜요
function initPreview() {
  const pv = new Audio();
  pv.preload = "none";
  const bgm = $("#bgm");
  let cur = null, raf = 0, bgmWas = false;
  const tick = () => {
    if (cur && pv.duration) cur.style.setProperty("--p", Math.min(1, pv.currentTime / pv.duration));
    raf = requestAnimationFrame(tick);
  };
  const stop = (resume = true) => {
    cancelAnimationFrame(raf);
    if (cur) { cur.classList.remove("playing", "loading"); cur.style.setProperty("--p", 0); }
    cur = null;
    pv.pause();
    if (resume && bgmWas && document.body.classList.contains("sound-on")) bgm.play().catch(() => {});
    bgmWas = false;
  };
  pv.addEventListener("ended", () => stop());
  pv.addEventListener("playing", () => cur?.classList.replace("loading", "playing"));
  $("#album-list").addEventListener("click", async (e) => {
    const b = e.target.closest(".trk");
    if (!b) return;
    if (b === cur) { stop(); return; }
    const was = cur ? bgmWas : !bgm.paused;
    stop(false);
    bgmWas = was;
    bgm.pause();
    cur = b;
    b.classList.add("loading");
    pv.src = b.dataset.src;
    try { await pv.play(); tick(); }
    catch (err) { stop(); }
    track("preview_play", { title: b.dataset.title, album: b.closest(".album")?.querySelector(".album-title")?.textContent });
  });
  // 사운드 버튼을 켜면 미리듣기는 멈춰요
  $(".sound").addEventListener("click", () => { if (cur) stop(false); });
}

// GA 이벤트: 어떤 버튼으로 예매/멜론에 갔는지
const track = (name, params) => window.gtag?.("event", name, params);
function initTracking() {
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    const k = a.dataset.link;
    const where = a.classList.contains("dock") ? "dock" : a.closest(".hero") ? "hero" : a.closest("section")?.id || "etc";
    if (k === "ticket") track("ticket_click", { position: where });
    else if (k === "bookingForm") track("booking_click", { position: where });
    else if (k === "mapUrl") track("map_click");
    else if (a.closest(".album")) track("melon_click", { album: a.closest(".album").querySelector(".album-title")?.textContent, position: a.classList.contains("album-cover") ? "cover" : "button" });
  }, true);
  $(".sound").addEventListener("click", () => setTimeout(() => track("sound_toggle", { state: document.body.classList.contains("sound-on") ? "on" : "off" }), 0));
}

fill();
wireLinks();
initTracking();
renderAlbums();
initPreview();
renderLineup();
initSound();

const poster = $("#poster");
const frame = await buildPoster(poster, C);
document.body.classList.remove("is-loading");
enterPoster(poster, frame);
setTimeout(() => document.querySelector(".dock")?.classList.add("show"), 3400);
