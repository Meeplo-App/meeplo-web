import { Component } from 'preact';
import { CONFIG } from './config';
import { COLORS, DEFAULT_COLOR, CONFETTI, DOTS, MEEPLE_PATH, PERSIST, QUESTION_SCREENS, SCREENS, STEP_OF } from './data';
import { drawStory, loadStoryArt } from './canvas';
import { QUESTIONS, RESULTS, resultFor } from './quiz';
import { BrandLogo } from './components/BrandLogo';
import { Meeple } from './components/Meeple';
import type { AnalyticsEvent, ColorDef, Screen, State } from './types';

// ---- Ícono de marca (cuadro ciruela + mascota dorada saludando) ----
// El wordmark «Meeplo» lo pone el contenedor .logo; su color viene del CSS del padre.
function DecoMeeple({ style }: { style: Record<string, string> }) {
  return (
    <svg class="deco" style={style} viewBox="0 0 100 100" aria-hidden="true">
      <path d={MEEPLE_PATH} fill="none" stroke="#FFFFFF" stroke-width="3" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7" />
      <path d="M16 6l-4-4-4 4" />
      <path d="M12 2v13" />
    </svg>
  );
}

// Cuánto dura la revelación (el meeple «te pinta» pasando por los colores).
const REVEAL_MS = 2200;
const REVEAL_STEP_MS = 130;

export class App extends Component<object, State> {
  storyBlob: Blob | null = null;
  toastTimer: ReturnType<typeof setTimeout> | null = null;
  nextTimer: ReturnType<typeof setTimeout> | null = null;
  spinTimer: ReturnType<typeof setInterval> | null = null;
  revealTimer: ReturnType<typeof setTimeout> | null = null;
  ac: AudioContext | null = null;
  scrollEl: HTMLElement | null = null;
  fontsReady: Promise<unknown> = Promise.resolve();

  constructor(props: object) {
    super(props);
    this.state = this.fresh();
  }

  fresh(keep?: Partial<State>): State {
    const base: State = {
      screen: 'intro',
      hist: [],
      answers: [null, null, null],
      color: null,
      spin: null,
      challenger: null,
      pid: null,
      sound: false,
      toast: '',
      events: [],
      storyUrl: '',
      preview: null,
      bounce: 0,
      source: CONFIG.defaultSource,
    };
    return Object.assign(base, keep || {});
  }

  componentDidMount() {
    let saved: Partial<State> = {};
    try {
      saved = JSON.parse(window.localStorage.getItem(CONFIG.storageKey) || '{}') || {};
    } catch {
      saved = {};
    }
    let source: string = CONFIG.defaultSource;
    let challenger: string | null = null;
    try {
      const q = new URLSearchParams(window.location.search);
      source = q.get('src') || q.get('utm_source') || source;
      // ?r=rojo: llegó por el enlace de alguien que salió Meeple Rojo.
      const r = q.get('r');
      if (r && RESULTS[r]) challenger = r;
    } catch {
      /* sin query */
    }
    const pid = saved.pid || this.makeId();
    let next: State;
    if (challenger) {
      // Un reto nuevo empieza el quiz desde cero (conserva solo la identidad local).
      next = this.fresh({ pid, source, challenger, events: saved.events || [] });
    } else {
      next = Object.assign(this.fresh(), saved, { pid, source }) as State;
      if (!SCREENS.includes(next.screen)) next.screen = 'intro';
      // Sin resultado guardado no se puede estar en las pantallas del resultado.
      if (!next.color && ['revelando', 'resultado', 'compartir', 'meeplo'].includes(next.screen)) next.screen = 'intro';
      if (next.screen === 'revelando') next.screen = 'resultado';
      if (!Array.isArray(next.answers) || next.answers.length !== QUESTIONS.length) next.answers = [null, null, null];
    }
    this.setState(next, () => {
      let firstVisit = true;
      try {
        firstVisit = !window.sessionStorage.getItem('meeplo-visit');
        window.sessionStorage.setItem('meeplo-visit', '1');
      } catch {
        /* sin sessionStorage */
      }
      if (firstVisit) this.track('quiz_visit', { challenger, resumed: saved.screen && saved.screen !== 'intro' ? saved.screen : null });
      this.onEnter(this.state.screen);
    });
    this.fontsReady =
      document.fonts && document.fonts.load
        ? Promise.all([
            document.fonts.load('800 80px "Baloo 2"'),
            document.fonts.load('700 80px "Caveat"'),
            document.fonts.load('800 40px "Nunito"'),
            document.fonts.load('700 40px "Nunito"'),
          ]).catch(() => null)
        : Promise.resolve();
  }

