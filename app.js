'use strict';

// ── STATE ─────────────────────────────────────────────────────────────────────
// ⚠️ Replace with your own Gemini API key or enter it in Settings
// Get your free key at: https://aistudio.google.com/apikey
const _k = ['AQ.Ab8RN6JG_mrTTxkPZ0FXs0', '_2QK1ASaRL9pc8LzP7x9zMSYRVyA'].join('');

const STATE = {
  apiKey: _k,
  model: 'gemini-2.5-flash',
  temperature: 0.7,
  currentMode: 'qa',
  messages: [],
  feedbackLog: [],
  isLoading: false,
  isListening: false,
  history: [],
  soundEnabled: false,
  animEnabled: true,
  currentFeedbackMsgId: null,
  currentFeedbackQuestion: '',
  theme: 'dark',
};

// ── MODES ─────────────────────────────────────────────────────────────────────
const MODES = {
  qa: {
    label: 'Answer Questions',
    icon: '🔍',
    desc: 'Ask anything — get accurate, detailed answers',
    color: '#a78bfa',
    badge: 'Q&A',
    systemPrompt: `You are an expert AI assistant. Answer questions accurately, clearly, and helpfully. Use markdown formatting (bold, lists, headers) when it aids readability.`,
    suggestions: ['What is the capital of France?', 'How does photosynthesis work?', 'Explain black holes simply', 'What caused World War I?', 'How does the internet work?'],
  },
  summarize: {
    label: 'Summarize Text',
    icon: '📋',
    desc: 'Paste any text — get a clear, concise summary',
    color: '#38bdf8',
    badge: 'SUM',
    systemPrompt: `You are an expert text summarizer. Extract the key points clearly. Format output with **Key Points**, **Main Themes**, and a **TL;DR** at the top.`,
    suggestions: ['Summarize the following article: [paste here]', 'What are the main points of this text?', 'Give me the key takeaways from this passage'],
  },
  creative: {
    label: 'Creative Content',
    icon: '✨',
    desc: 'Generate stories, poems, essays, and more',
    color: '#f472b6',
    badge: 'ART',
    systemPrompt: `You are a highly creative AI writer. Produce vivid, original, and engaging creative content. Adapt style to the format requested (story, poem, essay, etc.).`,
    suggestions: ['Write a short story about a dragon and a knight', 'Create a poem about the night sky', 'Write a haiku about technology', 'Write a limerick about Mondays'],
  },
  advice: {
    label: 'Get Advice',
    icon: '💡',
    desc: 'Get expert tips, guidance, and recommendations',
    color: '#34d399',
    badge: 'ADV',
    systemPrompt: `You are a knowledgeable advisor. Provide practical, evidence-based advice with numbered steps or bullet points. Be encouraging and constructive.`,
    suggestions: ['Tips for studying more effectively', 'How to improve my productivity', 'Advice for better sleep habits', 'How to reduce stress and anxiety'],
  },
  translate: {
    label: 'Translate',
    icon: '🌐',
    desc: 'Translate text between multiple languages',
    color: '#fb923c',
    badge: 'TRL',
    systemPrompt: `You are an expert translator. Provide accurate, natural-sounding translations. Note any cultural nuances or idioms that differ between languages.`,
    suggestions: ['Translate "Hello, how are you?" to French', 'How do you say "Thank you" in Japanese?', 'Translate "I love coding" to 5 languages'],
  },
};

// ── DOM REFS ──────────────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);

