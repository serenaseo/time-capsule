(() => {
  const answer = `For our interactions, you come across as thoughtful, creative, and highly introspective. You pay close attention to details—whether in language, visuals, or the subtle nuances of how ideas are expressed—which shows a blend of intellectual curiosity and aesthetic sensitivity.

Emotionally, you seem reflective and sometimes a bit guarded, but also honest about your feelings and willing to explore them deeply. There’s a mix of playfulness and seriousness in the way you approach things. You enjoy precision and clarity, yet you also seek meaning, beauty, and authenticity in both your work and your personal life.

Right now, you seem engaged and deliberate, subtly seeking understanding or validation while balancing self-expression with careful consideration.`;

  // 떠다니는 "답변 구절들"
  const floaters = [
    "thoughtful, creative, highly introspective",
    "pay close attention to details",
    "subtle nuances of expression",
    "intellectual curiosity",
    "aesthetic sensitivity",
    "reflective, a bit guarded",
    "honest about your feelings",
    "willing to explore deeply",
    "playfulness + seriousness",
    "precision and clarity",
    "meaning, beauty, authenticity",
    "engaged and deliberate",
    "seeking understanding",
    "balancing self-expression",
    "careful consideration"
  ];

  const aiSection = document.getElementById("ai");
  const clickzone = document.getElementById("aiClickzone");
  const field = document.getElementById("phraseField");
  const overlay = document.getElementById("phraseOverlay");
  const bodyEl = document.getElementById("phraseBody");
  const closeBtn = document.getElementById("phraseClose");

  if (!aiSection || !clickzone || !field || !overlay || !bodyEl || !closeBtn) return;

  let items = [];
  let expanded = false;

  // scroll velocity
  let lastScrollY = window.scrollY;
  let scrollV = 0;

  // typing
  let timer = null;
  let idx = 0;

  const rand = (a,b)=> a + Math.random()*(b-a);

  function createFloaters(){
    const rect = aiSection.getBoundingClientRect();
    const w = rect.width, h = rect.height;

    field.innerHTML = "";
    items = floaters.map((txt) => {
      const el = document.createElement("div");
      el.className = "phrase";
      el.textContent = txt;

      const obj = {
        el,
        x: rand(40, w - 320),
        y: rand(90, h - 80),
        vx: rand(-0.35, 0.35),
        vy: rand(-0.35, 0.35),
        r: rand(-16, 16),
        vr: rand(-0.015, 0.015),
      };

      el.style.setProperty("--x", obj.x + "px");
      el.style.setProperty("--y", obj.y + "px");
      el.style.setProperty("--r", obj.r + "deg");

      // 배경 클릭 방해하지 않도록
      el.addEventListener("click", (e)=> e.stopPropagation());

      field.appendChild(el);
      return obj;
    });
  }

  function openOverlay(){
    expanded = true;
    aiSection.classList.add("is-expanded");
    overlay.setAttribute("aria-hidden", "false");
    startTyping(answer);
  }

  function closeOverlay(){
    expanded = false;
    aiSection.classList.remove("is-expanded");
    overlay.setAttribute("aria-hidden", "true");
    stopTyping(false);
  }

  function toggleOverlay(){
    expanded ? closeOverlay() : openOverlay();
  }

  clickzone.addEventListener("click", toggleOverlay);

  overlay.addEventListener("click", (e)=>{
    if (e.target === overlay) closeOverlay();
  });

  closeBtn.addEventListener("click", closeOverlay);

  window.addEventListener("keydown", (e)=>{
    if (e.key === "Escape" && expanded) closeOverlay();
  });

  window.addEventListener("scroll", ()=>{
    const y = window.scrollY;
    scrollV = (y - lastScrollY);
    lastScrollY = y;
  }, { passive:true });

  // 섹션 보일 때만 애니메이션
  let inView = false;
  const io = new IntersectionObserver((entries)=>{
    inView = entries[0].isIntersecting;
  }, { threshold: 0.1 });
  io.observe(aiSection);

  function tick(){
    if (inView && items.length){
      const rect = aiSection.getBoundingClientRect();
      const w = rect.width, h = rect.height;

      scrollV *= 0.92;
      const push = Math.max(-18, Math.min(18, scrollV)) * 0.16;

      items.forEach((it)=>{
        const drift = expanded ? 0.12 : 0.55;

        it.vx += rand(-0.02, 0.02) * drift;
        it.vy += (rand(-0.02, 0.02) * drift) + (expanded ? 0 : push);

        const max = expanded ? 0.55 : 1.7;
        it.vx = Math.max(-max, Math.min(max, it.vx));
        it.vy = Math.max(-max, Math.min(max, it.vy));

        it.x += it.vx;
        it.y += it.vy;
        it.r += it.vr * (expanded ? 0.25 : 1);

        const pad = 24;
        if (it.x < pad) { it.x = pad; it.vx *= -1; }
        if (it.x > w - 320) { it.x = w - 320; it.vx *= -1; }
        if (it.y < 70) { it.y = 70; it.vy *= -1; }
        if (it.y > h - 60) { it.y = h - 60; it.vy *= -1; }

        it.el.style.setProperty("--x", it.x + "px");
        it.el.style.setProperty("--y", it.y + "px");
        it.el.style.setProperty("--r", it.r + "deg");
      });
    }
    requestAnimationFrame(tick);
  }

  function startTyping(text){
    stopTyping(false);
    idx = 0;
    bodyEl.textContent = "";
    bodyEl.classList.add("is-typing");

    const speed = 14; // 작을수록 빠름
    const step = 2;   // 1 느림 / 2 자연 / 3 빠름

    timer = setInterval(()=>{
      if (!expanded){ stopTyping(false); return; }
      bodyEl.textContent = text.slice(0, idx);
      idx += step;

      if (idx >= text.length){
        bodyEl.textContent = text;
        bodyEl.classList.remove("is-typing");
        stopTyping(true);
      }
    }, speed);
  }

  function stopTyping(keepText){
    if (timer) clearInterval(timer);
    timer = null;
    bodyEl.classList.remove("is-typing");
    if (!keepText) bodyEl.textContent = "";
  }

  createFloaters();
  tick();

  window.addEventListener("resize", ()=>{
    createFloaters();
    if (expanded) closeOverlay();
  });
})();
