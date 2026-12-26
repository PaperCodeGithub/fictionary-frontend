import { useLocation } from 'react-router-dom';
import './SanctumAtmosphere.css';

const REALM_MAP = {
  '/start': 'gate',
  '/play': 'arena',
  '/leaderboard': 'legends',
  '/powerups': 'arsenal',
  '/powerupshop': 'vault',
  '/updates': 'chronicles',
  '/rules': 'codex',
  '/sign-in': 'gate',
  '/game-finished': 'finale',
};

const EMBERS = Array.from({ length: 34 }, (_, i) => ({
  id: i,
  left: `${(i * 3.17 + 2) % 98}%`,
  size: `${i % 4 === 0 ? 4 : i % 3 === 0 ? 3 : 2}px`,
  duration: `${10 + (i % 8) * 2}s`,
  delay: `${-(i * 1.35) % 18}s`,
  drift: `${(i % 2 === 0 ? 1 : -1) * (20 + (i % 5) * 12)}px`,
  kind: i % 3 === 0 ? 'crimson' : i % 5 === 0 ? 'ivory' : 'gold',
}));

const AstrolabeSVG = () => (
  <svg
    className="sanctum-astrolabe"
    viewBox="0 0 600 600"
    fill="none"
    aria-hidden="true"
  >
    {/* Outer rune ring */}
    <circle cx="300" cy="300" r="282" stroke="currentColor" strokeWidth="1" strokeOpacity="0.32" />
    <circle cx="300" cy="300" r="268" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 11" strokeOpacity="0.48" />
    <circle cx="300" cy="300" r="236" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.3" />

    {/* Cardinal & diagonal tick marks */}
    {Array.from({ length: 24 }, (_, i) => {
      const angle = (i * 15 * Math.PI) / 180;
      const inner = i % 3 === 0 ? 236 : 254;
      const outer = 268;
      const x1 = 300 + Math.cos(angle) * inner;
      const y1 = 300 + Math.sin(angle) * inner;
      const x2 = 300 + Math.cos(angle) * outer;
      const y2 = 300 + Math.sin(angle) * outer;
      return (
        <line
          key={i}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke="currentColor"
          strokeWidth={i % 6 === 0 ? 1.8 : 0.9}
          strokeOpacity={i % 6 === 0 ? 0.65 : 0.35}
        />
      );
    })}

    {/* Intersecting Gothic 8-point star / squares */}
    <rect
      x="133"
      y="133"
      width="334"
      height="334"
      stroke="currentColor"
      strokeWidth="1"
      strokeOpacity="0.28"
    />
    <rect
      x="133"
      y="133"
      width="334"
      height="334"
      stroke="currentColor"
      strokeWidth="1"
      strokeOpacity="0.28"
      transform="rotate(45 300 300)"
    />

    {/* Inner rose tracery */}
    <circle cx="300" cy="300" r="142" stroke="currentColor" strokeWidth="1" strokeOpacity="0.32" />
    <circle cx="300" cy="300" r="126" stroke="currentColor" strokeWidth="0.8" strokeDasharray="6 6" strokeOpacity="0.4" />
    <polygon
      points="300,64 334,266 536,300 334,334 300,536 266,334 64,300 266,266"
      stroke="currentColor"
      strokeWidth="1"
      strokeOpacity="0.3"
      fill="currentColor"
      fillOpacity="0.025"
    />
    <circle cx="300" cy="300" r="18" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.55" />
    <circle cx="300" cy="300" r="4" fill="currentColor" fillOpacity="0.7" />
  </svg>
);

const GothicArchSide = ({ side }) => (
  <svg
    className={`sanctum-lancet sanctum-lancet--${side}`}
    viewBox="0 0 220 900"
    preserveAspectRatio="none"
    fill="none"
    aria-hidden="true"
  >
    {/* Stone pillar silhouette */}
    <path
      d="M0 0H220V900H0V0ZM38 860V250C38 152 84 82 110 56C136 82 182 152 182 250V860H38Z"
      fill="rgba(8, 6, 10, 0.42)"
      fillRule="evenodd"
    />
    {/* Outer pointed arch molding */}
    <path
      d="M34 868V248C34 146 82 74 110 46C138 74 186 146 186 248V868"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeOpacity="0.42"
    />
    {/* Inner gothic tracery */}
    <path
      d="M52 868V254C52 168 88 106 110 82C132 106 168 168 168 254V868"
      stroke="currentColor"
      strokeWidth="0.9"
      strokeOpacity="0.24"
    />
    {/* Lancet trefoil mullions */}
    <line x1="110" y1="84" x2="110" y2="868" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.18" />
    <circle cx="110" cy="186" r="24" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.26" />
    <circle cx="110" cy="186" r="10" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.34" />
    {/* Horizontal stone transoms */}
    <line x1="48" y1="360" x2="172" y2="360" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.22" />
    <line x1="48" y1="560" x2="172" y2="560" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.22" />
  </svg>
);

const SanctumAtmosphere = () => {
  const { pathname } = useLocation();
  if (pathname === '/') return null;

  const realm = REALM_MAP[pathname] || 'arena';

  return (
    <div
      className={`sanctum-atmo sanctum-atmo--${realm}`}
      aria-hidden="true"
    >
      {/* Layer 1: Visible atmospheric gothic realm artwork */}
      <div className="sanctum-atmo__art" />

      {/* Layer 2: Dramatic diagonal volumetric moonlight / god-rays */}
      <div className="sanctum-atmo__rays" />

      {/* Layer 3: Rich realm-specific ambient color washes */}
      <div className="sanctum-atmo__glow" />

      {/* Layer 4: Rotating Gothic Astrolabe / Rose Window */}
      <div className="sanctum-atmo__rose">
        <AstrolabeSVG />
      </div>

      {/* Layer 5: Architectural Gothic Lancet Arches framing the sides */}
      <GothicArchSide side="left" />
      <GothicArchSide side="right" />

      {/* Layer 6: Corner brazier / candle firelight pools */}
      <div className="sanctum-atmo__brazier sanctum-atmo__brazier--left" />
      <div className="sanctum-atmo__brazier sanctum-atmo__brazier--right" />

      {/* Layer 7: Soft horizon mist */}
      <div className="sanctum-atmo__mist sanctum-atmo__mist--a" />
      <div className="sanctum-atmo__mist sanctum-atmo__mist--b" />

      {/* Layer 8: Balanced reading vignette (edges framed, center rich) */}
      <div className="sanctum-atmo__shade" />

      {/* Layer 9: Multi-layered rising sparks & embers */}
      <div className="sanctum-atmo__embers">
        {EMBERS.map((e) => (
          <span
            key={e.id}
            className={`sanctum-ember sanctum-ember--${e.kind}`}
            style={{
              left: e.left,
              width: e.size,
              height: e.size,
              animationDuration: e.duration,
              animationDelay: e.delay,
              '--edrift': e.drift,
            }}
          />
        ))}
      </div>

      {/* Layer 10: Tactile stone/vellum film grain */}
      <div className="sanctum-atmo__grain" />
    </div>
  );
};

export default SanctumAtmosphere;