  componentDidUpdate(_prevProps: unknown, prevState: State) {
    if (prevState.screen !== this.state.screen) {
      this.onEnter(this.state.screen);
      try {
        if (this.scrollEl) {
          this.scrollEl.style.scrollBehavior = 'auto';
          this.scrollEl.scrollTop = 0;
          this.scrollEl.style.scrollBehavior = '';
        }
      } catch {
        /* */
      }
    }
    try {
      const out: Record<string, unknown> = {};
      PERSIST.forEach((k) => {
        out[k] = this.state[k];
      });
      window.localStorage.setItem(CONFIG.storageKey, JSON.stringify(out));
    } catch {
      /* almacenamiento no disponible */
    }
  }

  componentWillUnmount() {
    this.stopTimers();
    if (this.toastTimer) clearTimeout(this.toastTimer);
  }

  stopTimers() {
    if (this.nextTimer) clearTimeout(this.nextTimer);
    if (this.spinTimer) clearInterval(this.spinTimer);
    if (this.revealTimer) clearTimeout(this.revealTimer);
    this.nextTimer = this.spinTimer = this.revealTimer = null;
  }

  makeId(): string {
    try {
      if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID();
    } catch {
      /* */
    }
    return 'p-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }
  colorOf(id: string | null): ColorDef {
    return COLORS.find((x) => x.id === id) || DEFAULT_COLOR;
  }
  col(): ColorDef {
    return this.colorOf(this.state.color);
  }
  reduced(): boolean {
    try {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      return false;
    }
  }

  // ---------- navegación ----------
  go(screen: Screen) {
    this.blip();
    this.setState((s) => ({ hist: s.hist.concat([s.screen]), screen, preview: null }));
  }
  back() {
    this.blip();
    this.stopTimers();
    this.setState((s) => {
      const h = s.hist.slice();
      let prev = h.pop() || 'intro';
      // La revelación no se repite al regresar.
      if (prev === 'revelando') prev = h.pop() || 'intro';
      return { hist: h, screen: prev, preview: null, spin: null };
    });
  }

  // «Ver mi resultado» desde el final: regresa a la pantalla del resultado como si fueras atrás.
  toResult() {
    this.blip();
    this.stopTimers();
    this.track('result_reopened');
    this.setState((s) => {
      const i = s.hist.lastIndexOf('resultado');
      return i >= 0 ? { hist: s.hist.slice(0, i), screen: 'resultado', preview: null, spin: null } : { hist: s.hist.concat([s.screen]), screen: 'resultado', preview: null, spin: null };
    });
  }

  // Tras compartir o descargar la historia, empujamos a «Conocer Meeplo».
  toMeeplo() {
    if (this.state.screen === 'meeplo') return;
    this.setState((s) => ({ hist: s.hist.concat([s.screen]), screen: 'meeplo' }));
  }

  onEnter(screen: Screen) {
    if (screen === 'intro') this.track('screen_intro');
    if (screen === 'revelando') this.reveal();
    if (screen === 'resultado' || screen === 'compartir') this.gen();
    if (screen === 'meeplo') this.track('meeplo_viewed');
  }

  // ---------- quiz ----------
  start() {
    this.track('quiz_start', { challenger: this.state.challenger });
    this.go('q1');
  }

  answer(qi: number, ai: number) {
    if (this.nextTimer) return; // ya va a la siguiente
    const answers = this.state.answers.slice();
    answers[qi] = ai;
    this.setState((s) => ({ answers, bounce: s.bounce + 1 }));
    this.blip('up');
    this.track('quiz_answer', { question: qi + 1, answer: ai + 1 });
    const last = qi === QUESTIONS.length - 1;
    // Una pausa corta para que se vea la respuesta elegida y el meeple salte.
    this.nextTimer = setTimeout(
      () => {
        this.nextTimer = null;
        if (last) {
          const color = resultFor(answers as number[]);
          this.setState({ color, storyUrl: '' });
          this.storyBlob = null;
          this.go('revelando');
        } else {
          this.go(QUESTION_SCREENS[qi + 1]);
        }
      },
      this.reduced() ? 120 : 380,
    );
  }

  // El meeple pasa por los colores y se detiene en el tuyo.
  reveal() {
    this.stopTimers();
    const done = () => {
      this.stopTimers();
      this.blip('win');
      this.track('quiz_result', { color: this.state.color, challenger: this.state.challenger });
      // Reemplaza «revelando» por «resultado» (no queda en el historial).
      this.setState((s) => ({ screen: 'resultado', spin: null, bounce: s.bounce + 1 }));
    };
    if (this.reduced()) {
      this.revealTimer = setTimeout(done, 600);
      return;
    }
    let i = Math.floor(Math.random() * COLORS.length);
    this.setState({ spin: COLORS[i].id });
    this.spinTimer = setInterval(() => {
      i = (i + 1) % COLORS.length;
      this.setState({ spin: COLORS[i].id });
      this.blip();
    }, REVEAL_STEP_MS);
    this.revealTimer = setTimeout(done, REVEAL_MS);
  }

  // ---------- historia PNG ----------
  async gen(): Promise<string> {
    if (!this.state.color) return '';
    try {
      await this.fontsReady;
    } catch {
      /* fuentes del sistema */
    }
    const c = this.col();
    const r = RESULTS[c.id];
    const W = 1080;
    const H = 1920;
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const ctx = cv.getContext('2d')!;
    drawStory(ctx, W, H, c, r, await loadStoryArt(c));
    const url = cv.toDataURL('image/png');
    cv.toBlob((b) => {
      if (b) this.storyBlob = b;
    }, 'image/png');
    this.setState({ storyUrl: url });
    return url;
  }

  fname(): string {
    return 'meeplo-soy-meeple-' + (this.state.color || 'meeple') + '.png';
  }

  async download() {
    let url = this.state.storyUrl;
    if (!url) url = await this.gen();
    try {
      const a = document.createElement('a');
      a.href = url;
      a.download = this.fname();
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      /* descarga bloqueada */
    }
    this.setState({ preview: { url, alt: 'Historia para Instagram: soy Meeple ' + this.col().label } });
    this.track('story_downloaded', { color: this.state.color });
    this.toMeeplo();
  }

  async shareStory() {
    this.track('share_attempt', { kind: 'story', color: this.state.color });
    const blob = this.storyBlob;
    try {
      if (blob && typeof File !== 'undefined' && navigator.canShare) {
        const file = new File([blob], this.fname(), { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: 'Meeplo', text: '¿Y tú qué meeple eres? ' + CONFIG.igHandle });
          this.track('share_completed', { kind: 'story' });
          this.toMeeplo();
          return;
        }
      }
    } catch (e) {
      if (e && (e as Error).name === 'AbortError') {
        this.track('share_cancelled', { kind: 'story' });
        return;
      }
    }
    this.track('share_unsupported', { kind: 'story' });
    this.toast('Tu navegador no permite compartir imágenes desde aquí. Te la dejo lista para guardarla.');
    this.download();
  }

