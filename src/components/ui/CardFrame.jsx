import React from 'react';
import './CardFrame.css';

const CornerFiligree = ({ position }) => (
  <svg
    className={`tcg-corner tcg-corner--${position}`}
    viewBox="0 0 36 36"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M2 34V11C2 6.029 6.029 2 11 2H34"
      stroke="currentColor"
      strokeWidth="1.25"
    />
    <path
      d="M6.5 28V12.5C6.5 9.186 9.186 6.5 12.5 6.5H28"
      stroke="currentColor"
      strokeWidth="0.7"
      strokeOpacity="0.65"
    />
    <path d="M9 9L14 14L9 19L4 14L9 9Z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="0.9" />
    <circle cx="9" cy="14" r="1.4" fill="currentColor" />
  </svg>
);

const CardFrame = ({
  children,
  className = '',
  variant = 'obsidian',
  interactive = false,
  foil = false,
  pips = 0,
  as: Component = 'div',
  ...props
}) => (
  <Component
    className={[
      'tcg-frame',
      `tcg-frame--${variant}`,
      interactive ? 'tcg-frame--interactive' : '',
      foil ? 'tcg-frame--foil' : '',
      className,
    ]
      .filter(Boolean)
      .join(' ')}
    {...props}
  >
    <span className="tcg-frame__inner-border" aria-hidden="true" />
    <CornerFiligree position="tl" />
    <CornerFiligree position="tr" />
    <CornerFiligree position="bl" />
    <CornerFiligree position="br" />
    {foil && <span className="tcg-frame__sheen" aria-hidden="true" />}

    <div className="tcg-frame__content">{children}</div>

    {pips > 0 && (
      <div className="tcg-frame__pips" aria-hidden="true">
        {Array.from({ length: pips }, (_, i) => (
          <span key={i} className="tcg-frame__pip" />
        ))}
      </div>
    )}
  </Component>
);

export const CardBanner = ({ children, className = '' }) => (
  <div className={`tcg-banner ${className}`}>
    <span className="tcg-banner__diamond" aria-hidden="true" />
    <span className="tcg-banner__text">{children}</span>
    <span className="tcg-banner__diamond" aria-hidden="true" />
  </div>
);

export default CardFrame;
