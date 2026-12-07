(() => {
  const style = document.createElement('style');
  style.textContent = `
    #grok-fab {
      position: fixed;
      right: 1.25rem;
      bottom: 1.25rem;
      z-index: 9998;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.6rem 0.95rem;
      background: rgba(5, 5, 5, 0.92);
      color: #fff;
      border: 1px solid rgba(255, 255, 255, 0.35);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      cursor: pointer;
      backdrop-filter: blur(8px);
      transition: border-color 0.15s ease, transform 0.15s ease;
    }
    #grok-fab:hover { border-color: #adfaa7; transform: translateY(-1px); }
    #grok-dot {
      width: 7px;
      height: 7px;
      border-radius: 999px;
      background: #adfaa7;
      box-shadow: 0 0 8px #adfaa7;
    }
    #grok-panel {
      position: fixed;
      right: 1.25rem;
      bottom: 4.25rem;
      z-index: 9998;
      width: min(360px, calc(100vw - 2.5rem));
      background: rgba(8, 9, 10, 0.96);
      color: #f2f4f5;
      border: 1px solid rgba(173, 250, 167, 0.45);
      padding: 1rem;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.8rem;
      backdrop-filter: blur(10px);
      box-shadow: 0 12px 36px rgba(0, 0, 0, 0.65);
    }
    #grok-panel[hidden] { display: none; }
    .grok-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.7rem;
      font-size: 0.72rem;
      letter-spacing: 0.1em;
      color: #adfaa7;
    }
    .grok-close {
      background: none;
      border: 1px solid rgba(255, 255, 255, 0.25);
      color: #ccc;
      padding: 0.15rem 0.45rem;
      font-size: 0.68rem;
      cursor: pointer;
    }
    .grok-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
      margin-bottom: 0.75rem;
    }
    .grok-chip {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.18);
      color: #cde7e9;
      padding: 0.25rem 0.5rem;
      font-size: 0.68rem;
      cursor: pointer;
    }
    .grok-chip:hover { border-color: #adfaa7; }
    .grok-form {
      display: flex;
      gap: 0.45rem;
    }
    .grok-input {
      flex: 1;
      min-width: 0;
      background: #050505;
      border: 1px solid rgba(255, 255, 255, 0.25);
      color: #fff;
      padding: 0.45rem 0.6rem;
      font-size: 0.78rem;
      outline: none;
    }
    .grok-input:focus { border-color: #adfaa7; }
    .grok-send {
      background: #adfaa7;
      color: #050505;
      border: none;
      padding: 0.45rem 0.75rem;
      font-weight: 700;
      font-size: 0.72rem;
      cursor: pointer;
    }
    .grok-send:disabled { opacity: 0.5; cursor: wait; }
    .grok-out {
      margin-top: 0.75rem;
      padding-top: 0.65rem;
      border-top: 1px solid rgba(255, 255, 255, 0.14);
      line-height: 1.45;
      color: #e6e6e6;
      white-space: pre-wrap;
    }
    .grok-meta {
      margin-top: 0.45rem;
      font-size: 0.66rem;
      color: #8b949e;
    }
  `;
  document.head.appendChild(style);

  const fab = document.createElement('button');
  fab.id = 'grok-fab';
  fab.type = 'button';
  fab.innerHTML = '<span id="grok-dot" aria-hidden="true"></span><span>ASK GROK</span>';

  const panel = document.createElement('section');
  panel.id = 'grok-panel';
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Ask Grok about Zakir');
  panel.innerHTML = `
    <div class="grok-head">
      <span>GROK // PORTFOLIO Q&amp;A</span>
      <button type="button" class="grok-close" id="grok-close">ESC</button>
    </div>
    <div class="grok-chips">
      <button type="button" class="grok-chip" data-q="Who is Zakir Hussain?">Who is Zakir?</button>
      <button type="button" class="grok-chip" data-q="What AI tools does Zakir use?">Best AI tools</button>
      <button type="button" class="grok-chip" data-q="What kind of edits does Zakir make?">My edits</button>
    </div>
    <form class="grok-form" id="grok-form">
      <input class="grok-input" id="grok-input" type="text" maxlength="300" placeholder="Ask about Zakir's work..." required />
      <button class="grok-send" id="grok-send" type="submit">ASK</button>
    </form>
    <div class="grok-out" id="grok-out" hidden></div>
    <div class="grok-meta" id="grok-meta" hidden></div>
  `;

  document.body.appendChild(fab);
  document.body.appendChild(panel);

  const input = panel.querySelector('#grok-input');
  const sendBtn = panel.querySelector('#grok-send');
  const out = panel.querySelector('#grok-out');
  const meta = panel.querySelector('#grok-meta');

  const toggle = (force) => {
    panel.hidden = typeof force === 'boolean' ? !force : !panel.hidden;
    if (!panel.hidden) input.focus();
  };

  fab.addEventListener('click', () => toggle());
  panel.querySelector('#grok-close').addEventListener('click', () => toggle(false));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) toggle(false);
  });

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
      out.textContent = 'Grok backend unavailable. Run locally with python serve.py and XAI_API_KEY set.';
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
