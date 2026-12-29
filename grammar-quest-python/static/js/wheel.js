window.initGrammarWheel = function ({ topics, completedIds, onSelect }) {
  const svg = document.getElementById('gq-wheel-svg');
  const spinBtn = document.getElementById('gq-spin-btn');
  const spinBtn2 = document.getElementById('gq-spin-btn-2');
  const pointer = document.getElementById('gq-pointer');
  const resultBox = document.getElementById('gq-wheel-result');
  const stageEl = document.querySelector('.wheel-stage');
  const completeBanner = document.getElementById('gq-all-complete');
  if (!svg || !topics?.length) return;

  const doneSet = new Set((completedIds || []).map(Number));
  // Strictly EXCLUDE completed topics so they never repeat on this user's wheel
  const activeTopics = topics.filter((t) => !doneSet.has(Number(t.id)));

  if (activeTopics.length === 0) {
    if (stageEl) stageEl.style.display = 'none';
    if (spinBtn2) spinBtn2.style.display = 'none';
    if (completeBanner) completeBanner.style.display = 'block';
    return;
  }

  const C = 250, R = 224, LR = 148;
  const SEG = 360 / activeTopics.length;

  function pt(r, deg) {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x: C + r * Math.cos(rad), y: C + r * Math.sin(rad) };
  }

  function slice(a0, a1) {
    const s = pt(R, a0), e = pt(R, a1);
    const largeArc = a1 - a0 > 180 ? 1 : 0;
    return `M ${C} ${C} L ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${R} ${R} 0 ${largeArc} 1 ${e.x.toFixed(2)} ${e.y.toFixed(2)} Z`;
  }

  if (activeTopics.length === 1) {
    const t = activeTopics[0];
    svg.innerHTML = `
      <g>
        <circle cx="${C}" cy="${C}" r="${R}" fill="${t.color}" stroke="#ffffff" stroke-width="3" />
        <text x="${C}" y="${C - 110}" text-anchor="middle" fill="#fff" font-size="18" font-weight="800" font-family="Fredoka, Nunito, sans-serif" style="paint-order:stroke;stroke:rgba(15,23,42,0.55);stroke-width:3px">${t.shortName}</text>
        <text x="${C}" y="${C - 86}" text-anchor="middle" fill="#fef08a" font-size="12" font-weight="800">Final Remaining Topic!</text>
      </g>
    `;
  } else {
    svg.innerHTML = activeTopics.map((t, i) => {
      const a0 = i * SEG, a1 = (i + 1) * SEG, mid = a0 + SEG / 2;
      const tp = pt(LR, mid);
      const bp = pt(R - 17, mid);
      const fontSize = activeTopics.length <= 4 ? 16 : activeTopics.length <= 7 ? 14 : 13;
      return `
        <g>
          <path d="${slice(a0, a1)}" fill="${t.color}" stroke="#ffffff" stroke-width="2" />
          <circle cx="${bp.x}" cy="${bp.y}" r="9" fill="#ffffff" />
          <text x="${bp.x}" y="${bp.y + 3.4}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1e1b4b">${t.wheelOrder}</text>
          <g transform="translate(${tp.x}, ${tp.y}) rotate(${mid - 90})">
            <text x="0" y="4" text-anchor="middle" fill="#fff" font-size="${fontSize}" font-weight="800" font-family="Fredoka, Nunito, sans-serif" style="paint-order:stroke;stroke:rgba(15,23,42,0.55);stroke-width:3px">${t.shortName}</text>
          </g>
        </g>
      `;
    }).join('');
  }

  let rotation = 0;
  let spinning = false;
  let lastIdx = 0;

  function idxFromRot(deg) {
    if (activeTopics.length === 1) return 0;
    const norm = ((deg % 360) + 360) % 360;
    const local = (360 - norm) % 360;
    return Math.floor(local / SEG) % activeTopics.length;
  }

  function spin() {
    if (spinning) return;
    spinning = true;
    spinBtn.disabled = true;
    if (spinBtn2) spinBtn2.disabled = true;
    resultBox.style.display = 'none';
    window.GQSound?.spinStart();
    window.EmojiGuide?.say('🎡', 'Spinning the wheel for your next uncompleted grammar topic!');

    const targetIdx = Math.floor(Math.random() * activeTopics.length);
    const fullTurns = 5 + Math.floor(Math.random() * 3);
    const offset = (0.2 + Math.random() * 0.6) * SEG;
    const desiredLocal = targetIdx * SEG + offset;
    const desiredMod = (360 - desiredLocal + 360) % 360;
    const curMod = ((rotation % 360) + 360) % 360;
    const targetRot = rotation + fullTurns * 360 + ((desiredMod - curMod + 360) % 360);

    const startRot = rotation;
    const t0 = performance.now();
    const dur = 4200;

    function frame(now) {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 4.2);
      const cur = startRot + (targetRot - startRot) * eased;
      svg.style.transform = `rotate(${cur}deg)`;

      const curIdx = idxFromRot(cur);
      if (curIdx !== lastIdx) {
        lastIdx = curIdx;
        window.GQSound?.tick();
        if (pointer) {
          pointer.classList.add('bounce');
          setTimeout(() => pointer.classList.remove('bounce'), 70);
        }
      }

      if (p < 1) {
        requestAnimationFrame(frame);
      } else {
        rotation = targetRot;
        spinning = false;
        spinBtn.disabled = false;
        if (spinBtn2) spinBtn2.disabled = false;
        const winner = activeTopics[idxFromRot(targetRot)];
        window.GQSound?.win();

        resultBox.style.display = 'block';
        resultBox.style.borderColor = winner.color;
        resultBox.innerHTML = `
          <div class="pill mb-1">🎉 Topic #${winner.wheelOrder} Selected!</div>
          <h3 style="margin:6px 0;font-size:1.5rem">${winner.name}</h3>
          <p class="text-muted" style="font-size:0.9rem;margin:0 0 14px">${winner.description}</p>
          <a href="/topic/${winner.slug}/learn" class="btn btn-gold">📖 Start Learning Dashboard →</a>
        `;
        window.EmojiGuide?.say('🎉', `Awesome! You landed on ${winner.name}! Click "Start Learning Dashboard" to begin Step 1!`, `/topic/${winner.slug}/learn`);
        if (onSelect) onSelect(winner, Number((targetRot % 360).toFixed(2)));
      }
    }
    requestAnimationFrame(frame);
  }

  spinBtn.addEventListener('click', spin);
  if (spinBtn2) spinBtn2.addEventListener('click', spin);
};
