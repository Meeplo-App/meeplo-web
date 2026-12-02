// Cloudflare Worker para la campaña «La pieza perdida» (FASE 2, desacoplado).
//
// Endpoints:
//   POST /api/participations  { pid, color, source, campaign }  -> 200 idempotente por pid
//   POST /api/events          { pid, name, at, ... }            -> 200 (sendBeacon)
//   GET  /api/stats           -> { total, colors: {...}, adopt, gift }   (cache 15-30 s)
//
// El contador vive en un Durable Object (consistencia fuerte; evita carreras).
// NO está activo por defecto: la SPA corre en modo demo mientras CONFIG.apiBase esté vacío.
// Nunca se reciben nombres de destinatario ni dedicatorias (ver SPEC §8).

export interface Env {
  COUNTER: DurableObjectNamespace;
}

const COLORS = ['rojo', 'naranja', 'amarillo', 'verde', 'azul', 'morado', 'rosa', 'blanco', 'gris', 'negro', 'cafe', 'celeste', 'fucsia', 'mantequilla'];

const CORS: Record<string, string> = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'content-type',
  'access-control-max-age': '86400',
};

function json(data: unknown, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: { 'content-type': 'application/json; charset=utf-8', ...CORS, ...(init.headers || {}) },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });

    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return json({ error: 'not found' }, { status: 404 });

    // Un único Durable Object global mantiene el contador consistente.
    const id = env.COUNTER.idFromName('global');
    const stub = env.COUNTER.get(id);
    return stub.fetch(request);
  },
};

interface CounterState {
  colors: Record<string, number>;
  adopt: number;
  gift: number;
  pids: Record<string, 1>; // participaciones ya contadas (dedupe por pid)
  done: Record<string, 1>; // adopt/gift ya contados (dedupe por pid+name)
}

export class Counter {
  state: DurableObjectState;
  data!: CounterState;
  loaded = false;

  constructor(state: DurableObjectState) {
    this.state = state;
  }

  async load() {
    if (this.loaded) return;
    await this.state.blockConcurrencyWhile(async () => {
      const stored = (await this.state.storage.get<CounterState>('data')) || null;
      this.data = stored || { colors: {}, adopt: 0, gift: 0, pids: {}, done: {} };
      for (const c of COLORS) if (this.data.colors[c] == null) this.data.colors[c] = 0;
      this.loaded = true;
    });
  }

  async save() {
    await this.state.storage.put('data', this.data);
  }

  async fetch(request: Request): Promise<Response> {
    await this.load();
    const url = new URL(request.url);

    if (url.pathname === '/api/stats' && request.method === 'GET') {
      const total = COLORS.reduce((a, c) => a + (this.data.colors[c] || 0), 0);
      return json(
        { total, colors: this.data.colors, adopt: this.data.adopt, gift: this.data.gift },
        { headers: { 'cache-control': 'public, max-age=20' } },
      );
    }

    if (url.pathname === '/api/participations' && request.method === 'POST') {
      const body = await safeJson(request);
      const pid = typeof body.pid === 'string' ? body.pid : '';
      const color = typeof body.color === 'string' ? body.color : '';
      if (!pid) return json({ error: 'pid requerido' }, { status: 400 });
      // Idempotente: una participación por pid (evita duplicados del mismo dispositivo).
      if (!this.data.pids[pid]) {
        this.data.pids[pid] = 1;
        if (COLORS.includes(color)) this.data.colors[color] = (this.data.colors[color] || 0) + 1;
        await this.save();
      }
      return json({ ok: true });
    }

    if (url.pathname === '/api/events' && request.method === 'POST') {
      const body = await safeJson(request);
      const pid = typeof body.pid === 'string' ? body.pid : '';
      const name = typeof body.name === 'string' ? body.name : '';
      // Solo contabilizamos los hitos de conversión, deduplicados por pid+evento.
      if (pid && (name === 'adoption_completed' || name === 'gift_prepared')) {
        const key = pid + ':' + name;
        if (!this.data.done[key]) {
          this.data.done[key] = 1;
          if (name === 'adoption_completed') this.data.adopt += 1;
          else this.data.gift += 1;
          await this.save();
        }
      }
      return json({ ok: true });
    }

    return json({ error: 'not found' }, { status: 404 });
  }
}

async function safeJson(request: Request): Promise<Record<string, unknown>> {
  try {
    return (await request.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}