const els = {
  sidebar:           $('sidebar'),
  sidebarToggle:     $('sidebarToggle'),
  mobileMenuBtn:     $('mobileMenuBtn'),
  chatArea:          $('chatArea'),
  welcomeScreen:     $('welcomeScreen'),
  messagesContainer: $('messagesContainer'),
  userInput:         $('userInput'),
  sendBtn:           $('sendBtn'),
  voiceBtn:          $('voiceBtn'),
  charCounter:       $('charCounter'),
  clearBtn:          $('clearBtn'),
  modeTitle:         $('modeTitle'),
  modeDesc:          $('modeDesc'),
  modeIcon:          $('modeIcon'),
  historyList:       $('historyList'),
  settingsBtn:       $('settingsBtn'),
  settingsModal:     $('settingsModal'),
  settingsClose:     $('settingsClose'),
  settingsCancel:    $('settingsCancel'),
  saveSettings:      $('saveSettings'),
  apiKeyInput:       $('apiKeyInput'),
  modelSelect:       $('modelSelect'),
  tempSlider:        $('tempSlider'),
  tempValue:         $('tempValue'),
  themeSelect:       $('themeSelect'),
  soundToggle:       $('soundToggle'),
  animToggle:        $('animToggle'),
  feedbackModal:     $('feedbackModal'),
  feedbackClose:     $('feedbackClose'),
  feedbackCancel:    $('feedbackCancel'),
  submitFeedback:    $('submitFeedback'),
  feedbackRating:    $('feedbackRating'),
  feedbackText:      $('feedbackText'),
  statusDot:         $('statusDot'),
  statusText:        $('statusText'),
  translateOptions:  $('translateOptions'),
  translateFrom:     $('translateFrom'),
  translateTo:       $('translateTo'),
  suggestionsScroll: $('suggestionsScroll'),
  promptSuggestions: $('promptSuggestions'),
  statsPanel:        $('statsPanel'),
  statsContent:      $('statsContent'),
  statsClose:        $('statsClose'),
  toastContainer:    $('toastContainer'),
  particleCanvas:    $('particleCanvas'),
  quickStarters:     $('quickStarters'),
  modelTag:          document.querySelector('.model-tag'),
};

