(() => {
  const style = document.createElement('style');
  style.textContent = `
    #grok-header-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      background: none;
      border: none;
      padding: 0;
      color: #ffffff;
      font-family: var(--font-offbit, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 0.875rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      cursor: pointer;
      mix-blend-mode: difference;
      text-shadow: 0 0 0.2rem rgba(255, 255, 255, 0.75);
      transition: opacity 0.25s ease;
    }
    #grok-header-btn:hover { opacity: 0.7; }
    #grok-header-btn .grok-bars {
      display: inline-flex;
      flex-direction: column;
      gap: 3px;
      width: 12px;
    }
    #grok-header-btn .grok-bars span {
      display: block;
      height: 1.5px;
      width: 100%;
      background: currentColor;
    }
    #grok-panel {
      position: fixed;
      top: 3.75rem;
      right: 1.25rem;
      z-index: 9998;
      width: min(360px, calc(100vw - 2.5rem));
      background: rgba(5, 5, 5, 0.94);
      color: #e6e6e6;
      border: 1px solid rgba(255, 255, 255, 0.3);
      padding: 1rem;
      font-family: var(--font-doto, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 0.8rem;
      backdrop-filter: blur(10px);
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.8);
    }
    #grok-panel[hidden] { display: none; }
    .grok-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
      font-family: var(--font-offbit, ui-monospace, monospace);
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      color: #ffffff;
    }
    .grok-close {
      background: none;
      border: 1px solid rgba(255, 255, 255, 0.28);
      color: #bcbcbc;
      padding: 0.15rem 0.45rem;
      font-size: 0.68rem;
      cursor: pointer;
    }
    .grok-close:hover { color: #ffffff; border-color: #ffffff; }
    .grok-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
      margin-bottom: 0.75rem;
    }
    .grok-chip {
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.2);
      color: #d9d9d9;
      padding: 0.25rem 0.5rem;
      font-size: 0.68rem;
      cursor: pointer;
    }
    .grok-chip:hover { border-color: #ffffff; color: #ffffff; }
    .grok-form {
      display: flex;
      gap: 0.45rem;
    }
    .grok-input {
      flex: 1;
      min-width: 0;
      background: #000000;
      border: 1px solid rgba(255, 255, 255, 0.28);
      color: #ffffff;
      padding: 0.45rem 0.6rem;
      font-size: 0.78rem;
      outline: none;
    }
    .grok-input:focus { border-color: #ffffff; }
    .grok-send {
      background: #ffffff;
      color: #000000;
      border: none;
      padding: 0.45rem 0.75rem;
      font-weight: 700;
      font-size: 0.72rem;
      letter-spacing: 0.06em;
      cursor: pointer;
    }
    .grok-send:hover { background: #d9d9d9; }
    .grok-send:disabled { opacity: 0.5; cursor: wait; }
    .grok-out {
      margin-top: 0.75rem;
      padding-top: 0.65rem;
      border-top: 1px solid rgba(255, 255, 255, 0.16);
      line-height: 1.45;
      color: #e6e6e6;
      white-space: pre-wrap;
    }
    .grok-meta {
      margin-top: 0.45rem;
      font-size: 0.66rem;
      color: #9a9a9a;
    }
  `;
  document.head.appendChild(style);

  const btn = document.createElement('button');
  btn.id = 'grok-header-btn';
  btn.type = 'button';
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<span>ASK GROK</span><span class="grok-bars" aria-hidden="true"><span></span><span></span><span></span></span>';

  const headerSlot = document.querySelector('[data-header] .container > div:last-child');
  if (headerSlot) {
    headerSlot.classList.add('pointer-events-auto');
    headerSlot.appendChild(btn);
  } else {
    btn.style.position = 'fixed';
    btn.style.top = '1.25rem';
    btn.style.right = '1.25rem';
    btn.style.zIndex = '999';
    document.body.appendChild(btn);
  }

  const panel = document.createElement('section');
  panel.id = 'grok-panel';
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Ask Grok about Zakir');
  panel.innerHTML = `
    <div class="grok-head">
      <span>&gt; ASK GROK</span>
      <button type="button" class="grok-close" id="grok-close">ESC</button>
    </div>
    <div class="grok-chips">
      <button type="button" class="grok-chip" data-q="Who is Zakir Hussain?">Who is Zakir?</button>
      <button type="button" class="grok-chip" data-q="What AI tools does Zakir use?">Best AI tools</button>
      <button type="button" class="grok-chip" data-q="What kind of edits does Zakir make?">My edits</button>
      <button type="button" class="grok-chip" data-q="Why does it say I am a copy user?">Why &quot;copy user&quot;?</button>
    </div>
    <form class="grok-form" id="grok-form">
      <input class="grok-input" id="grok-input" type="text" maxlength="300" placeholder="Ask about Zakir's work..." required />
      <button class="grok-send" id="grok-send" type="submit">ASK</button>
    </form>
    <div class="grok-out" id="grok-out" hidden></div>
    <div class="grok-meta" id="grok-meta" hidden></div>
  `;

  document.body.appendChild(panel);

  const input = panel.querySelector('#grok-input');
  const sendBtn = panel.querySelector('#grok-send');
  const out = panel.querySelector('#grok-out');
  const meta = panel.querySelector('#grok-meta');

  const toggle = (force) => {
    const nextOpen = typeof force === 'boolean' ? force : panel.hidden;
    panel.hidden = !nextOpen;
    btn.setAttribute('aria-expanded', String(nextOpen));
    if (nextOpen) input.focus();
  };

  btn.addEventListener('click', () => toggle());
  panel.querySelector('#grok-close').addEventListener('click', () => toggle(false));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) toggle(false);
  });

  function staticFallbackAnswer(question) {
    const q = question.toLowerCase();
    if (/(copy|reverse|why|grok|built|portfolio)/.test(q)) {
      return (
        "I rebuilt an existing site's front-end as a deliberate reverse-engineering exercise, using Grok live " +
        "to analyze structure, layout and interactions, then recreated it with GPT 6 Astra and Grok's help " +
        "(Grok also helped write the reverse-engineering documentation). On top of it I built an original " +
        '"Ask Grok" Q&A modal in vanilla JS, currently running in local-fallback mode and ready to connect ' +
        "to the xAI API. I'd like to join Grok for Builders to wire it to the live API, test latency and " +
        "prompt behavior, and give the team feedback."
      );
    }
    if (/(ai|tool|claude|codex|antigravity|manus)/.test(q)) {
      return "Zakir's top AI tools are: 1) Claude, 2) Codex, 3) Antigravity, and 4) Manus AI. He uses them for coding, research, and rapid prototyping.";
    }
    if (/(edit|video|vfx|motion|cut)/.test(q)) {
      return "Zakir creates high-energy video edits with beat-synced cuts, custom motion curves, camera shake, and frame-by-frame visual effects.";
    }
    if (/(anime|manga|manhwa|football|ronaldo|orv|lookism|fav)/.test(q)) {
      return "Zakir's favorites include 1) Omniscient Reader's Viewpoint (ORV), 2) Lookism, 3) Jujutsu Kaisen, 4) Dragon Ball, and 5) Cristiano Ronaldo.";
    }
    if (/(contact|instagram|insta|email|reach|social)/.test(q)) {
      return "You can reach Zakir on Instagram at @zakirh.2008 (https://www.instagram.com/zakirh.2008) or via zakir5954b@gmail.com.";
    }
    return "Zakir Hussain is a Creative Developer & Digital Artist building interactive websites, 3D scenes, and frame-by-frame video edits (https://zakirhu2008.web.app/). Ask about his AI tools, video edits, favorites, or why it says copy user!";
  }

  async function askGrok(question) {
    const q = question.trim();
    if (!q) return;
    sendBtn.disabled = true;
    out.hidden = false;
    meta.hidden = true;
    out.textContent = 'Querying Grok API...';
    try {
      const res = await fetch('/api/grok', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q })
      });
      if (res.status === 404 || res.status === 405) {
        out.textContent = staticFallbackAnswer(q);
        meta.hidden = false;
        meta.textContent = 'Model: local-fallback (static hosting — run serve.py with XAI_API_KEY for live Grok API)';
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        out.textContent = data.error || `Request failed (HTTP ${res.status}).`;
        return;
      }
      out.textContent = data.answer || 'No response returned.';
      if (data.model) {
        meta.hidden = false;
        meta.textContent = `Model: ${data.model} • ${data.latencyMs ?? '?'} ms`;
      }
    } catch {
      out.textContent = staticFallbackAnswer(q);
      meta.hidden = false;
      meta.textContent = 'Model: local-fallback (static hosting — run serve.py with XAI_API_KEY for live Grok API)';
    } finally {
      sendBtn.disabled = false;
    }
  }

  panel.querySelectorAll('.grok-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      input.value = chip.dataset.q || '';
      askGrok(input.value);
    });
  });

  panel.querySelector('#grok-form').addEventListener('submit', (e) => {
    e.preventDefault();
    askGrok(input.value);
  });
})();
