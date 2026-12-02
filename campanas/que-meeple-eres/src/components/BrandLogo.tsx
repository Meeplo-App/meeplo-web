import icono from '../assets/meeplo-icono.png';

// Logo de Meeplo: el ícono real de la app (copia de 192 px de AppIcon-1024).
export function BrandLogo({ size = 30 }: { size?: number }) {
  return <img src={icono} width={size} height={size} alt="" aria-hidden="true" style={{ borderRadius: Math.round(size * 0.24) + 'px', display: 'block', boxShadow: '0 0 0 1.5px rgba(255,255,255,.22)' }} />;
}
