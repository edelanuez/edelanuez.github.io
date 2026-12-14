(() => {
  const S = window.SITE, body = document.body;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- fill content ---------- */
  const nameHTML = `<span>${esc(S.name.print)}</span>`;
  $$(".sheet .nm").forEach(n => (n.innerHTML = nameHTML));
  // warm speckles, final print only
  { let sd = 5; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; let d = "";
    for (let i = 0; i < 70; i++) { const cx = 560 + (r() - .5) * 900 * r(), cy = 420 + (r() - .5) * 760 * r();
      d += `<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${(1.6 + r() * 2.4).toFixed(1)}" fill="#e2875a" opacity="${(.35 + r() * .5).toFixed(2)}"/>`; }
    $(".rinse .speck").innerHTML = `<svg viewBox="0 0 1600 840" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">${d}</svg>`; }
  $("[data-about]").innerHTML = S.about;
  $$("[data-cv]").forEach(a => (a.href = S.contact.cv));

  const c = S.contact;
  const others = [
    c.linkedin && `<a href="${esc(c.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>`,
    c.github && `<a href="${esc(c.github)}" target="_blank" rel="noopener">GitHub</a>`
  ].filter(Boolean);
  $("[data-contact]").innerHTML = [
    others.length && `Other websites you can find me on: ${others.join(", ")}`,
    c.cv && `For more details, you can find my CV <a href="${esc(c.cv)}" target="_blank" rel="noopener">here</a>.`
  ].filter(Boolean).join("<br><br>");

  $("[data-research]").innerHTML = S.research.map((r, i) => {
    const tag = r.link ? "a" : "div";
    const href = r.link ? ` href="${esc(r.link)}" target="_blank" rel="noopener"` : "";
    return `<${tag} class="print"${href}>
      <span class="n">plate ${String(i + 1).padStart(2, "0")}</span>${r.link ? '<span class="go">↗</span>' : ""}
      <h4>${esc(r.title)}</h4><p>${esc(r.blurb)}</p>
      ${r.paper ? `<p class="paper">The most up-to-date version of this work can be found <a href="${esc(r.paper)}" target="_blank" rel="noopener">here ↗</a>.</p>` : ""}
      <div class="tags">${(r.tags || []).map(t => `<span>${esc(t)}</span>`).join("")}</div>
    </${tag}>`;
  }).join("");


  const empty = (what, dir) =>
    `<div class="empty">no ${what} yet. Drop images in <code>${dir}</code> and list them in <code>content.js</code>.</div>`;

  $("[data-art]").innerHTML = Object.entries(S.ART).map(([key, col], i) => {
    const all = col.sections ? col.sections.flatMap(x => x.pieces) : col.pieces;
    const cover = all.find(p => p.src);
    const n = all.length;
    return `<a class="print plate-link" href="${key}.html">
      ${cover ? `<span class="cover" style="background-image:url('${esc(cover.src)}')"></span>` : ""}
      <span class="n">collection ${String(i + 1).padStart(2, "0")}</span><span class="go">→</span>
      <h4>${esc(key)}</h4>
      <div class="tags"><span>${n ? n + (n === 1 ? " piece" : " pieces") : "coming soon"}</span></div>
    </a>`;
  }).join("") + (() => {
    const it = S.ENCOUNTERS.items, cover = it[0];
    return `<a class="print plate-link" href="encounters.html">
      ${cover ? `<span class="cover" style="background-image:url('${esc(cover.src)}')"></span>` : ""}
      <span class="n">collection ${String(Object.keys(S.ART).length + 1).padStart(2, "0")}</span><span class="go">→</span>
      <h4>encounters</h4>
      <div class="tags"><span>${it.length ? it.length + " seen" : "coming soon"}</span></div>
    </a>`;
  })();
  const sl = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, "-");
  $("[data-photos]").innerHTML = S.PHOTOS.map((g, i) => {
    const cover = g.photos[0];
    return `<a class="print plate-link" href="photos.html#${sl(g.title || "photos")}">
      ${cover ? `<span class="cover" style="background-image:url('${esc(cover.src)}')"></span>` : ""}
      <span class="n">roll ${String(i + 1).padStart(2, "0")}</span><span class="go">→</span>
      <h4>${esc(g.title || "photos")}</h4>
      <div class="tags"><span>${g.photos.length} ${g.photos.length === 1 ? "photo" : "photos"}</span></div>
    </a>`;
  }).join("");

  const M = S.MEDIA || [];
  const firstImg = (M.find(m => (m.images || []).length) || {}).images;
  $("[data-media]").innerHTML = `<a class="print plate-link" href="media.html">
      ${firstImg ? `<span class="cover" style="background-image:url('${esc(firstImg[0])}')"></span>` : ""}
      <span class="n">shelf</span><span class="go">→</span>
      <h4>media</h4>
      <div class="tags"><span>${M.length} ${M.length === 1 ? "thing" : "things"}</span></div>
    </a>`;
  if ($("[data-asof]")) $("[data-asof]").textContent = S.lastUpdated ? "as of " + S.lastUpdated : "";

  $("[data-misc]").innerHTML = S.MISC.map(m =>
    `<div class="item"><b>${esc(m.title)}</b>${m.link ? `<a href="${esc(m.link)}" target="_blank" rel="noopener">${esc(m.text)}</a>` : esc(m.text)}</div>`).join("");





  /* ---------- the print sequence ---------- */
  const STAGES = ["coat", "expose", "lift", "rinse", "dry"];
  const AT = { coat: 80, expose: 1300, lift: 3700, rinse: 4500, dry: 6500 };
  let timers = [];

  const mark = () => {};
  const setStage = s => {
    const idx = STAGES.indexOf(s);
    STAGES.forEach((x, i) => body.classList.toggle("s-" + x, i <= idx));
    body.dataset.stage = s; mark(s);
  };
  const finish = () => { timers.forEach(clearTimeout); timers = []; setStage("dry"); remember(); };
  const remember = () => { try { sessionStorage.setItem("printed", "1"); } catch (_) {} };
  const seen = () => { try { return sessionStorage.getItem("printed") === "1"; } catch (_) { return false; } };

  function play() {
    timers.forEach(clearTimeout); timers = [];
    STAGES.forEach(x => body.classList.remove("s-" + x));
    void body.offsetWidth; // restart transitions
    STAGES.forEach(s => timers.push(setTimeout(() => { setStage(s); if (s === "dry") remember(); }, AT[s])));
  }

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const deepLink = location.hash && location.hash !== "#top";
  if (reduced || seen() || deepLink) { body.classList.add("instant"); setStage("dry"); requestAnimationFrame(() => requestAnimationFrame(() => body.classList.remove("instant"))); } else play();

  $("#skip").addEventListener("click", finish);
  $("#sheet").addEventListener("click", () => { if (!body.classList.contains("s-dry")) finish(); });
  addEventListener("keydown", e => { if (!body.classList.contains("s-dry") && (e.key === "Escape" || e.key === "Enter")) finish(); });
  $$(".top a, .skip-link").forEach(a => a.addEventListener("click", finish));
  $("#replay").addEventListener("click", () => { scrollTo({ top: 0, behavior: "smooth" }); setTimeout(play, 450); });
})();
