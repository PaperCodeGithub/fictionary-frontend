import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import './PageTransition.css';

const PageTransition = ({ children }) => {
  const location = useLocation();
  const contentRef = useRef(null);
  const veilRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        if (veilRef.current) {
          gsap.fromTo(
            veilRef.current,
            { scaleY: 1, transformOrigin: 'top center', opacity: 0.92 },
            {
              scaleY: 0,
              transformOrigin: 'top center',
              opacity: 0,
              duration: 0.44,
              ease: 'power3.inOut',
            }
          );
        }
        if (contentRef.current) {
          gsap.fromTo(
            contentRef.current,
            { opacity: 0, y: 12 },
            {
              opacity: 1,
              y: 0,
              duration: 0.42,
              delay: 0.08,
              ease: 'power3.out',
              clearProps: 'transform',
            }
          );
        }
      });
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, [location.pathname]);

  return (
    <div className="page-transition-shell">
      <div ref={veilRef} className="page-transition-veil" aria-hidden="true">
        <span className="page-transition-veil__line" />
      </div>
      <div ref={contentRef} key={location.pathname} className="page-transition-content">
        {children}
      </div>
    </div>
  );
};

export default PageTransition;
