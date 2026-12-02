import { useState } from 'preact/hooks';
import { COLORS, MEEPLE_PATH } from '../data';
import { CONFIG } from '../config';
import { Meeple } from '../components/Meeple';
import type { ColorDef } from '../types';
import { CARE_ICONS, ORIGIN_WINK, PERSONALITIES, STATS, STAT_LABELS } from './manual-data';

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

// Interior de la Gran Caja (crate), reutilizable entre escenas.
function CrateInner() {
  return (
    <>
      <ellipse cx="100" cy="150" rx="74" ry="8" fill="#1E0630" opacity="0.3" />
      <rect x="28" y="46" width="144" height="100" rx="14" fill="#3B0F45" stroke="#F2C46D" stroke-width="3" />
      <path d="M34 88 H166" stroke="#F2C46D" stroke-width="2" opacity="0.22" />
      <path d="M34 114 H166" stroke="#F2C46D" stroke-width="2" opacity="0.22" />
      <path d={MEEPLE_PATH} fill="#F2C46D" opacity="0.9" transform="translate(78 94) scale(0.46)" />
    </>
  );
}

// La historia del meeplo en 5 escenas animadas (poco texto). El tuyo es el que se perdió.
function Story({ c }: { c: ColorDef }) {
  return (
    <div class="story">
      {/* 1 · La Gran Caja */}
      <div class="scene">
        <div class="sart">
          <div class="s-mini sm-a"><Meeple fill="#E5392C" ink="#3A0F45" mood="joy" blink /></div>
          <div class="s-mini sm-b"><Meeple fill="#2F6FE0" ink="#FFF3E3" mood="wow" blink /></div>
          <div class="s-mini sm-c"><Meeple fill="#FFC62E" ink="#3A0F45" mood="happy" blink /></div>
          <svg class="s-crate" viewBox="0 0 200 160" aria-hidden="true"><CrateInner /></svg>
        </div>
        <p class="scene-cap">Todos empiezan en la Gran Caja.</p>
      </div>

      {/* 2 · La gran rodada */}
      <div class="scene">
        <div class="sart">
          <svg class="s-crate s-crate-tip" viewBox="0 0 200 160" aria-hidden="true"><CrateInner /></svg>
          <div class="s-roll sr-a"><Meeple fill="#3AAE5E" ink="#3A0F45" mood="wow" blink /></div>
          <div class="s-roll sr-b"><Meeple fill="#8A4BD6" ink="#FFF3E3" mood="happy" blink /></div>
          <div class="s-roll sr-c"><Meeple fill="#F5892A" ink="#3A0F45" mood="joy" blink /></div>
        </div>
        <p class="scene-cap">Un día, la caja se vuelca…</p>
      </div>

      {/* 3 · Perdido */}
      <div class="scene">
        <div class="sart">
          <div class="s-q" aria-hidden="true">?</div>
          <div class="s-lost3"><Meeple fill={c.hex} ink={c.ink} mood="sleepy" blink /></div>
          <div class="s-sign" aria-hidden="true"><span>ME PERDÍ</span></div>
        </div>
        <p class="scene-cap">…y ruedan lejos buscando su mesa.</p>
      </div>

      {/* 4 · ¡Me encontraste! */}
      <div class="scene">
        <div class="sart">
          <svg class="s-heart" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" fill="#FFC62E" />
          </svg>
          <div class="s-found"><Meeple fill={c.hex} ink={c.ink} mood="joy" blink /></div>
        </div>
        <p class="scene-cap">Hasta que llegas tú.</p>
      </div>

      {/* 5 · Nueva mesa */}
      <div class="scene">
        <div class="sart">
          <div class="s-ontable"><Meeple fill={c.hex} ink={c.ink} mood="joy" blink /></div>
          <svg class="s-table" viewBox="0 0 160 96" aria-hidden="true">
            <rect x="26" y="54" width="7" height="34" rx="3" fill="#5A2A73" />
            <rect x="127" y="54" width="7" height="34" rx="3" fill="#5A2A73" />
            <rect x="12" y="46" width="136" height="14" rx="7" fill="#F2C46D" />
            <rect x="92" y="33" width="34" height="15" rx="3" fill="#4A0D6B" stroke="#F2C46D" stroke-width="1.5" />
            <rect x="60" y="33" width="14" height="14" rx="3" fill="#FFF3E3" />
            <circle cx="67" cy="40" r="1.6" fill="#2A0A3D" />
          </svg>
        </div>
        <p class="scene-cap">Y empieza una nueva partida juntos.</p>
      </div>
    </div>
  );
}

function initialColorParam(): string | null {
  try {
    const c = new URLSearchParams(window.location.search).get('c');
    if (c && COLORS.some((x) => x.id === c)) return c;
  } catch {
    /* */
  }
  return null;
}

