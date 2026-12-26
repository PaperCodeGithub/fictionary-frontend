import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ShieldCheck, ArrowRight, Loader2, BookOpen } from 'lucide-react';
import './Login.css';
import endpoints from '../../utils/APIendpoints';
import { useNavigate, Link } from 'react-router-dom';
import useContext from '../context/UserContext';
import { useGoogleLogin } from '@react-oauth/google';
import AmbientBackdrop from '../../components/ui/AmbientBackdrop';
import CardFrame, { CardBanner } from '../../components/ui/CardFrame';
import TiltCard from '../../components/game/TiltCard';
import '../../index.css';

export const handleGoogleLogin = () => {
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = endpoints.GOOGLE_LOGIN;
  document.body.appendChild(form);
  form.submit();
};

const Login = () => {
  const navigate = useNavigate();
  const context = useContext();
  const cardRef = useRef(null);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: (tokenResponse) => {
      setIsLoading(true);
      setIsError(false);
      setMessage('Fetching your information from Google...');
      fetch(
        'https://www.googleapis.com/oauth2/v3/userinfo?access_token=' +
          tokenResponse.access_token
      )
        .then((json) => json.json())
        .then((res) => {
          setMessage('Signing you in...');
          fetch(endpoints.SOCIAL_LOGIN_TOKEN, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              access_token: tokenResponse.access_token,
              ...res,
            }),
          })
            .then((res) => res.json())
            .then((res) => {
              if (res?.token) {
                setMessage('Seal verified. Entering the sanctum...');
                context.login(res.token);
                navigate('/start');
              } else {
                setIsError(true);
                setIsLoading(false);
                setMessage('Could not verify your token. Please try again.');
              }
            })
            .catch((err) => {
              console.error(err);
              setIsError(true);
              setIsLoading(false);
              setMessage('Sign-in failed. Please try again.');
            });
        })
        .catch((err) => {
          console.error(err);
          setIsError(true);
          setIsLoading(false);
          setMessage('Unable to reach Google. Please try again.');
        });
    },
    onFailure: (error) => {
      console.log(error);
      setIsError(true);
      setIsLoading(false);
      setMessage('Google sign-in was cancelled or failed.');
    },
    onError: () => {
      setIsError(true);
      setIsLoading(false);
      setMessage('Google sign-in encountered an error.');
    },
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('redirected') === 'true') {
      setMessage('Please log in to continue');
    }
  }, []);

  useEffect(() => {
    if (!cardRef.current) return undefined;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.fan-card--left', {
          x: 60,
          rotate: 0,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
        });
        gsap.from('.fan-card--right', {
          x: -60,
          rotate: 0,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
        });
        gsap.from('.relic-enter', {
          y: 20,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power3.out',
        });
      }, cardRef);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, []);

  return (
    <main className="tcg-login-page">
      <AmbientBackdrop />
      <div ref={cardRef} className="tcg-login-stage">
        {/* Fanned Gothic Card Backs */}
        <div className="fan-card fan-card--left" aria-hidden="true">
          <div className="fan-card__sigil" />
        </div>
        <div className="fan-card fan-card--right" aria-hidden="true">
          <div className="fan-card__sigil" />
        </div>

        <TiltCard maxTilt={5} className="tcg-login-wrap">
          <CardFrame variant="relic" pips={5} foil className="tcg-login-card">
            <div className="tcg-login-inner">
              <div className="tcg-login-arch relic-enter" aria-hidden="true">
                <div className="tcg-login-ring" />
                <div className="tcg-login-sigil">
                  <ShieldCheck size={32} strokeWidth={1.4} />
                </div>
              </div>

              <div className="relic-enter">
                <CardBanner>Sanctum Gate</CardBanner>
              </div>

              <h1 className="tcg-login-title relic-enter">
                FICTION<span>ARY</span>
              </h1>

              <p className="tcg-login-subtitle relic-enter">
                Present your seal to draw your opening hand, unlock oracle clues, and claim the Sovereign seat.
              </p>

              {message && (
                <div
                  className={`tcg-login-status relic-enter ${
                    isError ? 'tcg-login-status--error' : ''
                  }`}
                  role="status"
                  aria-live="polite"
                >
                  {message}
                </div>
              )}

              <button
                type="button"
                className="tcg-btn tcg-btn--primary tcg-login-btn relic-enter"
                onClick={() => handleGoogleLogin()}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 size={17} className="tcg-spin-icon" />
                    <span>Verifying Seal...</span>
                  </>
                ) : (
                  <>
                    <span>Continue with Google</span>
                    <ArrowRight size={17} />
                  </>
                )}
              </button>

              <Link to="/rules" className="tcg-login-codex relic-enter">
                <BookOpen size={14} />
                <span>Read the Codex of Laws</span>
              </Link>

              <p className="tcg-login-footnote relic-enter">
                The Debating Society &middot; NIT Durgapur
              </p>
            </div>
          </CardFrame>
        </TiltCard>
      </div>
    </main>
  );
};

export default Login;
