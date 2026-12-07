import { buildPoster, enterPoster } from "./poster.js?v=3";

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const data = await fetch("data/site.json?v=3").then((r) => r.json());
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
        ${a.tracks.length ? `<ol class="tracks">${a.tracks.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>` : ""}
        ${a.link ? `<a class="album-link" href="${esc(a.link)}" target="_blank" rel="noopener">▶ 벅스에서 듣기 <b>↗</b></a>` : ""}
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

fill();
wireLinks();
renderAlbums();
renderLineup();
initSound();

const poster = $("#poster");
const frame = await buildPoster(poster, C);
document.body.classList.remove("is-loading");
enterPoster(poster, frame);
setTimeout(() => document.querySelector(".dock")?.classList.add("show"), 3400);