  // Enlace para retar a tus amigos: lleva tu resultado (?r=) para que lo vean al entrar.
  challengeUrl(): string {
    const u = new URL(CONFIG.quizUrl);
    if (this.state.color) u.searchParams.set('r', this.state.color);
    u.searchParams.set('src', 'reto');
    return u.toString();
  }

  async challenge() {
    const c = this.col();
    const r = RESULTS[c.id];
    const url = this.challengeUrl();
    const text = 'Salí Meeple ' + c.label + ': ' + r.title.toLowerCase() + ' 😅 ¿Y tú qué meeple eres?';
    this.track('share_attempt', { kind: 'challenge', color: this.state.color });
    try {
      if (navigator.share) {
        await navigator.share({ title: '¿Qué meeple eres?', text, url });
        this.track('share_completed', { kind: 'challenge' });
        return;
      }
    } catch (e) {
      if (e && (e as Error).name === 'AbortError') {
        this.track('share_cancelled', { kind: 'challenge' });
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(text + ' ' + url);
      this.toast('Copié el enlace. Pégalo donde quieras retar a tus amigos.');
    } catch {
      this.toast('Comparte este enlace: ' + url);
    }
    this.track('challenge_link_copied');
  }

  async copyHandle() {
    try {
      await navigator.clipboard.writeText(CONFIG.igHandle);
      this.toast('Copiado: ' + CONFIG.igHandle + '. Pégalo como mención en tu historia.');
    } catch {
      this.toast('Menciona a ' + CONFIG.igHandle + ' en tu historia.');
    }
    this.track('handle_copied');
  }

  open(kind: 'find' | 'ios' | 'android') {
    const map: Record<string, string> = { find: CONFIG.findUrl, ios: CONFIG.appStoreUrl, android: CONFIG.playStoreUrl };
    this.track(kind === 'ios' || kind === 'android' ? 'store_click' : 'meeplo_click', { target: kind, color: this.state.color });
    // «Encontrar» abre el buscador del sitio; sin él, la página de inicio.
    const fallback = kind === 'find' ? CONFIG.siteUrl : '';
    const url = map[kind] || fallback;
    if (url) window.open(url, '_blank', 'noopener,noreferrer');
  }

  // ---------- analítica y backend (preparado para Cloudflare Workers) ----------
  track(name: string, props?: Record<string, unknown>) {
    const ev: AnalyticsEvent = Object.assign({ name, at: new Date().toISOString(), campaign: CONFIG.campaign, source: this.state.source }, props || {});
    try {
      console.debug('[meeplo]', ev);
    } catch {
      /* */
    }
    this.setState((s) => ({ events: [ev].concat(s.events || []).slice(0, 40) }));
    if (CONFIG.apiBase) {
      try {
        const body = JSON.stringify(Object.assign({ pid: this.state.pid }, ev));
        if (navigator.sendBeacon) navigator.sendBeacon(CONFIG.apiBase + '/api/events', body);
      } catch {
        /* */
      }
    }
  }

  // ---------- UI menores ----------
  toast(msg: string) {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.setState({ toast: msg });
    this.toastTimer = setTimeout(() => this.setState({ toast: '' }), 3600);
  }
  toggleSound() {
    const on = !this.state.sound;
    if (on && !this.ac) {
      try {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        this.ac = AC ? new AC() : null;
      } catch {
        this.ac = null;
      }
    }
    this.setState({ sound: on }, () => {
      if (on) this.blip('up');
    });
  }
  blip(kind?: 'up' | 'down' | 'win') {
    if (!this.state.sound || !this.ac) return;
    try {
      const ac = this.ac;
      const t = ac.currentTime;
      const notes = ({ up: [660, 880], down: [330, 260], win: [523, 659, 784, 1046] } as Record<string, number[]>)[kind || ''] || [520];
      notes.forEach((f, i) => {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = 'triangle';
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t + i * 0.08);
        g.gain.exponentialRampToValueAtTime(0.12, t + i * 0.08 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.08 + 0.16);
        o.connect(g);
        g.connect(ac.destination);
        o.start(t + i * 0.08);
        o.stop(t + i * 0.08 + 0.18);
      });
    } catch {
      /* */
    }
  }
  restart() {
    this.stopTimers();
    this.storyBlob = null;
    this.setState(this.fresh({ pid: this.state.pid, events: this.state.events, sound: this.state.sound, source: this.state.source }));
    this.track('quiz_restart');
  }