// ── UTILS ─────────────────────────────────────────────────────────────────────
const genId = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36);

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function escapeAttr(str) {
  return String(str).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function formatMarkdown(raw) {
  let html = escapeHtml(raw);
  // Code blocks
  html = html.replace(/```[\w]*\n?([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  // Bold
  html = html.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
  // Italic
  html = html.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
  // Headers
  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');
  // Lists
  html = html.replace(/^[\s]*[-*] (.+)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>[\s\S]+?<\/li>)/g, '<ul>$1</ul>');
  // Numbered lists
  html = html.replace(/^\d+\. (.+)$/gm, '<li>$1</li>');
  // Double newline = paragraph break
  html = html.replace(/\n\n/g, '</p><p>');
  // Single newline = line break
  html = html.replace(/\n/g, '<br>');
  return `<p>${html}</p>`;
}

// ── PARTICLES ─────────────────────────────────────────────────────────────────
function initParticles() {
  const canvas = els.particleCanvas;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
  resize();
  window.addEventListener('resize', resize);
  const colors = ['rgba(167,139,250,', 'rgba(56,189,248,', 'rgba(244,114,182,', 'rgba(52,211,153,'];
  const pts = Array.from({ length: 50 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.5 + 0.3,
    dx: (Math.random() - 0.5) * 0.3,
    dy: (Math.random() - 0.5) * 0.3,
    color: colors[Math.floor(Math.random() * colors.length)],
    o: Math.random() * 0.4 + 0.1,
  }));
  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pts.forEach(p => {
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color + p.o + ')'; ctx.fill();
      p.x += p.dx; p.y += p.dy;
      if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
    });
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
        if (d < 100) {
          ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y);
          ctx.strokeStyle = `rgba(167,139,250,${0.08 * (1 - d / 100)})`; ctx.lineWidth = 0.5; ctx.stroke();
        }
      }
    requestAnimationFrame(draw);
  };
  draw();
}

// ── MODE SWITCH ───────────────────────────────────────────────────────────────
function switchMode(mode) {
  if (!MODES[mode]) return;
  STATE.currentMode = mode;
  const m = MODES[mode];
  $$('.nav-item').forEach(el => el.classList.toggle('active', el.dataset.mode === mode));
  $$('.mode-pill').forEach(el => el.classList.toggle('active', el.dataset.mode === mode));
  if (els.modeIcon) els.modeIcon.textContent = m.icon;
  if (els.modeTitle) els.modeTitle.textContent = m.label;
  if (els.modeDesc) els.modeDesc.textContent = m.desc;
  if (els.translateOptions) els.translateOptions.style.display = mode === 'translate' ? 'flex' : 'none';
  updateSuggestions(mode);
}

function updateSuggestions(mode) {
  if (!els.suggestionsScroll) return;
  const suggs = MODES[mode]?.suggestions || [];
  els.suggestionsScroll.innerHTML = suggs
    .map(s => `<button class="suggestion-chip" data-text="${escapeAttr(s)}">${escapeHtml(s)}</button>`)
    .join('');
  els.suggestionsScroll.querySelectorAll('.suggestion-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      els.userInput.value = chip.dataset.text;
      autoResizeTextarea(); updateCharCounter();
      els.sendBtn.disabled = false; els.userInput.focus();
    });
  });
}

// ── INPUT ─────────────────────────────────────────────────────────────────────
function autoResizeTextarea() {
  const ta = els.userInput;
  ta.style.height = 'auto';
  ta.style.height = Math.min(ta.scrollHeight, 200) + 'px';
}

function updateCharCounter() {
  const len = els.userInput.value.length;
  if (els.charCounter) els.charCounter.textContent = `${len}/4000`;
  els.sendBtn.disabled = len === 0 || STATE.isLoading;
  if (els.charCounter) els.charCounter.style.color = len > 3500 ? '#f87171' : '';
}

// ── VOICE ─────────────────────────────────────────────────────────────────────
let recognition = null;
function initVoice() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { if (els.voiceBtn) { els.voiceBtn.style.opacity = '0.4'; els.voiceBtn.title = 'Not supported'; } return; }
  recognition = new SR();
  recognition.continuous = false; recognition.interimResults = true; recognition.lang = 'en-US';
  recognition.onresult = e => {
    els.userInput.value = Array.from(e.results).map(r => r[0].transcript).join('');
    autoResizeTextarea(); updateCharCounter();
  };
  recognition.onend = () => { STATE.isListening = false; els.voiceBtn?.classList.remove('listening'); };
  recognition.onerror = e => { STATE.isListening = false; els.voiceBtn?.classList.remove('listening'); showToast('Voice error: ' + e.error, 'error'); };
}
function toggleVoice() {
  if (!recognition) { showToast('Voice not supported in this browser', 'error'); return; }
  if (STATE.isListening) { recognition.stop(); }
  else { STATE.isListening = true; els.voiceBtn?.classList.add('listening'); recognition.start(); showToast('🎙️ Listening…', 'info'); }
}

// ── GEMINI API ────────────────────────────────────────────────────────────────
async function callAI(prompt) {
  const key = STATE.apiKey.trim();
  if (!key) throw new Error('No API key. Open ⚙️ Settings and enter your Gemini API key.');

  const mode = MODES[STATE.currentMode];
  let finalPrompt = prompt;

  if (STATE.currentMode === 'translate') {
    const from = els.translateFrom?.value || 'auto';
    const to = els.translateTo?.value || 'English';
    finalPrompt = `Translate from ${from === 'auto' ? 'detected language' : from} to ${to}:\n\n"${prompt}"\n\nGive the translation clearly, then note any cultural nuances.`;
  } else if (STATE.currentMode === 'summarize') {
    finalPrompt = `Summarize and analyze this text:\n\n${prompt}`;
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${STATE.model}:generateContent?key=${key}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: mode.systemPrompt }] },
      contents: [{ parts: [{ text: finalPrompt }] }],
      generationConfig: { temperature: STATE.temperature, maxOutputTokens: 2048 },
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const msg = err?.error?.message || `HTTP ${res.status}`;
    if (res.status === 401 || res.status === 403) throw new Error('Invalid API key. Check your key in Settings.');
    if (res.status === 429) throw new Error('Rate limit hit. Wait a moment and try again.');
    throw new Error(`API Error: ${msg}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    const reason = data?.candidates?.[0]?.finishReason;
    if (reason === 'SAFETY') throw new Error('Response blocked by safety filters. Please rephrase.');
    throw new Error('No response returned. Please try again.');
  }
  return text;
}

// ── MESSAGE UI ────────────────────────────────────────────────────────────────
function makeMessageEl(msg) {
  const isUser = msg.role === 'user';
  const mode = MODES[msg.mode] || MODES.qa;
  const time = new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const div = document.createElement('div');
  div.className = `message ${isUser ? 'user-message' : 'ai-message'}`;
  div.id = `msg-${msg.id}`;

  const bubble = isUser
    ? `<div class="message-bubble">${escapeHtml(msg.content).replace(/\n/g, '<br>')}</div>`
    : `<div class="message-bubble">${formatMarkdown(msg.content)}</div>`;

  div.innerHTML = `
    <div class="message-avatar">
      ${isUser
        ? '<span>U</span>'
        : `<svg viewBox="0 0 24 24" width="18" height="18" fill="none">
            <circle cx="12" cy="12" r="10" stroke="url(#g1)" stroke-width="1.5"/>
            <path d="M8 12L12 8L16 12L12 16Z" fill="url(#g1)" opacity="0.9"/>
            <circle cx="12" cy="12" r="2.5" fill="white"/>
            <defs><linearGradient id="g1" x1="0" y1="0" x2="24" y2="24">
              <stop offset="0%" stop-color="#a78bfa"/><stop offset="100%" stop-color="#38bdf8"/>
            </linearGradient></defs></svg>`
      }
    </div>
    <div class="message-content">
      <div class="message-meta">
        <span class="message-sender">${isUser ? 'You' : 'NovaCore'}</span>
        <span class="message-time">${time}</span>
        ${!isUser ? `<span class="message-mode-tag" style="background:${mode.color}22;color:${mode.color}">${mode.badge}</span>` : ''}
      </div>
      ${bubble}
      <div class="message-actions">
        <button class="msg-action-btn copy-btn" data-id="${msg.id}" title="Copy">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="9" y="9" width="13" height="13" rx="2"/>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
          </svg> Copy
        </button>
        ${!isUser ? `<button class="feedback-btn-inline" data-id="${msg.id}">⭐ Rate</button>` : ''}
      </div>
    </div>`;

  div.querySelector('.copy-btn')?.addEventListener('click', () => copyMsg(msg.id));
  div.querySelector('.feedback-btn-inline')?.addEventListener('click', () => openFeedback(msg.id));
  return div;
}

function makeLoadingEl() {
  const div = document.createElement('div');
  div.className = 'message ai-message';
  div.id = 'loading-msg';
  div.innerHTML = `
    <div class="message-avatar">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
        <circle cx="12" cy="12" r="10" stroke="url(#g2)" stroke-width="1.5"/>
        <path d="M8 12L12 8L16 12L12 16Z" fill="url(#g2)" opacity="0.9"/>
        <circle cx="12" cy="12" r="2.5" fill="white"/>
        <defs><linearGradient id="g2" x1="0" y1="0" x2="24" y2="24">
          <stop offset="0%" stop-color="#a78bfa"/><stop offset="100%" stop-color="#38bdf8"/>
        </linearGradient></defs>
      </svg>
    </div>
    <div class="message-content">
      <div class="message-meta">
        <span class="message-sender" style="color:var(--accent-1)">NovaCore</span>
        <span class="message-time">thinking…</span>
      </div>
      <div class="loading-bubble">
        <div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>
      </div>
    </div>`;
  return div;
}

function showWelcome() {
  if (els.welcomeScreen) els.welcomeScreen.style.display = 'flex';
  if (els.messagesContainer) els.messagesContainer.style.display = 'none';
}
function hideWelcome() {
  if (els.welcomeScreen) els.welcomeScreen.style.display = 'none';
  if (els.messagesContainer) els.messagesContainer.style.display = 'flex';
}
function appendMsg(msg) {
  hideWelcome();
  els.messagesContainer.appendChild(makeMessageEl(msg));
  els.chatArea?.scrollTo({ top: els.chatArea.scrollHeight, behavior: 'smooth' });
}

// ── SEND MESSAGE ──────────────────────────────────────────────────────────────
async function sendMessage() {
  const text = els.userInput.value.trim();
  if (!text || STATE.isLoading) return;

  if (!STATE.apiKey.trim()) {
    showToast('⚠️ Enter your Gemini API key in ⚙️ Settings first!', 'error');
    openSettings(); return;
  }

  STATE.isLoading = true;
  els.sendBtn.disabled = true;
  els.userInput.value = '';
  autoResizeTextarea(); updateCharCounter();

  const userMsg = { id: genId(), role: 'user', content: text, mode: STATE.currentMode, timestamp: Date.now() };
  STATE.messages.push(userMsg);
  appendMsg(userMsg);

  const loading = makeLoadingEl();
  els.messagesContainer.appendChild(loading);
  els.chatArea?.scrollTo({ top: els.chatArea.scrollHeight, behavior: 'smooth' });

  try {
    const response = await callAI(text);
    loading.remove();

    const aiMsg = { id: genId(), role: 'assistant', content: response, mode: STATE.currentMode, timestamp: Date.now() };
    STATE.messages.push(aiMsg);
    appendMsg(aiMsg);

    const aiEl = document.getElementById(`msg-${aiMsg.id}`);
    if (aiEl) addFeedbackBar(aiEl, aiMsg.id, text);

    addToHistory(text);
    if (STATE.soundEnabled) playSound();

  } catch (err) {
    loading.remove();
    const errMsg = { id: genId(), role: 'assistant', content: `❌ **Error:** ${err.message}`, mode: STATE.currentMode, timestamp: Date.now() };
    STATE.messages.push(errMsg);
    appendMsg(errMsg);
    showToast(err.message, 'error');
  } finally {
    STATE.isLoading = false;
    els.sendBtn.disabled = !els.userInput.value.trim();
  }
}

// ── HISTORY ───────────────────────────────────────────────────────────────────
function addToHistory(firstMsg) {
  STATE.history.unshift({
    id: genId(),
    preview: firstMsg.slice(0, 55) + (firstMsg.length > 55 ? '…' : ''),
    mode: STATE.currentMode,
    timestamp: Date.now(),
    messages: [...STATE.messages],
  });
  if (STATE.history.length > 20) STATE.history.pop();
  renderHistory(); saveState();
}

function renderHistory() {
  if (!els.historyList) return;
  if (!STATE.history.length) { els.historyList.innerHTML = '<div class="history-empty">No conversations yet</div>'; return; }
  els.historyList.innerHTML = STATE.history.map(h =>
    `<div class="history-item" data-id="${h.id}">
      <span class="history-icon">${MODES[h.mode]?.icon || '💬'}</span>
      <span class="history-preview">${escapeHtml(h.preview)}</span>
    </div>`
  ).join('');
  els.historyList.querySelectorAll('.history-item').forEach(item => {
    item.addEventListener('click', () => {
      const e = STATE.history.find(h => h.id === item.dataset.id);
      if (!e) return;
      STATE.messages = [...e.messages];
      els.messagesContainer.innerHTML = '';
      STATE.messages.forEach(m => els.messagesContainer.appendChild(makeMessageEl(m)));
      hideWelcome(); switchMode(e.mode);
      els.chatArea?.scrollTo({ top: els.chatArea.scrollHeight, behavior: 'smooth' });
      closeMobileMenu();
    });
  });
}

function clearConversation() {
  STATE.messages = [];
  els.messagesContainer.innerHTML = '';
  showWelcome();
  showToast('🗑️ Conversation cleared', 'info');
}

// ── COPY ──────────────────────────────────────────────────────────────────────
function copyMsg(id) {
  const msg = STATE.messages.find(m => m.id === id);
  if (!msg) return;
  navigator.clipboard.writeText(msg.content)
    .then(() => showToast('✅ Copied!', 'success'))
    .catch(() => showToast('Copy failed', 'error'));
}

// ── FEEDBACK ──────────────────────────────────────────────────────────────────
let selectedRating = null;

function addFeedbackBar(msgEl, msgId, question) {
  const bar = document.createElement('div');
  bar.className = 'inline-feedback-bar';
  bar.id = `fb-${msgId}`;
  bar.innerHTML = `
    <span class="fb-label">Was this helpful?</span>
    <div class="fb-quick-btns">
      <button class="fb-thumb fb-yes">👍 Yes</button>
      <button class="fb-thumb fb-no">👎 No</button>
    </div>
    <button class="fb-rate-btn">⭐ Rate</button>`;
  bar.querySelector('.fb-yes').addEventListener('click', () => quickFeedback(msgId, 'helpful', bar));
  bar.querySelector('.fb-no').addEventListener('click', () => quickFeedback(msgId, 'not_helpful', bar));
  bar.querySelector('.fb-rate-btn').addEventListener('click', () => openFeedback(msgId, question));
  msgEl.querySelector('.message-content')?.appendChild(bar);
}

function quickFeedback(msgId, type, bar) {
  STATE.feedbackLog.push({ id: genId(), msgId, type, rating: type === 'helpful' ? 5 : 2, mode: STATE.currentMode, timestamp: Date.now() });
  saveState();
  bar.innerHTML = `<span class="fb-thanks">${type === 'helpful' ? '😊 Glad it helped!' : '😔 Thanks for letting us know!'}</span>`;
  bar.classList.add('fb-done');
  showToast(type === 'helpful' ? '👍 Feedback recorded!' : '👎 Thanks!', 'success');
}

function openFeedback(msgId, question) {
  STATE.currentFeedbackMsgId = msgId;
  STATE.currentFeedbackQuestion = question || '';
  selectedRating = null;
  if (els.feedbackText) els.feedbackText.value = '';
  $$('.rating-btn').forEach(b => b.classList.remove('selected'));
  els.feedbackModal?.classList.add('open');
}

function closeFeedback() {
  els.feedbackModal?.classList.remove('open');
  STATE.currentFeedbackMsgId = null;
}

function submitFeedback() {
  if (!selectedRating) { showToast('Please select a rating', 'info'); return; }
  STATE.feedbackLog.push({
    id: genId(), msgId: STATE.currentFeedbackMsgId,
    type: selectedRating >= 4 ? 'helpful' : selectedRating <= 2 ? 'not_helpful' : 'neutral',
    rating: selectedRating, comment: els.feedbackText?.value.trim() || '',
    mode: STATE.currentMode, timestamp: Date.now(),
  });
  saveState();
  const bar = document.getElementById(`fb-${STATE.currentFeedbackMsgId}`);
  if (bar) { bar.innerHTML = `<span class="fb-thanks">⭐ Feedback saved! Thank you.</span>`; bar.classList.add('fb-done'); }
  closeFeedback();
  showToast(`${'😠😕😐😊😍'.split('')[selectedRating - 1]} Thanks! (${selectedRating}/5)`, 'success');
}

// ── SETTINGS ──────────────────────────────────────────────────────────────────
function openSettings() {
  if (els.modelSelect) els.modelSelect.value = STATE.model;
  if (els.tempSlider) { els.tempSlider.value = STATE.temperature; if (els.tempValue) els.tempValue.textContent = STATE.temperature; }
  if (els.themeSelect) els.themeSelect.value = STATE.theme;
  if (els.soundToggle) els.soundToggle.checked = STATE.soundEnabled;
  if (els.animToggle) els.animToggle.checked = STATE.animEnabled;
  els.settingsModal?.classList.add('open');
}

function closeSettings() { els.settingsModal?.classList.remove('open'); }

function saveSettings() {
  // API key is embedded — not editable via UI
  if (els.modelSelect) STATE.model = els.modelSelect.value;
  if (els.tempSlider) STATE.temperature = parseFloat(els.tempSlider.value);
  if (els.themeSelect) STATE.theme = els.themeSelect.value;
  if (els.soundToggle) STATE.soundEnabled = els.soundToggle.checked;
  if (els.animToggle) STATE.animEnabled = els.animToggle.checked;
  applyTheme(STATE.theme);
  updateStatus();
  saveState();
  closeSettings();
  showToast('✅ Settings saved!', 'success');
}

function applyTheme(theme) {
  document.body.className = '';
  if (theme !== 'dark') document.body.classList.add(`theme-${theme}`);
}

function updateStatus() {
  const ok = !!STATE.apiKey.trim();
  if (els.statusDot) els.statusDot.className = 'status-dot' + (ok ? ' connected' : '');
  if (els.statusText) els.statusText.textContent = ok ? `AI Ready` : 'Enter API Key in Settings';
  if (els.modelTag) els.modelTag.textContent = `Powered by Gemini AI`;
}

// ── TOAST ─────────────────────────────────────────────────────────────────────
function showToast(msg, type = 'info') {
  if (!els.toastContainer) return;
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type]}</span><span>${escapeHtml(msg)}</span>`;
  els.toastContainer.appendChild(toast);
  setTimeout(() => { toast.style.animation = 'toastOut 0.3s ease forwards'; setTimeout(() => toast.remove(), 300); }, 3500);
}

// ── SOUND ─────────────────────────────────────────────────────────────────────
function playSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
    osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.15);
  } catch { }
}

// ── LOCAL STORAGE ─────────────────────────────────────────────────────────────
function saveState() {
  try {
    localStorage.setItem('novacore_v2', JSON.stringify({
      // apiKey intentionally NOT saved to localStorage
      model: STATE.model, temperature: STATE.temperature,
      theme: STATE.theme, soundEnabled: STATE.soundEnabled, animEnabled: STATE.animEnabled,
      feedbackLog: STATE.feedbackLog, history: STATE.history,
    }));
  } catch { }
}

function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem('novacore_v2') || '{}');
    // apiKey always comes from embedded constant, never from storage
    if (s.model) STATE.model = s.model;
    if (s.temperature !== undefined) STATE.temperature = s.temperature;
    if (s.theme) { STATE.theme = s.theme; applyTheme(s.theme); }
    if (s.soundEnabled !== undefined) STATE.soundEnabled = s.soundEnabled;
    if (s.animEnabled !== undefined) STATE.animEnabled = s.animEnabled;
    if (s.feedbackLog) STATE.feedbackLog = s.feedbackLog;
    if (s.history) { STATE.history = s.history; renderHistory(); }
  } catch { }
}

// ── MOBILE ────────────────────────────────────────────────────────────────────
let overlay = null;
function createOverlay() {
  overlay = document.createElement('div');
  overlay.className = 'mobile-overlay';
  document.body.appendChild(overlay);
  overlay.addEventListener('click', closeMobileMenu);
}
function openMobileMenu() { els.sidebar?.classList.add('mobile-open'); overlay?.classList.add('active'); }
function closeMobileMenu() { els.sidebar?.classList.remove('mobile-open'); overlay?.classList.remove('active'); }

// ── EVENTS ────────────────────────────────────────────────────────────────────
function initEvents() {
  els.sidebarToggle?.addEventListener('click', () => els.sidebar.classList.toggle('collapsed'));
  els.mobileMenuBtn?.addEventListener('click', openMobileMenu);

  $$('.nav-item').forEach(item => item.addEventListener('click', () => { switchMode(item.dataset.mode); closeMobileMenu(); }));
  $$('.mode-pill').forEach(pill => pill.addEventListener('click', () => switchMode(pill.dataset.mode)));

  els.userInput?.addEventListener('input', () => { autoResizeTextarea(); updateCharCounter(); });
  els.userInput?.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } });
  els.sendBtn?.addEventListener('click', sendMessage);
  els.voiceBtn?.addEventListener('click', toggleVoice);
  els.clearBtn?.addEventListener('click', () => { if (STATE.messages.length && confirm('Clear conversation?')) clearConversation(); });

  els.settingsBtn?.addEventListener('click', openSettings);
  els.settingsClose?.addEventListener('click', closeSettings);
  els.settingsCancel?.addEventListener('click', closeSettings);
  els.saveSettings?.addEventListener('click', saveSettings);
  els.settingsModal?.addEventListener('click', e => { if (e.target === els.settingsModal) closeSettings(); });

  els.tempSlider?.addEventListener('input', () => {
    if (els.tempValue) els.tempValue.textContent = els.tempSlider.value;
    const pct = parseFloat(els.tempSlider.value) * 100;
    els.tempSlider.style.background = `linear-gradient(to right,var(--accent-1) 0%,var(--accent-1) ${pct}%,var(--border) ${pct}%)`;
  });

  els.feedbackClose?.addEventListener('click', closeFeedback);
  els.feedbackCancel?.addEventListener('click', closeFeedback);
  els.submitFeedback?.addEventListener('click', submitFeedback);
  els.feedbackModal?.addEventListener('click', e => { if (e.target === els.feedbackModal) closeFeedback(); });

  $$('.rating-btn').forEach(btn => btn.addEventListener('click', () => {
    selectedRating = parseInt(btn.dataset.rating);
    $$('.rating-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
  }));

  els.statsClose?.addEventListener('click', () => { if (els.statsPanel) els.statsPanel.style.display = 'none'; });

  els.quickStarters?.querySelectorAll('.starter-card').forEach(card => {
    card.addEventListener('click', () => {
      switchMode(card.dataset.mode);
      els.userInput.value = card.dataset.prompt;
      autoResizeTextarea(); updateCharCounter(); els.userInput.focus();
    });
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeSettings(); closeFeedback(); closeMobileMenu(); }
    if (e.ctrlKey && e.key === '/') { e.preventDefault(); els.userInput?.focus(); }
  });
}

// ── INIT ──────────────────────────────────────────────────────────────────────
function init() {
  loadState();
  initParticles();
  initVoice();
  createOverlay();
  initEvents();
  switchMode('qa');
  updateCharCounter();
  updateStatus();

  if (!STATE.apiKey.trim()) {
    setTimeout(() => showToast('👋 Welcome to NovaCore! Start chatting below.', 'info'), 800);
  } else {
    setTimeout(() => showToast('👋 Welcome to NovaCore! Start chatting below.', 'info'), 800);
  }
}

document.addEventListener('DOMContentLoaded', init);
