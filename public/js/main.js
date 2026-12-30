(function () {
  const C = SITE_CONFIG;
  const $ = (id) => document.getElementById(id);

  $("year").textContent = new Date().getFullYear();

  const welcome = $("welcome");
  function closeWelcome() { welcome.classList.remove("show"); }
  $("closeWelcome").addEventListener("click", closeWelcome);
  welcome.addEventListener("click", (e) => { if (e.target === welcome) closeWelcome(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeWelcome(); closeLightbox(); } });
  window.addEventListener("load", () => {
    setTimeout(() => { welcome.classList.add("show"); launchConfetti(); }, 400);
  });

  function launchConfetti() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = $("confetti");
    const ctx = canvas.getContext("2d");
    const colors = ["#ff5e3a", "#ffd23f", "#3bceac", "#0ead69", "#ee4266", "#4d9de0", "#ffffff"];
    let W, H;
    function resize() { W = canvas.width = innerWidth; H = canvas.height = innerHeight; }
    resize();
    addEventListener("resize", resize);
    const pieces = [];
    function burst(x, dir) {
      for (let i = 0; i < 110; i++) {
        const angle = (dir > 0 ? -Math.PI / 3 : -2 * Math.PI / 3) + (Math.random() - 0.5) * 0.9;
        const speed = 9 + Math.random() * 11;
        pieces.push({
          x, y: H, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          w: 6 + Math.random() * 6, h: 8 + Math.random() * 8,
          r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
          c: colors[(Math.random() * colors.length) | 0], life: 0
        });
      }
    }
    burst(0, 1); burst(W, -1);
    setTimeout(() => { burst(0, 1); burst(W, -1); }, 450);
    const start = performance.now();
    (function frame(t) {
      ctx.clearRect(0, 0, W, H);
      for (const p of pieces) {
        p.vy += 0.22; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life++;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.life * 0.1)));
        ctx.restore();
      }
      if (t - start < 5000) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, W, H);
    })(start);
  }

  $("menuBtn").addEventListener("click", () => $("navLinks").classList.toggle("open"));
  document.querySelectorAll("#navLinks a").forEach((a) => a.addEventListener("click", () => $("navLinks").classList.remove("open")));

  const startTs = new Date(C.startDate).getTime();
  let timer = null;
  function tick() {
    const now = Date.now();
    if (now < startTs) {
      let diff = Math.floor((startTs - now) / 1000);
      $("cdD").textContent = Math.floor(diff / 86400); diff %= 86400;
      $("cdH").textContent = Math.floor(diff / 3600); diff %= 3600;
      $("cdM").textContent = Math.floor(diff / 60);
      $("cdS").textContent = diff % 60;
    } else {
      const day = Math.floor((now - startTs) / 86400000) + 1;
      $("dayBadge").textContent = "🔥 Day " + day + " of the journey";
      $("countdown").style.display = "none";
      $("countdownLabel").textContent = "The journey is live. New video every day!";
      if (timer) clearInterval(timer);
    }
  }
  tick();
  timer = setInterval(tick, 1000);

  const total = C.startWeight - C.goalWeight;
  const cur = Math.min(Math.max(Number(C.currentWeight) || C.startWeight, C.goalWeight), C.startWeight);
  const lost = +(C.startWeight - cur).toFixed(1);
  const left = +(cur - C.goalWeight).toFixed(1);
  const pct = Math.round((lost / total) * 100);
  const bmi = (cur / Math.pow(C.heightCm / 100, 2)).toFixed(1);
  const b = parseFloat(bmi);
  $("curWeight").textContent = cur + " kg";
  $("lostKg").textContent = lost + " kg";
  $("leftKg").textContent = left + " kg";
  $("pctText").textContent = pct + "%";
  $("bmiNow").textContent = bmi;
  $("bmiCard").textContent = bmi;
  $("bmiCat").textContent = b < 18.5 ? "Underweight" : b < 25 ? "Healthy" : b < 30 ? "Overweight" : b < 35 ? "Obese (Class I)" : b < 40 ? "Obese (Class II)" : "Obese (Class III)";
  setTimeout(() => { $("progressFill").style.width = Math.max(pct, 2) + "%"; }, 600);

  const day0 = $("day0Video");
  day0.querySelector("source").addEventListener("error", () => day0.parentElement.classList.add("missing"));

  function renderGallery(target, list) {
    list.forEach((p) => {
      const fig = document.createElement("figure");
      fig.className = "snap";
      const img = document.createElement("img");
      img.src = p.src; img.alt = p.caption; img.loading = "lazy";
      img.onerror = () => { fig.classList.add("missing"); img.remove(); };
      const cap = document.createElement("figcaption");
      cap.textContent = p.caption;
      fig.append(img, cap);
      fig.addEventListener("click", () => { if (!fig.classList.contains("missing")) openLightbox(p.src, p.caption); });
      target.appendChild(fig);
    });
  }
  renderGallery($("gallery"), C.photos || []);
  renderGallery($("lifeGallery"), C.lifePhotos || []);

  function openLightbox(src, alt) { $("lbImg").src = src; $("lbImg").alt = alt; $("lightbox").classList.add("show"); }
  function closeLightbox() { $("lightbox").classList.remove("show"); }
  $("lbClose").addEventListener("click", closeLightbox);
  $("lightbox").addEventListener("click", (e) => { if (e.target.id === "lightbox") closeLightbox(); });

  $("linkYoutube").href = C.links.youtube;
  $("linkInstagram").href = C.links.instagram;
  $("linkFacebook").href = C.links.facebook;

  function emptyState(panel, name, link) {
    panel.innerHTML = '<div class="empty">🎬 Videos start on 31 December 2026.<br><a target="_blank" rel="noopener" href="' + link + '">Follow on ' + name + "</a> so you don't miss the launch.</div>";
  }

  const yt = $("panel-youtube");
  if (C.youtubeVideoIds.length) {
    yt.innerHTML = C.youtubeVideoIds.map((id) =>
      '<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) +
      '" title="YouTube video" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>').join("");
  } else emptyState(yt, "YouTube", C.links.youtube);

  const ig = $("panel-instagram");
  if (C.instagramPostUrls.length) {
    ig.innerHTML = C.instagramPostUrls.map((u) => {
      const clean = u.split("?")[0].replace(/\/$/, "");
      return '<div class="vid vid-tall"><iframe src="' + clean + '/embed" title="Instagram post" loading="lazy" allowfullscreen></iframe></div>';
    }).join("");
  } else emptyState(ig, "Instagram", C.links.instagram);

  const fb = $("panel-facebook");
  if (C.facebookVideoUrls.length) {
    fb.innerHTML = C.facebookVideoUrls.map((u) =>
      '<div class="vid"><iframe src="https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(u) +
      '&show_text=false" title="Facebook video" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>').join("");
  } else emptyState(fb, "Facebook", C.links.facebook);

  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
      document.querySelectorAll(".video-panel").forEach((p) => p.classList.add("hidden"));
      tab.classList.add("active");
      $("panel-" + tab.dataset.tab).classList.remove("hidden");
    });
  });

  const form = $("collabForm");
  const msg = $("formMsg");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    Object.keys(data).forEach((k) => (data[k] = String(data[k]).trim()));
    msg.className = "form-msg";
    if (!data.name || !data.email || !data.collabType || !data.message) {
      msg.textContent = "Please fill all required fields (*).";
      msg.classList.add("err"); return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      msg.textContent = "Please enter a valid email address.";
      msg.classList.add("err"); return;
    }
    const btn = $("collabBtn");
    btn.disabled = true; btn.textContent = "Sending...";
    try {
      const res = await fetch("/api/collab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error();
      form.reset();
      msg.textContent = "Thanks! Your request has been received. I'll get back to you soon 🙌";
      msg.classList.add("ok");
      launchConfetti();
    } catch {
      msg.textContent = "Something went wrong. Please try again in a bit.";
      msg.classList.add("err");
    } finally {
      btn.disabled = false; btn.textContent = "Send collab request";
    }
  });
})();