  render() {
    const s = this.state;
    const c = this.col();
    const res = s.color ? RESULTS[s.color] : null;
    const is = (k: Screen) => s.screen === k;
    const step = STEP_OF[s.screen] || 0;
    const jumpCls = s.bounce % 2 ? 'mp jumpA' : 'mp jumpB';
    const canBack = s.hist.length > 0 && s.screen !== 'intro' && s.screen !== 'revelando';
    const cAlt = s.color ? 'Meeple ' + c.label.toLowerCase() : 'Meeple dorado sonriente';
    const manualHref = import.meta.env.BASE_URL + 'manual/' + (s.color ? '?c=' + encodeURIComponent(s.color) : '');
    const previewOpen = !!(s.preview && s.preview.url);
    const ch = s.challenger ? this.colorOf(s.challenger) : null;
    const spinC = this.colorOf(s.spin);

    return (
      <div class="root">
        <DecoMeeple style={{ left: '-40px', top: '120px', width: '150px', transform: 'rotate(-18deg)' }} />
        <DecoMeeple style={{ right: '-30px', top: '30px', width: '120px', transform: 'rotate(22deg)' }} />
        <DecoMeeple style={{ right: '8%', bottom: '40px', width: '180px', transform: 'rotate(-8deg)' }} />

        <div class="layout">
          <aside class="aside">
            <div class="logo" style={{ fontSize: '30px' }}>
              <BrandLogo size={42} />
              Meeplo
            </div>
            <h2 class="a-title">
              ¿Qué meeple
              <br />
              <em>eres?</em>
            </h2>
            <p class="a-p">Seis preguntas rápidas sobre cómo juegas y te decimos qué meeple eres… con todo y lo que haces en la mesa.</p>
            <div class="a-row" aria-hidden="true">
              <div class="a-mp">
                <Meeple fill="#F2C46D" ink="#3A0F45" mood="happy" />
              </div>
              <div class="a-mp" style={{ width: '64px' }}>
                <Meeple fill="#2F6FE0" ink="#FFF3E3" mood="joy" />
              </div>
              <div class="a-mp" style={{ width: '72px' }}>
                <Meeple fill="#E5392C" ink="#3A0F45" mood="wow" />
              </div>
            </div>
            <div class="a-card">
              <div class="a-ic">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="6" y="2" width="12" height="20" rx="3" />
                  <path d="M11 18h2" />
                </svg>
              </div>
              <span>Mejor desde tu teléfono: así compartes tu resultado en tus historias.</span>
            </div>
          </aside>

          <main class="app">
            <header class="top">
              {canBack ? (
                <button class="iconbtn" onClick={() => this.back()} aria-label="Regresar">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                </button>
              ) : (
                <span class="ph" />
              )}
              <div class="logo" aria-label="Meeplo">
                <BrandLogo size={30} />
                Meeplo
              </div>
              <button class="iconbtn" onClick={() => this.toggleSound()} aria-pressed={s.sound} aria-label="Efectos de sonido">
                {s.sound ? (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M11 5L6 9H2v6h4l5 4V5z" />
                    <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                    <path d="M19 5a10 10 0 0 1 0 14" />
                  </svg>
                ) : (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M11 5L6 9H2v6h4l5 4V5z" />
                    <path d="M22 9l-6 6" />
                    <path d="M16 9l6 6" />
                  </svg>
                )}
              </button>
            </header>
            <div class="dots" aria-hidden="true">
              {Array.from({ length: DOTS }, (_, i) => i + 1).map((i) => (
                <span key={i} class={i <= step ? 'dot on' : 'dot'} />
              ))}
            </div>
            <div class="scroll" ref={(el) => { this.scrollEl = el as HTMLElement; }}>
              {/* 1 · INTRO */}
              {is('intro') && (
                <section class="scr" aria-label="¿Qué meeple eres?">
                  <div class="stage" role="img" aria-label="Un meeple dorado con un signo de interrogación">
                    <div class="spot" />
                    <div class="mp wake">
                      <div class="bob">
                        <Meeple fill={DEFAULT_COLOR.hex} ink={DEFAULT_COLOR.ink} mood="wow" />
                      </div>
                    </div>
                    <span class="qmark" aria-hidden="true">?</span>
                    <div class="shadow" />
                  </div>
                  <h1 class="h1 rise d1">
                    ¿QUÉ <em>MEEPLE</em>
                    <br />
                    ERES?
                  </h1>
                  {ch && s.challenger ? (
                    <div class="bubble rise d2">
                      Te retaron: alguien salió <strong>Meeple {ch.label}</strong>, {RESULTS[s.challenger].title.toLowerCase()}. ¿Y tú?
                    </div>
                  ) : (
                    <div class="bubble rise d2">Seis preguntas rápidas y te digo qué meeple eres… y lo que haces en la mesa de juego.</div>
                  )}
                  <div class="actions rise d3">
                    <button class="btn" onClick={() => this.start()}>
                      ¡Descúbrelo!
                    </button>
                    <p class="fine" style={{ margin: '4px auto 0' }}>
                      Un juego de <strong>Meeplo</strong> · sin registro, sin datos personales
                    </p>
                  </div>
                </section>
              )}

              {/* 2 · PREGUNTAS */}
              {QUESTIONS.map((qq, qi) =>
                is(QUESTION_SCREENS[qi]) ? (
                  <section key={qi} class="scr" aria-label={qq.q}>
                    <div class="stage xs" role="img" aria-label="Meeple dorado pensando">
                      <div class="spot" />
                      <div class={jumpCls} key={'q' + s.bounce}>
                        <div class="bob">
                          <Meeple fill={DEFAULT_COLOR.hex} ink={DEFAULT_COLOR.ink} mood={s.answers[qi] != null ? 'joy' : 'wow'} />
                        </div>
                      </div>
                      <div class="shadow" />
                    </div>
                    {qq.lead && <div class="bubble lead rise d1">{qq.lead}</div>}
                    <p class="qn">
                      {qq.lead ? 'Última pregunta' : 'Pregunta ' + (qi + 1) + ' de ' + QUESTIONS.length}
                    </p>
                    <h2 class="h2">{qq.q}</h2>
                    <div class="opts" role="group" aria-label={qq.q}>
                      {qq.options.map((o, ai) => (
                        <button key={ai} class={s.answers[qi] === ai ? 'choice opt is-sel' : 'choice opt'} aria-pressed={s.answers[qi] === ai} onClick={() => this.answer(qi, ai)}>
                          <span class="choice-ic emo" aria-hidden="true">
                            {o.emoji}
                          </span>
                          <span class="choice-t">{o.text}</span>
                        </button>
                      ))}
                    </div>
                  </section>
                ) : null,
              )}

              {/* 3 · REVELANDO */}
              {is('revelando') && (
                <section class="scr" aria-label="Descubriendo tu meeple" aria-live="polite">
                  <div class="stage" role="img" aria-label="Un meeple cambiando de color" style={{ marginTop: '40px' }}>
                    <div class="spot" />
                    <div class="mp shake">
                      <Meeple fill={spinC.hex} ink={spinC.ink} mood="wow" />
                    </div>
                    <div class="shadow" />
                  </div>
                  <h2 class="h2 rise d1">Pintándote…</h2>
                  <p class="p rise d2">Revisando tus respuestas (y tus berrinches en el UNO).</p>
                </section>
              )}

              {/* 4 · RESULTADO */}
              {is('resultado') && res && (
                <section class="scr" aria-label={'Eres Meeple ' + c.label}>
                  <div class="confetti" aria-hidden="true">
                    {CONFETTI.map((cf, i) => (
                      <span key={i} style={{ left: cf.left + '%', animationDelay: cf.delay + 'ms', background: cf.color }} />
                    ))}
                  </div>
                  <div class="stage" role="img" aria-label={cAlt}>
                    <div class="spot" />
                    <div class={jumpCls} key={'r' + s.bounce}>
                      <div class="bob">
                        <Meeple fill={c.hex} ink={c.ink} mood="joy" id={c.id} />
                      </div>
                    </div>
                    <div class="shadow" />
                  </div>
                  <p class="qn rise d1">Eres</p>
                  <h1 class="h1 rise d1">
                    MEEPLE{' '}
                    <span class="res-name" style={{ background: c.hex, color: c.ink }}>
                      {c.label.toUpperCase()}
                    </span>
                  </h1>
                  <p class="res-title rise d2">{res.title}</p>
                  <ul class="lines">
                    {res.lines.map((l, i) => (
                      <li key={i} class={'rise d' + (i + 2)}>
                        <i style={{ background: c.hex }} aria-hidden="true" />
                        {l}
                      </li>
                    ))}
                  </ul>
                  <div class="actions flow">
                    <button class="btn" onClick={() => { this.track('share_opened'); this.go('compartir'); }}>
                      <ShareIcon />
                      Compártelo en tu historia
                    </button>
                    <button class="btn cream" onClick={() => this.challenge()}>
                      Reta a tus amigos
                    </button>
                    <div class="foot">
                      <a class="linkbtn" href={manualHref} target="_blank" rel="noopener noreferrer" onClick={() => this.track('manual_opened', { color: s.color })}>
                        Conoce más de tu meeple
                      </a>
                      <button class="linkbtn" onClick={() => this.go('meeplo')}>
                        Conocer Meeplo
                      </button>
                      <button class="linkbtn" onClick={() => this.restart()}>
                        Volver a jugar
                      </button>
                    </div>
                  </div>
                </section>
              )}

              {/* 5 · COMPARTIR */}
              {is('compartir') && (
                <section class="scr" aria-label="Compartir en historias">
                  <h2 class="h2">Presume qué meeple eres</h2>
                  <div class="story">
                    {s.storyUrl ? <img src={s.storyUrl} alt={'Vista previa de la historia: soy Meeple ' + c.label} /> : <span class="fine">Preparando tu historia…</span>}
                  </div>
                  <div class="steps">
                    <div class="stp">
                      <b>1</b>Guarda o comparte la imagen
                    </div>
                    <div class="stp">
                      <b>2</b>Súbela a tus Historias
                    </div>
                    <div class="stp">
                      <b>3</b>Menciona a {CONFIG.igHandle}
                    </div>
                  </div>
                  <div class="actions">
                    <button class="btn" onClick={() => this.shareStory()}>
                      <ShareIcon />
                      Compartir historia
                    </button>
                    <div class="grid2">
                      <button class="btn ghost" style={{ fontSize: '16px' }} onClick={() => this.download()}>
                        Descargar
                      </button>
                      <button class="btn ghost" style={{ fontSize: '16px' }} onClick={() => this.copyHandle()}>
                        Copiar {CONFIG.igHandle}
                      </button>
                    </div>
                    <button class="linkbtn" onClick={() => this.go('meeplo')}>
                      Conocer Meeplo
                    </button>
                  </div>
                </section>
              )}

              {/* 6 · CONOCER MEEPLO */}
              {is('meeplo') && (
                <section class="scr" aria-label="Conoce Meeplo">
                  <div class="duo" role="img" aria-label={cAlt + ' junto a una caja de juego'}>
                    <div style={{ width: '96px' }}>
                      <div class="bob">
                        <Meeple fill={c.hex} ink={c.ink} mood="joy" id={c.id} />
                      </div>
                    </div>
                    <svg width="104" height="88" viewBox="0 0 120 100" aria-hidden="true">
                      <path d="M10 38 L60 22 L110 38 L60 54 Z" fill="#FFC62E" stroke="#2A0A3D" stroke-width="3" stroke-linejoin="round" />
                      <path d="M10 38 L10 76 L60 94 L60 54 Z" fill="#6A24A3" stroke="#2A0A3D" stroke-width="3" stroke-linejoin="round" />
                      <path d="M110 38 L110 76 L60 94 L60 54 Z" fill="#4A0D6B" stroke="#2A0A3D" stroke-width="3" stroke-linejoin="round" />
                      <path d="M22 52 L48 61" stroke="#FFF3E3" stroke-width="4" stroke-linecap="round" />
                      <circle cx="85" cy="64" r="6" fill="#FFC62E" />
                    </svg>
                  </div>
                  <div class="bubble rise d1">¡Ya sabes qué meeple eres!</div>
                  <p class="p rise d2">Ahora falta lo mejor: tus próximas partidas.</p>
                  <h1 class="h1 rise d3" style={{ fontSize: '36px', marginTop: '8px' }}>
                    DALE UNA <em>SEGUNDA VIDA</em> A TUS JUEGOS
                  </h1>
                  <p class="p rise d3">Meeplo es una aplicación donde puedes comprar y vender juegos de mesa directamente con otros jugadores.</p>
                  <h2 class="h2" style={{ marginTop: '8px' }}>
                    ¿Buscamos uno juntos?
                  </h2>
                  <div class="actions" style={{ marginTop: 0 }}>
                    <button class="btn" onClick={() => this.open('find')}>
                      Quiero encontrar juegos
                    </button>
                    <button class="btn cream" onClick={() => this.toResult()}>
                      Ver mi resultado
                    </button>
                    <div class="stores" style={{ marginTop: '12px' }}>
                      <button class="store" onClick={() => this.open('ios')} aria-label="Descargar en el App Store">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.6-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9s-1.9-.9-3.2-.8c-1.6 0-3.1 1-4 2.4-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8s1.9.8 3.2.8c1.3 0 2.1-1.2 2.9-2.4.9-1.4 1.3-2.7 1.3-2.8 0 0-2.4-1-2.4-4zM14 5.4c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1 .1 2.1-.6 2.8-1.4z" />
                        </svg>
                        <span>
                          <small>Descárgala en el</small>
                          <b>App Store</b>
                        </span>
                      </button>
                      {CONFIG.showPlay && CONFIG.playStoreUrl && (
                        <button class="store" onClick={() => this.open('android')} aria-label="Disponible en Google Play">
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M4 2.5v19l10-9.5L4 2.5zm11.5 8L6.6 1.9l11 6.3-2.1 2.3zm0 3l2.1 2.3-11 6.3 8.9-8.6zm3.4-4.3l2.6 1.5c.7.4.7 1.2 0 1.6l-2.6 1.5-2.3-2.3 2.3-2.3z" />
                          </svg>
                          <span>
                            <small>Disponible en</small>
                            <b>Google Play</b>
                          </span>
                        </button>
                      )}
                    </div>
                    <div class="foot" style={{ marginTop: '2px' }}>
                      <a class="linkbtn" href={CONFIG.siteUrl} target="_blank" rel="noopener noreferrer" onClick={() => this.track('site_click')}>
                        meeplo.com.mx
                      </a>
                      <a class="linkbtn" href={CONFIG.igUrl} target="_blank" rel="noopener noreferrer" onClick={() => this.track('instagram_click')}>
                        Instagram {CONFIG.igHandle}
                      </a>
                    </div>
                    <p class="note">Meeplo no gestiona pagos ni envíos: hablas directo con quien compra o vende y se ponen de acuerdo.</p>
                    <div class="foot">
                      <button class="linkbtn" onClick={() => this.restart()}>
                        Volver a jugar
                      </button>
                    </div>
                  </div>
                </section>
              )}
            </div>

            {previewOpen && s.preview && (
              <div class="ov" role="dialog" aria-modal="true" aria-label="Tu imagen">
                <div class="ov-card">
                  <img src={s.preview.url} alt={s.preview.alt} />
                  <p class="p" style={{ fontSize: '15px' }}>
                    ¿No se descargó? Mantén presionada la imagen y elige «Guardar imagen».
                  </p>
                  <button class="btn" onClick={() => this.setState({ preview: null })}>
                    Listo
                  </button>
                </div>
              </div>
            )}

            {s.toast && (
              <div class="toast" role="status">
                {s.toast}
              </div>
            )}
          </main>
        </div>
      </div>
    );
  }
}
