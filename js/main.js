/* =========================================================
   Taneem Ahmed — Portfolio interactions (vanilla JS, no deps)
   ========================================================= */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- Hero name: cursive lines are "written in" one after the other (CSS wipe) ---------- */
  $$(".hero__title .split").forEach((el, li) => { el.style.transitionDelay = `${li * 0.6}s`; });

  /* ---------- CV dropdown (hover on desktop, tap on touch) ---------- */
  // Used by both the navbar CV button and the one in the contact section.
  const cvs = $$(".cv");
  const setCv = (cv, open) => { cv.classList.toggle("open", open); $(".cv__btn", cv).setAttribute("aria-expanded", open); };
  cvs.forEach((cv) => $(".cv__btn", cv).addEventListener("click", (e) => {
    e.stopPropagation();
    const open = !cv.classList.contains("open");
    cvs.forEach((o) => setCv(o, false));
    setCv(cv, open);
  }));
  document.addEventListener("click", (e) => cvs.forEach((cv) => { if (!cv.contains(e.target)) setCv(cv, false); }));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") cvs.forEach((cv) => setCv(cv, false)); });

  /* ---------- Preloader ---------- */
  document.body.classList.add("loading");
  const loader = $("#loader");
  const count = $("#loaderCount");
  const bar = $("#loaderBar");
  let p = 0, finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    loader.classList.add("done");
    document.body.classList.remove("loading");
    setTimeout(() => $(".hero__title").classList.add("in"), 350);
    setTimeout(() => loader.remove(), 1600);
  };
  if (reduceMotion) {
    finish();
  } else {
    const tick = () => {
      p += Math.max(1, (100 - p) * 0.08);
      if (p >= 100) p = 100;
      count.textContent = Math.floor(p);
      bar.style.width = p + "%";
      if (p < 100) requestAnimationFrame(tick);
      else setTimeout(finish, 200);
    };
    requestAnimationFrame(tick);
    setTimeout(finish, 3500); // safety net if rAF is throttled
  }

  /* ---------- Live Dortmund clock ---------- */
  const clock = $("#clock");
  const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
  const updateClock = () => (clock.textContent = fmt.format(new Date()));
  updateClock();
  setInterval(updateClock, 15000);
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Custom cursor ---------- */
  const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
  if (finePointer) {
    const dot = $("#cursor"), ring = $("#cursorRing"), label = $("#cursorLabel");
    const r = { x: mouse.x, y: mouse.y };
    addEventListener("mousemove", (e) => {
      mouse.x = e.clientX; mouse.y = e.clientY;
      dot.style.transform = `translate(${mouse.x}px, ${mouse.y}px)`;
    });
    const loop = () => {
      r.x = lerp(r.x, mouse.x, 0.18); r.y = lerp(r.y, mouse.y, 0.18);
      ring.style.transform = `translate(${r.x}px, ${r.y}px)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener("mouseover", (e) => {
      const t = e.target.closest("[data-cursor]");
      const l = e.target.closest("a, button");
      ring.classList.toggle("hover", !!t);
      dot.classList.toggle("link", !!(t || l));
      label.textContent = t ? t.dataset.cursor : "";
    });
    addEventListener("mousedown", () => dot.classList.add("down"));
    addEventListener("mouseup", () => dot.classList.remove("down"));
    // Only the arrow is shown/hidden here; the label tag is visible solely while hovering a [data-cursor] element.
    document.addEventListener("mouseleave", () => { dot.style.opacity = 0; ring.classList.remove("hover"); });
    document.addEventListener("mouseenter", () => { dot.style.opacity = 1; });
  }

  /* ---------- Magnetic elements ---------- */
  if (finePointer && !reduceMotion) {
    $$("[data-magnetic]").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const b = el.getBoundingClientRect();
        const x = e.clientX - b.left - b.width / 2;
        const y = e.clientY - b.top - b.height / 2;
        el.style.transform = `translate(${x * 0.3}px, ${y * 0.4}px)`;
      });
      el.addEventListener("mouseleave", () => (el.style.transform = ""));
    });
  }

  /* ---------- Nav: hide on scroll down, highlight section ---------- */
  const nav = $("#nav");
  const progress = $("#scrollProgress");
  let lastY = 0;
  const onScrollNav = () => {
    const y = scrollY;
    nav.classList.toggle("hide", y > lastY && y > 300 && !$("#mobileMenu").classList.contains("open"));
    lastY = y;
    const h = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
  };
  const navLinks = $$(".nav__links a");
  const sectionObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["about", "experience", "work", "lab", "journey", "contact"].forEach((id) => sectionObs.observe(document.getElementById(id)));

  /* ---------- Mobile menu ---------- */
  const burger = $("#burger"), menu = $("#mobileMenu");
  burger.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  $$("a", menu).forEach((a) => a.addEventListener("click", () => { menu.classList.remove("open"); burger.classList.remove("open"); }));

  /* ---------- Reveal on scroll (with stagger) ---------- */
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      revealObs.unobserve(en.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach((el) => {
    const sibs = $$(":scope > .reveal", el.parentElement);
    const i = sibs.indexOf(el);
    if (i > 0) el.style.setProperty("--d", `${Math.min(i, 6) * 0.08}s`);
    revealObs.observe(el);
  });

  /* ---------- Counters ---------- */
  const animateCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.decimals || "0", 10);
    const suf = el.dataset.suffix || "";
    const start = performance.now(), dur = 1800;
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const e = 1 - Math.pow(1 - t, 4);
      el.textContent = (target * e).toFixed(dec) + suf;
      if (t < 1) requestAnimationFrame(step);
    };
    reduceMotion ? (el.textContent = target.toFixed(dec) + suf) : requestAnimationFrame(step);
  };
  const countObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { animateCount(en.target); countObs.unobserve(en.target); }
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach((el) => countObs.observe(el));


  /* ---------- Text scramble for roles ---------- */
  class Scramble {
    constructor(el) { this.el = el; this.chars = "!<>-_\\/[]{}—=+*^?#01"; this.update = this.update.bind(this); }
    set(text) {
      const old = this.el.textContent;
      const len = Math.max(old.length, text.length);
      this.queue = [];
      for (let i = 0; i < len; i++) {
        const start = Math.floor(Math.random() * 20);
        this.queue.push({ from: old[i] || "", to: text[i] || "", start, end: start + Math.floor(Math.random() * 20) });
      }
      cancelAnimationFrame(this.raf);
      this.frame = 0;
      return new Promise((res) => { this.resolve = res; this.update(); });
    }
    update() {
      let out = "", done = 0;
      for (const q of this.queue) {
        if (this.frame >= q.end) { done++; out += q.to; }
        else if (this.frame >= q.start) {
          if (!q.c || Math.random() < 0.28) q.c = this.chars[Math.floor(Math.random() * this.chars.length)];
          out += q.c;
        } else out += q.from;
      }
      this.el.textContent = out;
      if (done === this.queue.length) this.resolve();
      else { this.frame++; this.raf = requestAnimationFrame(this.update); }
    }
  }
  const roles = ["iOS Developer", "Data Science Student", "ARKit Tinkerer", "Competitive Programmer", "Deep Learning Researcher"];
  if (!reduceMotion) {
    const fx = new Scramble($("#scramble"));
    let ri = 0;
    const next = () => {
      ri = (ri + 1) % roles.length;
      fx.set(roles[ri]).then(() => setTimeout(next, 2200));
    };
    setTimeout(next, 2400);
  }

  /* ---------- Portrait 3D tilt ---------- */
  const portrait = $("#portrait");
  if (finePointer && !reduceMotion) {
    portrait.addEventListener("mousemove", (e) => {
      const b = portrait.getBoundingClientRect();
      const px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
      portrait.style.transform = `rotateY(${(px - 0.5) * 16}deg) rotateX(${(0.5 - py) * 16}deg)`;
      portrait.style.setProperty("--sx", px * 100 + "%");
      portrait.style.setProperty("--sy", py * 100 + "%");
    });
    portrait.addEventListener("mouseleave", () => (portrait.style.transform = ""));
  }

  /* ---------- Spotlight + tilt cards ---------- */
  $$(".spot").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const b = el.getBoundingClientRect();
      el.style.setProperty("--mx", e.clientX - b.left + "px");
      el.style.setProperty("--my", e.clientY - b.top + "px");
      if (el.classList.contains("tilt") && finePointer && !reduceMotion) {
        const px = (e.clientX - b.left) / b.width - 0.5, py = (e.clientY - b.top) / b.height - 0.5;
        el.style.transform = `perspective(900px) rotateY(${px * 6}deg) rotateX(${-py * 6}deg) translateY(-4px)`;
      }
    });
    el.addEventListener("mouseleave", () => { if (el.classList.contains("tilt")) el.style.transform = ""; });
  });

  /* ---------- Project filters ---------- */
  const filters = $$(".filter"), projects = $$(".project");
  filters.forEach((btn) => btn.addEventListener("click", () => {
    filters.forEach((f) => f.classList.toggle("active", f === btn));
    const cat = btn.dataset.filter;
    projects.forEach((p) => p.classList.add("fade"));
    setTimeout(() => {
      projects.forEach((p) => {
        const show = cat === "all" || p.dataset.cat === cat;
        p.classList.toggle("hidden", !show);
        p.classList.add("in");
      });
      requestAnimationFrame(() => requestAnimationFrame(() => projects.forEach((p) => p.classList.remove("fade"))));
    }, 280);
  }));

  /* ---------- Colour-vision lab ---------- */
  const compare = $("#compare"), range = $("#compareRange"), cvdImg = $("#cvdImg"), cvdTag = $("#cvdTag");
  const setPos = (v) => compare.style.setProperty("--pos", v + "%");
  range.addEventListener("input", () => setPos(range.value));
  setPos(50);
  $$(".cvd").forEach((btn) => btn.addEventListener("click", () => {
    $$(".cvd").forEach((b) => b.classList.toggle("active", b === btn));
    cvdImg.style.filter = `url(#${btn.dataset.cvd})`;
    cvdTag.textContent = btn.firstChild.textContent.trim();
  }));
  // gentle intro sweep when the lab first comes into view
  if (!reduceMotion) {
    new IntersectionObserver(([en], obs) => {
      if (!en.isIntersecting) return;
      obs.disconnect();
      const start = performance.now();
      const sweep = (now) => {
        const t = Math.min(1, (now - start) / 2200);
        const v = 50 + Math.sin(t * Math.PI * 2) * 30 * (1 - t);
        setPos(v); range.value = v;
        if (t < 1) requestAnimationFrame(sweep);
      };
      requestAnimationFrame(sweep);
    }, { threshold: 0.5 }).observe(compare);
  }

  /* ---------- Timeline fill ---------- */
  const timeline = $("#timeline"), fill = $("#timelineFill");
  const onScrollTimeline = () => {
    const b = timeline.getBoundingClientRect();
    const pct = Math.min(1, Math.max(0, (innerHeight * 0.6 - b.top) / b.height));
    fill.style.height = pct * 100 + "%";
  };

  /* ---------- Horizontal scroll gallery ---------- */
  const hSection = $("#gallery"), hTrack = $("#hTrack");
  const sizeH = () => {
    const extra = hTrack.scrollWidth - innerWidth;
    hSection.style.height = innerHeight + Math.max(0, extra) + "px";
  };
  const onScrollH = () => {
    const b = hSection.getBoundingClientRect();
    const max = hSection.offsetHeight - innerHeight;
    const prog = Math.min(1, Math.max(0, -b.top / (max || 1)));
    hTrack.style.transform = `translate3d(${-prog * Math.max(0, hTrack.scrollWidth - innerWidth)}px,0,0)`;
  };
  sizeH();
  addEventListener("resize", sizeH);
  addEventListener("load", sizeH);

  /* ---------- About image parallax ---------- */
  const aboutImg = $(".about__img img");
  const onScrollParallax = () => {
    const b = aboutImg.parentElement.getBoundingClientRect();
    if (b.bottom < 0 || b.top > innerHeight) return;
    const p = (b.top + b.height / 2 - innerHeight / 2) / innerHeight;
    aboutImg.style.transform = `translateY(${-7 + p * 10}%)`;
  };

  /* ---------- Single rAF-throttled scroll handler ---------- */
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      onScrollNav(); onScrollTimeline(); onScrollH();
      if (!reduceMotion) onScrollParallax();
      ticking = false;
    });
  };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();
})();
