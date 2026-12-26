import React, { useEffect, useState } from 'react';
import './IntroCurtain.css';

const SESSION_KEY = 'fictionary_intro_played';

const IntroCurtain = () => {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    try {
      return !sessionStorage.getItem(SESSION_KEY);
    } catch {
      return false;
    }
  });
  const [phase, setPhase] = useState('forge'); // forge -> part -> done

  const dismiss = () => {
    setPhase('part');
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // ignore storage restrictions
    }
    window.setTimeout(() => setVisible(false), 680);
  };

  useEffect(() => {
    if (!visible) return undefined;
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // ignore storage restrictions
    }

    const t1 = window.setTimeout(() => setPhase('part'), 950);
    const t2 = window.setTimeout(() => setVisible(false), 1650);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className={`intro-curtain intro-curtain--${phase}`}
      onClick={dismiss}
      role="presentation"
      aria-hidden="true"
    >
      <div className="intro-door intro-door--left" />
      <div className="intro-door intro-door--right" />

      <div className="intro-crest">
        <div className="intro-ring intro-ring--outer" />
        <div className="intro-ring intro-ring--inner" />
        <div className="intro-diamond" />
        <div className="intro-title">
          FICTION<span>ARY</span>
        </div>
        <div className="intro-sub">Entering the Sanctum</div>
      </div>
    </div>
  );
};

export default IntroCurtain;
