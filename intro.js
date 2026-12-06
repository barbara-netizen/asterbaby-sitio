// Entrada de «Tu bebé y las estrellas».
// Siempre: los glifos aparecen sueltos, flotan, se juntan en ronda y cae el nombre.
// En el sitio público (asterbaby.app o ?publico) sigue la presentación con el texto de Bárbara:
// escenas con bebés, estrellas, glifos y el librito. Un toque pasa a la escena siguiente; «Saltar» entra.
(function () {
  const el = document.getElementById("intro"); if (!el) return;
  const qs = location.search;
  const PUBLICO = /(^|\.)asterbaby\.app$/.test(location.hostname) || /[?&]publico\b/.test(qs);
  const KEY = PUBLICO ? "ab_presentacion" : "ab_intro";
  let seen = false; try { seen = sessionStorage.getItem(KEY) === "1"; } catch (e) {}
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const force = /[?&]intro\b/.test(qs);
  let done = false;
  const end = () => {
    if (done) return; done = true;
    el.classList.add("out"); try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
    setTimeout(() => el.remove(), 700);
  };
  if ((seen || (reduce && !PUBLICO)) && !force) { el.remove(); return; }

  const W = innerWidth, H = innerHeight, cx = W / 2, cy = H / 2, sz = Math.max(54, Math.min(86, Math.min(W, H) * 0.12));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const S = ["ARIES", "TAURUS", "GEMINI", "CANCER", "LEO", "VIRGO", "LIBRA", "SCORPIO", "SAGITTARIUS", "CAPRICORN", "AQUARIUS", "PISCES"];
  const COL = ["#b5531c", "#4f5c1f", "#8a6410", "#2f4673"];
  const at = (x, y, r, sc) => `translate(${x - sz / 2}px,${y - sz / 2}px) rotate(${r}deg) scale(${sc})`;
  const mk = (tag, cls, parent = el) => { const n = document.createElement(tag); if (cls) n.className = cls; parent.append(n); return n; };
  const img = (src, cls, parent = el) => { const n = new Image(); n.src = src; n.alt = ""; n.className = cls || ""; parent.append(n); return n; };

  // ---------- escena 1: glifos en ronda y nombre ----------
  const glyphs = S.map((s, k) => {
    const im = img("img/g/" + s + ".png", "gl"); im.style.width = im.style.height = sz + "px";
    const sx = rnd(sz, W - sz), sy = rnd(sz, H - sz), r0 = rnd(-35, 35);
    const ang = -Math.PI / 2 + Math.PI / 12 + k * Math.PI / 6, rx = Math.min(W * 0.41, H * 0.6), ry = Math.min(H * 0.33, W * 0.6), fx = cx + rx * Math.cos(ang), fy = cy + ry * Math.sin(ang);
    if (reduce) { im.style.opacity = 1; im.style.transform = at(fx, fy, 0, 1); }
    else im.animate([
      { transform: at(sx, sy, r0, 0), opacity: 0, offset: 0 },
      { transform: at(sx, sy, r0, 1.15), opacity: 1, offset: 0.08 },
      { transform: at(sx, sy, r0, 1), opacity: 1, offset: 0.12 },
      { transform: at(sx + rnd(-14, 14), sy + rnd(-18, 18), r0 + 8, 1), opacity: 1, offset: 0.42 },
      { transform: at(fx, fy, 0, 1), opacity: 1, offset: 0.68, easing: "ease-out" },
      { transform: at(fx, fy + 4, 0, 1), opacity: 1, offset: 1 },
    ], { duration: 4600, delay: k * 110, fill: "forwards", easing: "ease-in-out" });
    return { im, fx, fy };
  });
  const tt = el.querySelector(".tt");
  let li = 0;
  [..."Tu bebé y las estrellas"].forEach((c) => {
    if (c === " ") { tt.append(" "); return; }
    const i = li++;
    const sp = document.createElement("span"); sp.textContent = c; sp.style.color = COL[i % 4]; tt.append(sp);
    if (reduce) sp.style.opacity = 1;
    else sp.animate([{ transform: "translateY(-70px)", opacity: 0 }, { transform: "translateY(8px)", opacity: 1, offset: 0.7 }, { transform: "translateY(0)", opacity: 1 }],
      { duration: 520, delay: 3300 + i * 85, fill: "forwards", easing: "cubic-bezier(.3,1.4,.5,1)" });
  });

  if (!PUBLICO) { el.addEventListener("click", end); setTimeout(end, 6400); return; }

  // ---------- presentación (sitio público) ----------
  el.querySelector(".skip").textContent = "Tocá para seguir";
  const saltar = mk("button", "saltar"); saltar.type = "button"; saltar.textContent = "Saltar ›";
  saltar.addEventListener("click", (ev) => { ev.stopPropagation(); end(); });
  const stage = mk("div", "stage");
  const card = mk("div", "card-tx");

  const fadeOut = (n, d = 450) => n.animate([{ opacity: getComputedStyle(n).opacity }, { opacity: 0 }], { duration: d, fill: "forwards" });
  const pop = (n, delay = 0, from = 0.3) => reduce ? (n.style.opacity = 1) : n.animate(
    [{ transform: `scale(${from})`, opacity: 0 }, { transform: "scale(1.08)", opacity: 1, offset: 0.7 }, { transform: "scale(1)", opacity: 1 }],
    { duration: 600, delay, fill: "forwards", easing: "ease-out" });
  const float = (n, amp = 8, dur = 2600) => { if (!reduce) n.animate([{ translate: "0 0" }, { translate: `0 ${-amp}px` }, { translate: "0 0" }], { duration: dur, iterations: Infinity, easing: "ease-in-out", delay: rnd(0, 800) }); };
  const twinkle = (n) => { if (!reduce) n.animate([{ rotate: "0deg", scale: 1 }, { rotate: "18deg", scale: 1.15 }, { rotate: "0deg", scale: 1 }], { duration: rnd(1600, 2600), iterations: Infinity, easing: "ease-in-out", delay: rnd(0, 900) }); };
  const clear = () => { [...stage.children].forEach((n) => fadeOut(n, 350)); setTimeout(() => (stage.innerHTML = ""), 380); };
  const stars = (n, box) => { for (let i = 0; i < n; i++) { const s = img("img/vin_estrella.png", "st", stage); const w = rnd(20, 42); s.style.width = w + "px"; s.style.left = rnd(box[0], box[2]) + "%"; s.style.top = rnd(box[1], box[3]) + "%"; s.style.opacity = 0; pop(s, 250 + i * 120); twinkle(s); } };
  const baby = (name, w = 46, top = 16) => { const b = img("img/p/" + name + ".png", "bb", stage); b.style.width = `min(${Math.min(w * 1.6, 92)}vw, ${w * 0.88}vh)`; b.style.top = top + "%"; b.style.opacity = 0; pop(b, 100); float(b); return b; };
  const say = (head, body) => {
    card.innerHTML = (head ? `<h2>${head}</h2>` : "") + (body ? `<p>${body}</p>` : "");
    if (reduce) { card.style.opacity = 1; return; }
    card.animate([{ opacity: 0, transform: "translate(-50%, 16px)" }, { opacity: 1, transform: "translate(-50%, 0)" }], { duration: 650, fill: "forwards", easing: "ease-out" });
  };

  const scenes = [
    { t: 4800, run() {
      tt.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: "forwards" });
      glyphs.forEach(({ im }) => fadeOut(im, 500));
      baby("jubilo_fuego", 56, 14); stars(7, [6, 6, 90, 44]);
      say("¿Llegó un bebé a la familia?", "Esta app arma su librito.");
    } },
    { t: 9500, run() {
      baby("posesi_agua", 44, 17); stars(4, [10, 8, 85, 40]);
      // los glifos vuelven en ronda alrededor del bebé, como el cielo de ese día
      S.forEach((s, k) => { const g = img("img/g/" + s + ".png", "gl2", stage); const a = k * Math.PI / 6, r = Math.min(W * 0.46, H * 0.32); g.style.left = `calc(50% + ${r * Math.cos(a)}px)`; g.style.top = `calc(31% + ${r * 0.8 * Math.sin(a)}px)`; g.style.opacity = 0; pop(g, 150 + k * 70); float(g, 5, 3000); });
      say("", "Con el nombre, la fecha, la hora y el lugar de nacimiento, la app calcula cómo estaba el cielo ese día: el Sol, la Luna, el Ascendente, Mercurio y Venus.");
    } },
    { t: 6500, run() {
      const book = mk("div", "book", stage);
      const cover = img("img/medallon_aire.jpg", "pg cover", book); cover.style.opacity = 0; pop(cover, 100, 0.6);
      ["img/luna_agua.jpg", "img/venus_fuego.jpg"].forEach((src, i) => { const p = img(src, "pg side s" + i, book); p.style.opacity = 0;
        if (reduce) p.style.opacity = 1; else p.animate([{ opacity: 0, transform: "translateX(0) rotate(0)" }, { opacity: 1, transform: `translateX(${i ? 40 : -40}%) rotate(${i ? 6 : -6}deg) scale(.9)` }], { duration: 800, delay: 900 + i * 250, fill: "forwards", easing: "ease-out" }); });
      stars(3, [6, 6, 92, 14]);
      say("", "Con eso compone un librito ilustrado de 13 × 18, con ilustraciones originales.");
    } },
    { t: 5800, run() {
      baby("sentaditoserio_tierra", 34, 16);
      say("No es un horóscopo.", "No dice cómo va a ser ni qué le va a pasar.");
    } },
    { t: 10000, run() {
      // pentagrama con los glifos como notas
      const staff = mk("div", "staff", stage); for (let i = 0; i < 5; i++) mk("i", "", staff);
      S.forEach((s, k) => { const g = img("img/g/" + s + ".png", "nota", staff); g.style.left = (4 + k * 8) + "%"; g.style.top = (78 - ((k * 5) % 9) * 9) + "%"; g.style.opacity = 0;
        if (reduce) g.style.opacity = 1; else g.animate([{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 500, delay: 300 + k * 240, fill: "forwards", easing: "ease-out" }); });
      baby("leyendo_aire", 36, 33);
      say("", "Propone otra cosa: imaginar que, cuando alguien nace, cada astro aporta una nota, y que esa melodía la va a ir componiendo el bebé con quienes le acompañan.");
    } },
    { t: 6000, run() {
      baby("gateocool_fuego", 50, 20);
      for (let i = 0; i < 12; i++) { const s = img("img/vin_estrella.png", "st", stage); const w = rnd(18, 36); s.style.width = w + "px"; s.style.left = rnd(4, 92) + "%"; s.style.top = "-6%";
        if (reduce) { s.style.top = rnd(4, 40) + "%"; continue; }
        s.animate([{ transform: "translateY(0) rotate(0)", opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: `translateY(${H * rnd(0.3, 0.5)}px) rotate(${rnd(-160, 160)}deg)`, opacity: 1 }], { duration: rnd(2600, 4200), delay: rnd(0, 1800), fill: "forwards", easing: "ease-in" }); }
      say("", "No es más que una manera poética de jugar con los planetas y las estrellas.");
    } },
    { t: 0, run() {
      const b = baby("salu_agua", 42, 12); stars(6, [6, 4, 90, 46]);
      card.classList.add("fin");
      say(`<span class="logo">${(() => { let k = 0; return [..."Tu bebé y las estrellas"].map((c) => c === " " ? " " : `<span style="color:${COL[k++ % 4]}">${c}</span>`).join(""); })()}</span>`, "El cielo del día en que llegaste.");
      const go = mk("button", "entrar", card); go.type = "button"; go.textContent = "Entrar";
      go.addEventListener("click", (ev) => { ev.stopPropagation(); end(); });
      el.querySelector(".skip").textContent = ""; saltar.hidden = true;
    } },
  ];

  let i = -1, timer = null;
  const next = () => {
    if (done) return; clearTimeout(timer);
    if (i >= scenes.length - 1) return;
    if (i >= 0) { clear(); card.animate([{ opacity: getComputedStyle(card).opacity }, { opacity: 0 }], { duration: 300, fill: "forwards" }); }
    i++;
    setTimeout(() => { if (done) return; card.classList.remove("fin"); scenes[i].run(); if (scenes[i].t) timer = setTimeout(next, scenes[i].t); }, i === 0 ? 0 : 380);
  };
  el.addEventListener("click", () => { if (i >= 0) next(); });
  timer = setTimeout(next, reduce ? 1200 : 6200);
})();