export function Manual() {
  const paramColor = initialColorParam();
  const [sel, setSel] = useState(paramColor ?? COLORS[0].id);
  // Si ya sabemos el color (llegó en ?c=), no preguntamos: abrimos directo en ese meeplo.
  const [showPicker, setShowPicker] = useState(paramColor === null);
  const [bump, setBump] = useState(0); // fuerza re-animación al tocar (aunque sea el mismo)
  const c = COLORS.find((x) => x.id === sel) || COLORS[0];
  const p = PERSONALITIES[c.id];
  const stats = STATS[c.id] || [3, 3, 3, 3];
  const pick = (id: string) => {
    setSel(id);
    setBump((b) => b + 1);
  };

  const halo = { background: `radial-gradient(circle, ${c.hex}99 0%, ${c.hex}00 72%)` };

  return (
    <div class="mroot">
      <DecoMeeple style={{ left: '-36px', top: '90px', width: '140px', transform: 'rotate(-18deg)' }} />
      <DecoMeeple style={{ right: '-28px', top: '300px', width: '120px', transform: 'rotate(22deg)' }} />
      <DecoMeeple style={{ left: '4%', bottom: '80px', width: '160px', transform: 'rotate(-8deg)' }} />

      <div class="mwrap">
        <div class="logo" style={{ fontSize: '22px' }}>
          <BrandLogo size={30} />
          Meeplo
        </div>

        <h1 class="h1" style={{ fontSize: '36px' }}>
          EL MANUAL DE TU <em>MEEPLO</em>
        </h1>
        <p class="p">La mascota perfecta: no come, no ladra, no se escapa… bueno, se perdió una vez.</p>

        {/* Perfil del meeplo. Si no sabemos el color, preguntamos. */}
        <section class="msec mficha">
          {showPicker && (
            <>
              <h2 class="h2">¿Cuál es tu meeplo?</h2>
              <p class="fine">Toca tu color y el manual se adapta a él.</p>
              <div class="grid5" role="group" aria-label="Colores de meeplo">
                {COLORS.map((x, i) => (
                  <button key={x.id} class={x.id === sel ? 'sw is-sel' : 'sw'} onClick={() => pick(x.id)} aria-pressed={x.id === sel} aria-label={x.label}>
                    <span class="sw-mp sw-alive" style={{ animationDelay: '-' + (i * 0.73).toFixed(2) + 's' }}>
                      <Meeple fill={x.hex} ink={x.ink} mood="happy" />
                    </span>
                    <span class="sw-l">{x.label}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          <div class="stage" style={{ width: '158px' }} key={c.id + '-' + bump} role="img" aria-label={'Meeplo ' + c.label.toLowerCase()}>
            <div class="spot" style={halo} />
            <div class="mp jumpA">
              <div class="bob">
                <Meeple fill={c.hex} ink={c.ink} mood="joy" blink />
              </div>
            </div>
            <div class="shadow" />
          </div>

          <p class="mkind">
            <span class="mdot" style={{ background: c.hex }} aria-hidden="true" />
            Tu meeplo {c.label.toLowerCase()}
          </p>
          <p class="mtrait">{p.trait}</p>
          <div class="bubble" style={{ marginTop: '2px' }}>
            «{p.phrase}»
          </div>

          <div class="mstats" key={'st-' + c.id + '-' + bump}>
            {STAT_LABELS.map((lbl, i) => (
              <div key={lbl} class="mstat">
                <span class="mstat-l">{lbl}</span>
                <div class="mbar">
                  <i style={{ width: (stats[i] / 5) * 100 + '%', background: c.hex, animationDelay: i * 0.08 + 's' }} />
                </div>
              </div>
            ))}
          </div>

          {!showPicker && (
            <button class="linkbtn" onClick={() => setShowPicker(true)}>
              Conoce a los demás meeplos
            </button>
          )}
        </section>

        {/* La historia del meeplo, en escenas animadas */}
        <section class="msec">
          <h2 class="h2">La historia de tu meeplo</h2>
          <p class="p">Los meeplos son piecitas de madera que solo quieren estar en una buena partida. Nacen en la Gran Caja… y así empieza todo:</p>
          <Story c={c} />
          <p class="fine" style={{ marginTop: '4px' }}>{ORIGIN_WINK}</p>
        </section>

        {/* Cómo cuidarlo: íconos (poco texto) + tu meeplo */}
        <section class="msec">
          <div class="stage" style={{ width: '84px' }} role="img" aria-label={'Meeplo ' + c.label.toLowerCase()}>
            <div class="spot" style={halo} />
            <div class="mp">
              <div class="bob">
                <Meeple fill={c.hex} ink={c.ink} mood="happy" blink />
              </div>
            </div>
            <div class="shadow" />
          </div>
          <h2 class="h2">Cómo cuidarlo</h2>
          <div class="caregrid">
            {CARE_ICONS.map((ci, i) => (
              <div key={ci.label} class="carecard">
                <span class="careicon" style={{ animationDelay: '-' + (i * 0.6).toFixed(2) + 's' }} aria-hidden="true">
                  {ci.icon}
                </span>
                <span class="carelabel">{ci.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Cierre Meeplo con tu meeplo */}
        <section class="msec">
          <div class="stage" style={{ width: '86px' }} role="img" aria-label={'Meeplo ' + c.label.toLowerCase()}>
            <div class="spot" style={halo} />
            <div class="mp">
              <div class="bob">
                <Meeple fill={c.hex} ink={c.ink} mood="joy" blink />
              </div>
            </div>
            <div class="shadow" />
          </div>
          <h2 class="h2">A tu meeplo le gusta la compañía</h2>
          <p class="p">Le encanta estar rodeado de juegos. Descubre Meeplo y encuentra más para tu mesa.</p>
          <a class="btn" href={CONFIG.appStoreUrl} target="_blank" rel="noopener noreferrer" style={{ maxWidth: '320px' }}>
            Descárgala en App Store
          </a>
          {CONFIG.showPlay && CONFIG.playStoreUrl ? (
            <a class="btn cream" href={CONFIG.playStoreUrl} target="_blank" rel="noopener noreferrer" style={{ maxWidth: '320px' }}>
              Descárgala en Google Play
            </a>
          ) : null}
          <a class="linkbtn" href={CONFIG.siteUrl} target="_blank" rel="noopener noreferrer">
            meeplo.com.mx
          </a>
        </section>

        <p class="fine" style={{ marginTop: '6px' }}>
          «La pieza perdida» · una experiencia de Meeplo
        </p>
      </div>
    </div>
  );
}
