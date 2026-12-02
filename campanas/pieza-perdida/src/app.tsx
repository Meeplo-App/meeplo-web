import { Component } from 'preact';
import { CONFIG } from './config';
import {
  COLORS,
  DEFAULT_COLOR,
  CONFETTI,
  DEMO,
  DOTS,
  GENRES,
  GIFT_DOTS,
  GIFT_STEP_OF,
  MEEPLE_PATH,
  NAME_POOL,
  PERSIST,
  SCREENS,
  STEP_OF,
} from './data';
import { drawCert, drawGift, drawStory, dateShort, folio } from './canvas';
import { buildGiftUrl, readGiftFromUrl } from './gift';
import { Meeple } from './components/Meeple';
import type { AnalyticsEvent, ColorDef, GenreDef, ImageKind, Screen, State } from './types';

// ---- Ícono de marca (cuadro ciruela + mascota dorada saludando) ----
// El wordmark «Meeplo» lo pone el contenedor .logo; su color viene del CSS del padre.
function BrandLogo({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <rect x="1.5" y="1.5" width="97" height="97" rx="24" fill="#3B0F45" stroke="rgba(255,255,255,0.22)" stroke-width="3" />
      <path d={MEEPLE_PATH} fill="#F2C46D" transform="translate(16 15) scale(0.7)" />
    </svg>
  );
}

function DecoMeeple({ style }: { style: Record<string, string> }) {
  return (
    <svg class="deco" style={style} viewBox="0 0 100 100" aria-hidden="true">
      <path d={MEEPLE_PATH} fill="none" stroke="#FFFFFF" stroke-width="3" />
    </svg>
  );
}

export class App extends Component<{ showDemoBadge?: boolean }, State> {
  blobs: Partial<Record<ImageKind, Blob>> = {};
  toastTimer: ReturnType<typeof setTimeout> | null = null;
  raf: number | null = null;
  ac: AudioContext | null = null;
  scrollEl: HTMLElement | null = null;
  fontsReady: Promise<unknown> = Promise.resolve();

  constructor(props: { showDemoBadge?: boolean }) {
    super(props);
    this.state = this.fresh();
  }

