import { buildPoster, enterPoster } from "./poster.js?v=2";

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const data = await fetch("data/site.json?v=2").then((r) => r.json());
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
      <div class="album-cover"><img src="${esc(a.cover)}" alt="${esc(a.title)} 앨범 커버" loading="lazy"></div>
      <div class="album-body">
        <p class="album-no">ALBUM ${String(i + 1).padStart(2, "0")}</p>
        <h3 class="album-title ${/[가-힣]/.test(a.title) ? "ko" : ""}">${esc(a.title)}</h3>
        ${a.titleEn && a.titleEn !== a.title ? `<p class="album-en">${esc(a.titleEn)}</p>` : ""}
        ${a.release ? `<p class="album-date">RELEASED ${esc(a.release)}</p>` : ""}
        ${a.desc ? `<p class="album-desc">${esc(a.desc)}</p>` : ""}
        ${a.tracks.length ? `<ol class="tracks">${a.tracks.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>` : `<p class="tracks-soon">트랙리스트 준비 중</p>`}
      </div>
    </article>`).join("");
}

function renderLineup() {
  $("#lineup-list").innerHTML = data.performers.map((p) => `
    <li class="pf ${p.role === "MAIN" ? "main" : ""}">
      <div class="pf-photo">${p.photo ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy">` : `<span aria-hidden="true">${p.nameEn === "TBA" ? "?" : esc((p.nameEn || p.name)[0])}</span>`}</div>
      <p class="pf-role">${esc(p.role)}</p>
      <p class="pf-name">${esc(p.name)}</p>
      ${p.nameEn && p.nameEn.toUpperCase() !== p.name.toUpperCase() ? `<p class="pf-en">${esc(p.nameEn)}</p>` : ""}
      ${p.bio ? `<p class="pf-bio">${esc(p.bio)}</p>` : ""}
    </li>`).join("");
}

// 배경음악: 브라우저가 자동재생을 막아서, 버튼을 눌러야 켜져요
function initSound() {
  const btn = $(".sound"), audio = $("#bgm"), lb = $(".sound-lb");
  audio.volume = 0.6;
  const set = (on) => {
    btn.setAttribute("aria-pressed", on);
    btn.setAttribute("aria-label", on ? "배경음악 끄기" : "배경음악 켜기");
    lb.textContent = on ? "SOUND ON" : "SOUND OFF";
    document.body.classList.toggle("sound-on", on);
  };
  btn.addEventListener("click", async () => {
    if (audio.paused) {
      try { await audio.play(); set(true); } catch (e) { set(false); }
    } else { audio.pause(); set(false); }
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