  fresh(keep?: Partial<State>): State {
    const base: State = {
      screen: 'intro',
      hist: [],
      color: null,
      genre: null,
      genreSkipped: false,
      choice: null,
      name: '',
      nameDraft: '',
      nameErr: '',
      named: false,
      de: '',
      para: '',
      dedic: '',
      giftFrom: null,
      pid: null,
      registered: false,
      adoptedAt: null,
      doneAdopt: false,
      doneGift: false,
      countShown: 0,
      sound: false,
      toast: '',
      events: [],
      showEvents: false,
      certUrl: '',
      storyUrl: '',
      giftUrl: '',
      preview: null,
      suggest: [],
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
    try {
      const q = new URLSearchParams(window.location.search);
      source = q.get('src') || q.get('utm_source') || source;
    } catch {
      /* sin query */
    }
    const pid = saved.pid || this.makeId();
    // ¿El enlace trae un regalo? Entonces arrancamos el flujo de recepción.
    const gift = readGiftFromUrl();
    let next: State;
    if (gift) {
      // Nueva aventura para quien recibe: conserva identidad local, reinicia el recorrido.
      next = this.fresh({
        pid,
        source,
        events: saved.events || [],
        registered: saved.registered || false,
        doneAdopt: saved.doneAdopt || false,
        doneGift: saved.doneGift || false,
        sound: saved.sound || false,
        giftFrom: gift,
        color: gift.color || null,
        choice: 'adopt',
        screen: 'recibido',
      });
      // Limpiamos el hash para que al recargar retome desde localStorage (sin re-disparar).
      try {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch {
        /* */
      }
    } else {
      next = Object.assign({}, saved, { pid, source }) as State;
      if (!SCREENS.includes(next.screen)) next.screen = 'intro';
    }
    this.setState(next, () => {
      let firstVisit = true;
      try {
        firstVisit = !window.sessionStorage.getItem('meeplo-visit');
        window.sessionStorage.setItem('meeplo-visit', '1');
      } catch {
        /* sin sessionStorage */
      }
      if (gift) {
        if (firstVisit) this.track('gift_received', { color: gift.color || null });
      } else if (firstVisit) {
        this.track('qr_visit', { resumed: saved.screen && saved.screen !== 'intro' ? saved.screen : null });
      }
      this.onEnter(this.state.screen);
    });
    this.fontsReady =
      document.fonts && document.fonts.load
        ? Promise.all([
            document.fonts.load('800 80px "Baloo 2"'),
            document.fonts.load('700 80px "Caveat"'),
            document.fonts.load('800 40px "Nunito"'),
            document.fonts.load('italic 700 40px "Nunito"'),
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
    if (this.raf) cancelAnimationFrame(this.raf);
    if (this.toastTimer) clearTimeout(this.toastTimer);
  }

  makeId(): string {
    try {
      if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID();
    } catch {
      /* */
    }
    return 'p-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }
  col(): ColorDef {
    return COLORS.find((x) => x.id === this.state.color) || DEFAULT_COLOR;
  }
  genre(): GenreDef | null {
    return GENRES.find((x) => x.id === this.state.genre) || null;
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
    this.setState((s) => {
      const h = s.hist.slice();
      const prev = h.pop() || 'intro';
      return { hist: h, screen: prev, preview: null };
    });
  }

  // Tras obtener el recuerdo (descargar/compartir), empujamos a «Conocer Meeplo»
  // para reforzar la descarga de la app. No limpia el preview (el overlay de guardado
  // sigue encima; al cerrarlo se revela la pantalla de la app).
  toMeeplo() {
    if (this.state.screen === 'meeplo') return;
    this.setState((s) => ({ hist: s.hist.concat([s.screen]), screen: 'meeplo' }));
  }

  onEnter(screen: Screen) {
    if (screen === 'intro') this.track('screen_intro');
    if (screen === 'comunidad') this.enterCommunity();
    if (screen === 'nombre') {
      if (!this.state.suggest.length) this.reroll();
      // Al regresar con un nombre ya puesto, mostramos el formulario editable (con el
      // nombre cargado) en vez de la celebración, para poder cambiarlo. La celebración
      // solo aparece justo tras confirmar (ahí no se vuelve a entrar a la pantalla).
      if (this.state.named && this.state.name) this.setState({ named: false, nameDraft: this.state.name });
    }
    if (screen === 'certificado') {
      this.gen('cert');
      this.gen('story');
    }
    if (screen === 'tarjeta') {
      this.gen('gift');
      this.gen('story');
    }
    if (screen === 'compartir') this.gen('story');
    if (screen === 'meeplo') this.track('meeplo_viewed');
  }

  totals(s: State) {
    const counts: Record<string, number> = Object.assign({}, DEMO.colors);
    if (s.registered && s.color && counts[s.color] != null) counts[s.color] += 1;
    const total = Object.keys(counts).reduce((a, k) => a + counts[k], 0);
    return { counts, total, adopt: DEMO.adopt + (s.doneAdopt ? 1 : 0), gift: DEMO.gift + (s.doneGift ? 1 : 0) };
  }

  enterCommunity() {
    const first = !this.state.registered;
    const after = () => {
      const target = this.totals(this.state).total;
      if (this.reduced()) {
        this.setState({ countShown: target });
        return;
      }
      if (this.raf) cancelAnimationFrame(this.raf);
      const t0 = performance.now();
      const dur = 1400;
      const step = (t: number) => {
        const k = Math.min(1, (t - t0) / dur);
        const e = 1 - Math.pow(1 - k, 3);
        this.setState({ countShown: Math.round(target * e) });
        if (k < 1) this.raf = requestAnimationFrame(step);
      };
      this.raf = requestAnimationFrame(step);
    };
    if (first) {
      this.setState({ registered: true }, after);
      this.track('participation_registered', { color: this.state.color });
      this.remote('POST', '/api/participations', {
        pid: this.state.pid,
        color: this.state.color,
        genre: this.state.genre,
        source: this.state.source,
        campaign: CONFIG.campaign,
      });
    } else {
      after();
    }
  }

  // ---------- acciones ----------
  pickColor(id: string) {
    this.setState((s) => ({ color: id, bounce: s.bounce + 1 }));
    this.blip('up');
    this.track('color_selected', { color: id });
  }
  choose(kind: 'adopt' | 'gift') {
    this.setState({ choice: kind });
    this.track('decision_made', { decision: kind });
    this.go(kind === 'adopt' ? 'nombre' : 'regalo');
  }

  reroll() {
    const c = this.col();
    const pool = NAME_POOL.slice().sort(() => Math.random() - 0.5);
    const picks: string[] = [];
    if (c.nick) picks.push(c.nick);
    pool.forEach((n) => {
      if (picks.length < 3 && !picks.includes(n)) picks.push(n);
    });
    this.setState({ suggest: picks.sort(() => Math.random() - 0.5) });
  }
  cleanName(v: string): string {
    return String(v || '').replace(/\s+/g, ' ').replace(/^\s/, '');
  }
  validName(v: string): string {
    const t = v.trim();
    if (t.length < 2) return 'Necesito un nombre de al menos 2 letras.';
    if (t.length > 18) return 'Uy, es muy largo. Máximo 18 caracteres.';
    if (!/^[A-Za-zÀ-ÖØ-öø-ÿÑñ0-9 .'\-]+$/.test(t)) return 'Usa solo letras, números, espacios, puntos o guiones.';
    return '';
  }
  submitName(e?: Event) {
    if (e && e.preventDefault) e.preventDefault();
    const v = this.state.nameDraft.trim();
    const err = this.validName(v);
    if (err) {
      this.setState({ nameErr: err });
      this.blip('down');
      return;
    }
    this.setState((s) => ({
      name: v,
      named: true,
      nameErr: '',
      adoptedAt: new Date().toISOString(),
      doneAdopt: true,
      bounce: s.bounce + 1,
      certUrl: '',
      storyUrl: '',
    }));
    this.blip('win');
    this.track('adoption_completed', { color: this.state.color, nameLength: v.length });
    this.remote('POST', '/api/events', { name: 'adoption_completed', pid: this.state.pid, color: this.state.color });
  }
  submitGift(e?: Event) {
    if (e && e.preventDefault) e.preventDefault();
    this.setState({
      doneGift: true,
      giftUrl: '',
      storyUrl: '',
      adoptedAt: this.state.adoptedAt || new Date().toISOString(),
    });
    this.track('gift_prepared', { hasRecipient: !!this.state.para.trim(), hasDedication: !!this.state.dedic.trim(), hasSender: !!this.state.de.trim() });
    this.remote('POST', '/api/events', { name: 'gift_prepared', pid: this.state.pid, color: this.state.color });
    this.go('tarjeta');
  }

  // ---------- regalo por enlace ----------
  giftUrl(): string {
    return buildGiftUrl({ color: this.state.color || '', de: this.state.de.trim(), para: this.state.para.trim(), dedic: this.state.dedic.trim() });
  }
  async sendGift() {
    const url = this.giftUrl();
    const quien = this.state.para.trim() ? this.state.para.trim() : 'ti';
    const text = '¡Te tengo un regalo! 🎁 Lo encontré pensando en ' + quien + '. Ábrelo aquí:';
    this.track('gift_link_shared', { hasRecipient: !!this.state.para.trim() });
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Un regalo de Meeplo', text, url });
        this.track('gift_link_share_completed');
        this.toMeeplo();
        return;
      }
    } catch (e) {
      if (e && (e as Error).name === 'AbortError') {
        this.track('gift_link_share_cancelled');
        return;
      }
    }
    // Sin Web Share: copiamos el enlace al portapapeles.
    this.copyGiftLink(true);
  }
  async copyGiftLink(fromShare?: boolean) {
    const url = this.giftUrl();
    try {
      await navigator.clipboard.writeText(url);
      this.toast(fromShare ? 'Copié el enlace de tu regalo. Pégalo donde quieras enviarlo.' : 'Enlace copiado. Pégalo donde quieras enviarlo.');
    } catch {
      this.toast('Copia este enlace para enviar tu regalo: ' + url);
    }
    this.track('gift_link_copied');
  }
  // Quien recibe abre su regalo → le pone nombre (lo adopta).
  openGift() {
    this.track('gift_open');
    this.go('nombre');
  }

  // ---------- imágenes PNG ----------
  async gen(kind: ImageKind): Promise<string> {
    try {
      await this.fontsReady;
    } catch {
      /* fuentes del sistema */
    }
    const s = this.state;
    const c = this.col();
    const isStory = kind === 'story';
    const W = 1080;
    const H = isStory ? 1920 : 1350;
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const ctx = cv.getContext('2d')!;
    if (kind === 'cert') drawCert(ctx, W, H, s, c);
    if (kind === 'gift') drawGift(ctx, W, H, s, c);
    if (isStory) drawStory(ctx, W, H, s, c);
    const url = cv.toDataURL('image/png');
    cv.toBlob((b) => {
      if (b) this.blobs[kind] = b;
    }, 'image/png');
    this.setState({ [kind + 'Url']: url } as unknown as Pick<State, keyof State>);
    return url;
  }

  fname(kind: ImageKind): string {
    const base =
      (this.state.name || this.state.para || 'meeple')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'meeple';
    return 'meeplo-' + ({ cert: 'certificado', gift: 'regalo', story: 'historia' } as const)[kind] + '-' + base + '.png';
  }

  async download(kind: ImageKind) {
    let url = this.state[(kind + 'Url') as keyof State] as string;
    if (!url) url = await this.gen(kind);
    try {
      const a = document.createElement('a');
      a.href = url;
      a.download = this.fname(kind);
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      /* descarga bloqueada */
    }
    this.setState({
      preview: { url, alt: kind === 'story' ? 'Historia para Instagram' : kind === 'cert' ? 'Certificado de adopción' : 'Tarjeta de regalo' },
    });
    this.track(({ cert: 'certificate_downloaded', gift: 'gift_card_downloaded', story: 'story_downloaded' } as const)[kind]);
    this.toMeeplo();
  }

  async shareStory() {
    this.track('share_attempt', { kind: this.state.choice === 'gift' ? 'gift' : 'adopt' });
    const blob = this.blobs.story;
    try {
      if (blob && typeof File !== 'undefined' && navigator.canShare) {
        const file = new File([blob], this.fname('story'), { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: 'Meeplo', text: '¿Ya encontraste el tuyo? ' + CONFIG.igHandle });
          this.track('share_completed');
          this.toMeeplo();
          return;
        }
      }
    } catch (e) {
      if (e && (e as Error).name === 'AbortError') {
        this.track('share_cancelled');
        return;
      }
    }
    this.track('share_unsupported');
    this.toast('Tu navegador no permite compartir imágenes desde aquí. Te la dejo lista para guardarla.');
    this.download('story');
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

  open(kind: 'find' | 'sell' | 'ios' | 'android') {
    const g = this.state.genre || '';
    const map: Record<string, string> = { find: CONFIG.findUrl, sell: CONFIG.sellUrl, ios: CONFIG.appStoreUrl, android: CONFIG.playStoreUrl };
    const labels: Record<string, string> = {
      find: 'la búsqueda de juegos en Meeplo',
      sell: 'el flujo para publicar un juego',
      ios: 'Meeplo en el App Store',
      android: 'Meeplo en Google Play',
    };
    this.track(kind === 'ios' || kind === 'android' ? 'store_click' : 'meeplo_click', { target: kind, genre: g || null });
    // Sin Universal Links aún: «encontrar/vender» caen al sitio web (que promueve la descarga).
    const fallback = kind === 'find' || kind === 'sell' ? CONFIG.siteUrl : '';
    const url = ((map[kind] || fallback) || '').replace('{genre}', encodeURIComponent(g));
    if (url) {
      // Todos los enlaces externos (tiendas y buscar/vender) abren en pestaña nueva
      // para no perder la experiencia.
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
    this.toast('Prototipo: aquí se abriría ' + labels[kind] + '. El enlace se configura en CONFIG.');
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
  remote(method: string, path: string, body: unknown) {
    if (!CONFIG.apiBase) return;
    try {
      fetch(CONFIG.apiBase + path, { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), keepalive: true }).catch(() => null);
    } catch {
      /* */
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
    const keep: Partial<State> = {
      pid: this.state.pid,
      registered: this.state.registered,
      events: this.state.events,
      sound: this.state.sound,
      source: this.state.source,
      doneAdopt: this.state.doneAdopt,
      doneGift: this.state.doneGift,
    };
    this.blobs = {};
    this.setState(this.fresh(keep));
    this.track('experience_restart');
  }

  render() {
    const s = this.state;
    const c = this.col();
    const is = (k: Screen) => s.screen === k;
    const st = this.totals(s);
    const max = Math.max.apply(null, Object.keys(st.counts).map((k) => st.counts[k]));
    const bars = COLORS.map((x) => ({
      hex: x.hex,
      plural: x.plural,
      n: st.counts[x.id],
      pct: Math.max(4, Math.round((st.counts[x.id] / max) * 100)),
      cls: x.id === s.color ? 'bar mine' : 'bar',
    })).sort((a, b) => b.n - a.n);
    const step = s.giftFrom ? GIFT_STEP_OF[s.screen] ?? 0 : STEP_OF[s.screen] || 0;
    const dotTotal = s.giftFrom ? GIFT_DOTS : DOTS;
    const moodColor = s.color ? 'joy' : 'wow';
    const jumpCls = s.bounce % 2 ? 'mp jumpA' : 'mp jumpB';
    const canBack = s.hist.length > 0 && s.screen !== 'intro';
    const cAlt = s.color ? 'Meeple de color ' + c.label.toLowerCase() : 'Meeple sonriente';
    const showDemo = !CONFIG.apiBase && this.props.showDemoBadge !== false;
    const manualHref = import.meta.env.BASE_URL + 'manual/' + (s.color ? '?c=' + encodeURIComponent(s.color) : '');
    const previewOpen = !!(s.preview && s.preview.url);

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
              La pieza<br />
              <em>perdida</em>
            </h2>
            <p class="a-p">Una pequeña pieza, una gran historia de juegos. Adóptala o regálala, y descubre dónde siguen las partidas.</p>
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
              <span>Se disfruta mejor desde el teléfono: escanea el código de tu caja.</span>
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
              {Array.from({ length: dotTotal }, (_, i) => i + 1).map((i) => (
                <span key={i} class={i <= step ? 'dot on' : 'dot'} />
              ))}
            </div>
            <div class="scroll" ref={(el) => { this.scrollEl = el as HTMLElement; }}>
              {/* 1 · INTRO */}
              {is('intro') && (
                <section class="scr" aria-label="Me encontraste">
                  <div class="stage" role="img" aria-label="Un meeple sonriente que acaba de despertar">
                    <div class="spot" />
                    <div class="mp wake">
                      <div class="bob">
                        <Meeple fill={c.hex} ink={c.ink} mood="joy" />
                      </div>
                    </div>
                    <div class="shadow" />
                  </div>
                  <h1 class="h1 rise d1">
                    ¡ME
                    <br />
                    <em>ENCONTRASTE!</em>
                  </h1>
                  <p class="p rise d2">Pensé que me había perdido para siempre.</p>
                  <div class="bubble rise d3">¿Me ayudas a encontrar mi lugar?</div>
                  <div class="actions rise d4">
                    <button class="btn" onClick={() => { this.track('experience_start'); this.go('color'); }}>
                      ¡Claro que sí!
                    </button>
                    <p class="fine" style={{ margin: '4px auto 0' }}>
                      Una experiencia de <strong>Meeplo</strong> · sin registro, sin datos personales
                    </p>
                  </div>
                </section>
              )}

              {/* 1b · RECIBIDO (quien abre un regalo) */}
              {is('recibido') && s.giftFrom && (
                <section class="scr" aria-label="Tienes un regalo">
                  <div class="stage" role="img" aria-label={cAlt}>
                    <div class="spot" />
                    <div class="mp wake">
                      <div class="bob">
                        <Meeple fill={c.hex} ink={c.ink} mood="joy" />
                      </div>
                    </div>
                    <div class="shadow" />
                  </div>
                  <p class="fine rise d1" style={{ fontSize: '15px' }}>
                    {s.giftFrom.para.trim() ? '¡Hola, ' + s.giftFrom.para.trim() + '!' : '¡Hola!'}
                  </p>
                  <h1 class="h1 rise d1">
                    TIENES UN <em>REGALO</em>
                  </h1>
                  <div class="bubble rise d2">
                    ¡Hola! Soy un meeplo: una de esas piecitas de madera de los juegos de mesa. {(s.giftFrom.de.trim() || 'Alguien') + ' me encontró perdido y quiere regalarme a ti.'}
                  </div>
                  <p class="fine rise d2">Soy de verdad: pronto me vas a tener en tus manos. Ábreme para darme un nombre.</p>
                  {s.giftFrom.dedic.trim() && <div class="bubble rise d3">«{s.giftFrom.dedic.trim()}»</div>}
                  <div class="actions rise d4">
                    <button class="btn" onClick={() => this.openGift()}>
                      Abrir mi regalo
                    </button>
                    <p class="fine" style={{ margin: '4px auto 0' }}>
                      Una experiencia de <strong>Meeplo</strong> · sin registro, sin datos personales
                    </p>
                  </div>
                </section>
              )}

              {/* 2 · COLOR */}
              {is('color') && (
                <section class="scr" aria-label="Elige mi color">
                  <div class="stage sm" role="img" aria-label={cAlt}>
                    <div class="spot" />
                    <div class={jumpCls} key={'c' + s.bounce}>
                      <div class="bob">
                        <Meeple fill={c.hex} ink={c.ink} mood={moodColor} />
                      </div>
                    </div>
                    <div class="shadow" />
                  </div>
                  {!s.color ? (
                    <>
                      <h2 class="h2">Primero necesito saber algo… ¿de qué color soy?</h2>
                      <p class="fine">Pista: mírame por la ventanita de la caja.</p>
                    </>
                  ) : (
                    <div class="bubble rise" style={{ marginTop: '4px' }}>
                      ¡Ese soy yo! Soy {c.label.toLowerCase()}.
                    </div>
                  )}
                  <div class="grid5" role="group" aria-label="Colores de meeple">
                    {COLORS.map((x) => (
                      <button
                        key={x.id}
                        class={x.id === s.color ? 'sw is-sel' : 'sw'}
                        onClick={() => this.pickColor(x.id)}
                        aria-pressed={x.id === s.color}
                        aria-label={x.label}
                      >
                        <span class="sw-mp">
                          <Meeple fill={x.hex} ink={x.ink} mood="happy" />
                        </span>
                        <span class="sw-l">{x.label}</span>
                      </button>
                    ))}
                  </div>
                  <div class="actions">
                    <button class="btn" onClick={() => this.go('comunidad')} disabled={!s.color}>
                      Continuar
                    </button>
                  </div>
                </section>
              )}

              {/* 3 · COMUNIDAD */}
              {is('comunidad') && (
                <section class="scr" aria-label="La comunidad de piezas encontradas">
                  <h2 class="h2" style={{ marginTop: '4px' }}>
                    ¡No soy el único que estaba perdido!
                  </h2>
                  <p class="p">Ya somos parte de una comunidad de piezas que encontraron a alguien.</p>
                  <div class="counter" aria-live="polite">
                    <div class="count">{s.countShown}</div>
                    <div class="count-l">meeples reportados como encontrados</div>
                    {showDemo && <span class="badge">Datos de demostración</span>}
                  </div>
                  <div class="minis">
                    <div class="mini">
                      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#FFC62E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
                      </svg>
                      <div>
                        <b>{st.adopt}</b>
                        <br />
                        <span>adopciones</span>
                      </div>
                    </div>
                    <div class="mini">
                      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#FFC62E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <rect x="3" y="8" width="18" height="4" rx="1" />
                        <path d="M12 8v13" />
                        <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
                        <path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5" />
                      </svg>
                      <div>
                        <b>{st.gift}</b>
                        <br />
                        <span>regalos preparados</span>
                      </div>
                    </div>
                  </div>
                  <div class="bars" role="list" aria-label="Meeples por color">
                    {bars.map((b) => (
                      <div key={b.plural} class={b.cls} role="listitem">
                        <i style={{ background: b.hex }} />
                        <span>{b.plural}</span>
                        <div class="track">
                          <div class="fill" style={{ width: b.pct + '%' }} />
                        </div>
                        <b>{b.n}</b>
                      </div>
                    ))}
                  </div>
                  <p class="fine">
                    Contamos participaciones registradas en esta experiencia. Como todas las cajas comparten el mismo código, no podemos verificar que cada una sea una pieza distinta.
                  </p>
                  <div class="actions">
                    <button class="btn" onClick={() => this.go('decision')}>
                      ¿Y ahora qué hacemos?
                    </button>
                  </div>
                </section>
              )}

              {/* 4 · DECISIÓN */}
              {is('decision') && (
                <section class="scr" aria-label="¿Qué quieres hacer conmigo?">
                  <div class="stage sm" role="img" aria-label={cAlt}>
                    <div class="spot" />
                    <div class="mp">
                      <div class="bob">
                        <Meeple fill={c.hex} ink={c.ink} mood="wow" />
                      </div>
                    </div>
                    <div class="shadow" />
                  </div>
                  <h2 class="h2">Ahora que me encontraste… ¿qué quieres hacer conmigo?</h2>
                  <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '8px' }}>
                    <button class="choice" onClick={() => this.choose('adopt')}>
                      <span class="choice-ic">
                        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
                        </svg>
                      </span>
                      <span>
                        <span class="choice-t">¡Quiero adoptarte!</span>
                        <span class="choice-s">Te quedarás conmigo y tendremos muchas aventuras.</span>
                      </span>
                    </button>
                    <button class="choice" onClick={() => this.choose('gift')}>
                      <span class="choice-ic">
                        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                          <rect x="3" y="8" width="18" height="4" rx="1" />
                          <path d="M12 8v13" />
                          <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
                          <path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5" />
                        </svg>
                      </span>
                      <span>
                        <span class="choice-t">Quiero regalarte</span>
                        <span class="choice-s">Conozco a alguien que podría darte un buen hogar.</span>
                      </span>
                    </button>
                  </div>
                </section>
              )}

              {/* 5A · NOMBRE */}
              {is('nombre') && (
                <section class="scr" aria-label="Ponme nombre">
                  {!s.named ? (
                    <>
                      <div class="stage sm" role="img" aria-label={cAlt}>
                        <div class="spot" />
                        <div class="mp">
                          <div class="bob">
                            <Meeple fill={c.hex} ink={c.ink} mood="happy" />
                          </div>
                        </div>
                        <div class="shadow" />
                      </div>
                      <div class="bubble rise d1">¡Voy a tener un hogar! Pero me falta algo importante…</div>
                      <h1 class="h1 rise d3" style={{ fontSize: '40px' }}>
                        ¡Un <em>nombre!</em>
                      </h1>
                      <form class="form rise d4" onSubmit={(e) => this.submitName(e)}>
                        <label class="lbl" for="mp-name">
                          ¿Cómo quieres llamarme?
                        </label>
                        <input
                          id="mp-name"
                          class="inp"
                          type="text"
                          value={s.nameDraft}
                          onInput={(e) => this.setState({ nameDraft: this.cleanName((e.target as HTMLInputElement).value).slice(0, 18), nameErr: '' })}
                          placeholder="Ej. Capitán Meeple"
                          aria-describedby="mp-name-help"
                        />
                        {s.nameErr && (
                          <p class="err" role="alert">
                            {s.nameErr}
                          </p>
                        )}
                        <div class="row">
                          <span id="mp-name-help" class="fine" style={{ fontSize: '12px' }}>
                            De 2 a 18 letras o números.
                          </span>
                          <span class="fine" style={{ fontSize: '12px' }}>
                            {s.nameDraft.trim().length}/18
                          </span>
                        </div>
                        <div class="chips" aria-label="Sugerencias">
                          {s.suggest.map((n) => (
                            <button key={n} type="button" class="chip" onClick={() => { this.blip(); this.setState({ nameDraft: n, nameErr: '' }); }}>
                              {n}
                            </button>
                          ))}
                          <button type="button" class="chip" onClick={() => { this.blip(); this.reroll(); }} aria-label="Otras sugerencias">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                              <rect x="3" y="3" width="18" height="18" rx="4" />
                              <circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" />
                              <circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" />
                              <circle cx="12" cy="12" r="1.2" fill="currentColor" />
                            </svg>
                            Otras ideas
                          </button>
                        </div>
                        <div class="actions" style={{ paddingTop: '4px' }}>
                          <button class="btn" type="submit">
                            ¡Así te llamarás!
                          </button>
                        </div>
                      </form>
                    </>
                  ) : (
                    <>
                      <div class="confetti" aria-hidden="true">
                        {CONFETTI.map((cf, i) => (
                          <span key={i} style={{ left: cf.left + '%', animationDelay: cf.delay + 'ms', background: cf.color }} />
                        ))}
                      </div>
                      <div class="stage" role="img" aria-label={cAlt} style={{ marginTop: '30px' }}>
                        <div class="spot" />
                        <div class={jumpCls} key={'n' + s.bounce}>
                          <div class="bob">
                            <Meeple fill={c.hex} ink={c.ink} mood="joy" />
                          </div>
                        </div>
                        <div class="shadow" />
                      </div>
                      <h1 class="h1 rise d1">¡Me encanta!</h1>
                      <p class="p rise d2" style={{ fontSize: '20px' }}>
                        Ahora soy <strong style={{ color: '#FFC62E' }}>{s.name}</strong>.
                      </p>
                      <div class="actions rise d3">
                        <button class="btn" onClick={() => this.go('certificado')}>
                          Ver mi certificado
                        </button>
                        <button class="linkbtn" onClick={() => this.setState({ named: false, nameDraft: s.name })}>
                          Cambiar nombre
                        </button>
                      </div>
                    </>
                  )}
                </section>
              )}

              {/* 7 · CERTIFICADO */}
              {is('certificado') && (
                <section class="scr" aria-label="Certificado de adopción">
                  <h2 class="h2" style={{ marginBottom: '8px' }}>
                    ¡Adopción completa!
                  </h2>
                  <div class="cert">
                    <div class="tape" aria-hidden="true" />
                    <div class="cert-in">
                      <p class="cert-k">Certificado de adopción</p>
                      <p class="cert-s">Este documento certifica que</p>
                      <div class="cert-mp" role="img" aria-label={cAlt}>
                        <Meeple fill={c.hex} ink={c.ink} mood="joy" />
                      </div>
                      <p class="cert-name">{s.name}</p>
                      <p class="cert-s strong">ha encontrado un nuevo hogar.</p>
                      <div class="cert-fields">
                        <div class="cf">
                          <span>Fecha</span>
                          <b>{dateShort(s.adoptedAt)}</b>
                        </div>
                        <div class="cf">
                          <span>Color</span>
                          <b>{c.label}</b>
                        </div>
                        <div class="cf">
                          <span>Pieza</span>
                          <b>{folio(s.pid)}</b>
                        </div>
                      </div>
                      <p class="cert-q">«No estaba perdido. Estaba esperando encontrarte».</p>
                      <div class="cert-foot">
                        <div class="logo" style={{ color: '#2A0A3D', fontSize: '18px' }}>
                          <BrandLogo size={24} />
                          Meeplo
                        </div>
                        <span style={{ fontSize: '11px', fontWeight: 800, color: '#6A24A3' }}>LA PIEZA PERDIDA</span>
                        <div class="stamp" aria-hidden="true">
                          <svg width="26" height="26" viewBox="0 0 100 100">
                            <path d={MEEPLE_PATH} fill="none" stroke="currentColor" stroke-width="8" stroke-linejoin="round" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="actions">
                    <button class="btn" onClick={() => { this.track('share_opened'); this.go('compartir'); }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7" />
                        <path d="M16 6l-4-4-4 4" />
                        <path d="M12 2v13" />
                      </svg>
                      Compartir mi adopción
                    </button>
                    <button class="btn ghost" onClick={() => this.download('cert')}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <path d="M7 10l5 5 5-5" />
                        <path d="M12 15V3" />
                      </svg>
                      Descargar certificado
                    </button>
                    <button class="btn cream" onClick={() => this.go('meeplo')}>
                      Conocer Meeplo
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M5 12h14" />
                        <path d="M13 6l6 6-6 6" />
                      </svg>
                    </button>
                  </div>
                </section>
              )}

              {/* 8 · REGALO */}
              {is('regalo') && (
                <section class="scr" aria-label="Prepara tu regalo">
                  <div class="stage xs" role="img" aria-label={cAlt}>
                    <div class="spot" />
                    <div class="mp">
                      <div class="bob">
                        <Meeple fill={c.hex} ink={c.ink} mood="joy" />
                      </div>
                    </div>
                    <div class="shadow" />
                  </div>
                  <h2 class="h2">¡Entonces mi aventura todavía no termina!</h2>
                  <p class="p">¿A quién quieres regalarme?</p>
                  <form class="form" onSubmit={(e) => this.submitGift(e)}>
                    <label class="lbl" for="mp-de">
                      De <small>(opcional)</small>
                    </label>
                    <input
                      id="mp-de"
                      class="inp"
                      type="text"
                      value={s.de}
                      onInput={(e) => this.setState({ de: String((e.target as HTMLInputElement).value).slice(0, 24) })}
                      placeholder="Tu nombre"
                    />
                    <label class="lbl" for="mp-para">
                      Para <small>(opcional)</small>
                    </label>
                    <input
                      id="mp-para"
                      class="inp"
                      type="text"
                      value={s.para}
                      onInput={(e) => this.setState({ para: String((e.target as HTMLInputElement).value).slice(0, 24) })}
                      placeholder="Nombre de quien lo recibe"
                    />
                    <label class="lbl" for="mp-ded">
                      Dedicatoria <small>(opcional)</small>
                    </label>
                    <textarea
                      id="mp-ded"
                      class="inp"
                      value={s.dedic}
                      onInput={(e) => this.setState({ dedic: String((e.target as HTMLTextAreaElement).value).slice(0, 140) })}
                      placeholder="Para que dejemos de decir que algún día tenemos que reunirnos a jugar."
                    />
                    <div class="row">
                      <span class="fine" style={{ fontSize: '12px' }}>
                        Se queda en tu teléfono: no la guardamos.
                      </span>
                      <span class="fine" style={{ fontSize: '12px' }}>
                        {s.dedic.length}/140
                      </span>
                    </div>
                    <div class="actions" style={{ paddingTop: '4px' }}>
                      <button class="btn" type="submit">
                        Preparar mi regalo
                      </button>
                    </div>
                  </form>
                </section>
              )}

              {/* 8b · TARJETA DE REGALO */}
              {is('tarjeta') && (
                <section class="scr" aria-label="Tarjeta de regalo">
                  <h2 class="h2" style={{ marginBottom: '6px' }}>
                    ¡Tu regalo está listo!
                  </h2>
                  <div class="gift">
                    <div class="ribbon" aria-hidden="true" />
                    <p class="gift-k">Un regalo para</p>
                    <p class="gift-to">{s.para.trim() || 'alguien especial'}</p>
                    <div style={{ width: '110px', position: 'relative' }} role="img" aria-label={cAlt}>
                      <Meeple fill={c.hex} ink={c.ink} mood="joy" />
                    </div>
                    <p class="gift-msg">«{s.dedic.trim() || 'Encontré esta pieza y pensé en ti. Ojalá juguemos pronto.'}»</p>
                    <p class="gift-k" style={{ color: '#FFF3E3', letterSpacing: '.4px', textTransform: 'none', fontSize: '13px' }}>
                      Una pieza perdida que encontró su camino hacia ti.
                    </p>
                    <div class="logo" style={{ position: 'relative', fontSize: '18px' }}>
                      <BrandLogo size={24} />
                      Meeplo
                    </div>
                  </div>
                  <p class="fine">Al enviar el enlace, quien lo reciba abrirá su propio regalo, le pondrá nombre y conocerá Meeplo. ¿Entregas la pieza en persona? Esta tarjeta la acompaña.</p>
                  <div class="actions">
                    <button class="btn" onClick={() => this.sendGift()}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7" />
                        <path d="M16 6l-4-4-4 4" />
                        <path d="M12 2v13" />
                      </svg>
                      Enviar regalo
                    </button>
                    <button class="btn ghost" onClick={() => this.copyGiftLink()}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.5 1.5" />
                        <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.5-1.5" />
                      </svg>
                      Copiar enlace
                    </button>
                    <div class="foot">
                      <button class="linkbtn" onClick={() => { this.track('share_opened'); this.go('compartir'); }}>
                        Compartir en historias
                      </button>
                      <button class="linkbtn" onClick={() => this.download('gift')}>
                        Descargar tarjeta
                      </button>
                      <button class="linkbtn" onClick={() => this.go('meeplo')}>
                        Conocer Meeplo
                      </button>
                    </div>
                  </div>
                </section>
              )}

              {/* 9 · COMPARTIR */}
              {is('compartir') && (
                <section class="scr" aria-label="Compartir en historias">
                  <h2 class="h2">{s.choice === 'gift' ? 'Cuéntale al mundo tu regalo' : 'Presume tu adopción'}</h2>
                  <div class="story">
                    {s.storyUrl ? (
                      <img src={s.storyUrl} alt={s.choice === 'gift' ? 'Vista previa de la historia: regalé un Meeplo' : 'Vista previa de la historia: yo adopté un Meeplo, ' + (s.name || '')} />
                    ) : (
                      <span class="fine">Preparando tu historia…</span>
                    )}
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
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7" />
                        <path d="M16 6l-4-4-4 4" />
                        <path d="M12 2v13" />
                      </svg>
                      Compartir historia
                    </button>
                    <div class="grid2">
                      <button class="btn ghost" style={{ fontSize: '16px' }} onClick={() => this.download('story')}>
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

              {/* 10 · CONOCER MEEPLO */}
              {is('meeplo') && (
                <section class="scr" aria-label="Conoce Meeplo">
                  <div class="duo" role="img" aria-label={cAlt + ' junto a una caja de juego'}>
                    <div style={{ width: '96px' }}>
                      <div class="bob">
                        <Meeple fill={c.hex} ink={c.ink} mood="joy" />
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
                  <div class="bubble rise d1">¡Ya encontré mi lugar!</div>
                  <p class="p rise d2">Pero conozco muchos juegos que todavía están buscando uno…</p>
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
                    <button class="btn cream" onClick={() => this.open('sell')}>
                      Tengo juegos para vender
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
                    <div class="foot" style={{ flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                      <a class="linkbtn" href={manualHref} target="_blank" rel="noopener noreferrer" onClick={() => this.track('manual_opened', { color: s.color })}>
                        📖 Cómo cuidar a tu meeplo
                      </a>
                      <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
                        <button class="linkbtn" onClick={() => this.go(s.choice === 'gift' ? (s.doneGift ? 'tarjeta' : 'regalo') : s.named ? 'certificado' : 'nombre')}>
                          {s.choice === 'gift' ? 'Ver mi tarjeta' : 'Ver mi certificado'}
                        </button>
                        <button class="linkbtn" onClick={() => this.restart()}>
                          Empezar de nuevo
                        </button>
                      </div>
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
