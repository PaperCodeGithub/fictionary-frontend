import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import {
  Lightbulb,
  Send,
  Globe,
  Film,
  Languages,
  Calendar,
  Shield,
  Store,
  Crown,
  BookOpen,
  Lock,
  Sparkles,
} from 'lucide-react';
import './Question.css';

import HintModal from './HintModal';
import SnackBar from './SnackBar';
import HintCountDown from './HintCountDown';
import useContext from '../context/UserContext';
import endpoints from '../../utils/APIendpoints';
import AmbientBackdrop from '../../components/ui/AmbientBackdrop';
import CardFrame, { CardBanner } from '../../components/ui/CardFrame';
import StatePanel from '../../components/ui/StatePanel';

const TOTAL_ROUNDS = 12;

const QuestionTextRenderer = ({ text }) => {
  text = typeof text === 'string' ? text : '';

  while (text.indexOf('\n') > -1) {
    text = text.replace('\n', '<br />');
  }

  const start = text.indexOf('__linkstart__');
  const end = text.indexOf('__linkend__');

  if (start > -1 && end > -1) {
    text =
      text.slice(0, start) +
      '<a href="' +
      text.slice(start + 13, end) +
      '" target="blank">' +
      text.slice(start + 13, end) +
      '</a>' +
      text.slice(end + 11);
  }

  return (
    <p
      className="arena-prompt__text"
      dangerouslySetInnerHTML={{ __html: text }}
    />
  );
};

const Question = () => {
  const [state, setState] = useState({
    question: {
      text: 'Loading...',
      round: 0,
      ogmedia: '',
      year: 0,
      country: '',
      language: '',
      show_country: false,
      show_media: false,
      show_language: false,
      show_year: false,
      media: ' ',
    },
    loaded: true,
  });

  const [hintModalOpen, setHintModalOpen] = useState(false);
  const [snackbarOptions, setSnackbarOptions] = useState({
    show: false,
    text: '',
    success: false,
  });
  const [hintAvailable, setHintAvailable] = useState(null);
  const [hintCountdown, setHintCountdown] = useState(null);
  const [timer, setTimer] = useState(0);
  const [, setShowIntro] = useState(true);
  const [gameLive, setGameLive] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const stageRef = useRef(null);
  const cardShakeRef = useRef(null);
  const navigate = useNavigate();
  const context = useContext();

  const updateHint = () => {
    fetch(endpoints.CHECK_HINT_AVAILABLE, {
      headers: {
        Authorization: `Token ${
          context.token || localStorage.getItem('fictionary_token')
        }`,
      },
    }).then((res) =>
      res.json().then((serverResponse) => {
        if (res.status === 200) {
          clearTimeout(timer);

          if (serverResponse['not-available']) {
            setHintAvailable(false);
            setHintCountdown(null);
          } else if (serverResponse.available) {
            setHintAvailable(true);
            setHintCountdown(null);
          } else {
            setHintAvailable(false);
            setHintCountdown(serverResponse.timeleft);

            const t = setTimeout(updateHint, serverResponse.timeleft * 1000);
            setTimer(t);
          }
        }
      })
    );
  };

  const getQuestion = () => {
    setState((s) => ({ ...s, loaded: false }));

    fetch(endpoints.QUESTION, {
      headers: {
        Authorization: `Token ${
          context.token || localStorage.getItem('fictionary_token')
        }`,
      },
    })
      .then((res) => {
        if (res.status === 401) {
          context.logout();
          navigate('/sign-in?redirected=true');
          return;
        }
        return res.json();
      })
      .then((res) => {
        if (!res) return;

        if (res.game_not_live) {
          setGameLive(false);
          navigate('/?redirected=true');
        } else if (res.gameOver) {
          navigate('/game-finished');
        } else {
          clearTimeout(timer);
          updateHint();
          setGameLive(true);
          setState({ question: res, loaded: true });
        }
      });
  };

  const checkAnswer = () => {
    const answer = document.getElementById('answerInput');
    if (!answer || submitting) return;
    setSubmitting(true);

    fetch(endpoints.ANSWER, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Token ${
          context.token || localStorage.getItem('fictionary_token')
        }`,
      },
      body: JSON.stringify({ answer: answer.value }),
    })
      .then((res) => res.json())
      .then((res) => {
        if (res.game_not_live) navigate('/?redirected=true');

        if (res.success) {
          answer.value = '';
          setSnackbarOptions({
            show: true,
            text: 'Seal broken! Advancing to the next trial.',
            success: true,
          });
          setTimeout(
            () => setSnackbarOptions((p) => ({ ...p, show: false })),
            3000
          );
          getQuestion();
        } else {
          if (
            cardShakeRef.current &&
            !window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ) {
            gsap.fromTo(
              cardShakeRef.current,
              { x: -8 },
              { x: 0, duration: 0.4, ease: 'elastic.out(1.2, 0.3)' }
            );
          }
          setSnackbarOptions({
            show: true,
            text: 'The seal holds firm. Try again.',
            success: false,
          });
          setTimeout(
            () => setSnackbarOptions((p) => ({ ...p, show: false })),
            3000
          );
        }
      })
      .finally(() => setSubmitting(false));
  };

  useEffect(() => {
    getQuestion();
    if (gameLive) {
      const introTimer = setTimeout(() => setShowIntro(false), 4000);
      return () => clearTimeout(introTimer);
    }
    return undefined;
  }, [context.token, gameLive]);

  useEffect(() => {
    if (!state.loaded || !stageRef.current) return undefined;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.arena-deal', {
          y: 22,
          scale: 0.98,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: 'power3.out',
        });
      }, stageRef);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, [state.loaded, state.question.round]);

  const roundNum = Number(state.question.round) || 0;
  const hintLocked = hintCountdown !== null || !hintAvailable;
  const metaItems = [
    state.question.show_country && {
      icon: Globe,
      label: 'Origin',
      value: state.question.country,
    },
    state.question.show_media && {
      icon: Film,
      label: 'Media',
      value: state.question.ogmedia,
    },
    state.question.show_language && {
      icon: Languages,
      label: 'Tongue',
      value: state.question.language,
    },
    state.question.show_year && {
      icon: Calendar,
      label: 'Era',
      value: state.question.year,
    },
  ].filter(Boolean);

  return (
    <main className="tcg-page arena-page">
      <AmbientBackdrop />
      <HintModal open={hintModalOpen} onClose={() => setHintModalOpen(false)} />
      <SnackBar {...snackbarOptions} />

      <div ref={stageRef} className="arena-shell">
        {!state.loaded ? (
          <StatePanel
            variant="loading"
            title="Drawing the next card..."
            subtitle="Consulting the sanctum archive for your trial."
          />
        ) : state.question.round < 13 ? (
          <>
            {/* Top Tabletop Progress Track */}
            <header className="arena-hud arena-deal">
              <div className="arena-hud__left">
                <span className="arena-hud__label">Trial Progress</span>
                <div className="arena-pips" aria-label={`Round ${roundNum} of ${TOTAL_ROUNDS}`}>
                  {Array.from({ length: TOTAL_ROUNDS }, (_, i) => {
                    const num = i + 1;
                    const status =
                      num < roundNum
                        ? 'done'
                        : num === roundNum
                        ? 'active'
                        : 'locked';
                    return (
                      <span
                        key={num}
                        className={`arena-pip arena-pip--${status}`}
                        title={`Round ${num}`}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="arena-hud__right">
                <div className="arena-stat-pill tabular-nums">
                  <span>ROUND</span>
                  <strong>
                    {String(roundNum).padStart(2, '0')}
                    <small>/{TOTAL_ROUNDS}</small>
                  </strong>
                </div>
              </div>
            </header>

            {/* 2-Column Game Table */}
            <div className="arena-board">
              {/* LEFT: Active Trial Card */}
              <div className="arena-board__card arena-deal">
                <CardFrame variant="relic" pips={5} className="arena-card">
                  <div className="arena-card__inner">
                    <div className="arena-card__top">
                      <div className="arena-orb tabular-nums" aria-hidden="true">
                        <span>{String(roundNum).padStart(2, '0')}</span>
                      </div>
                      <CardBanner>Active Trial</CardBanner>
                      <div className="arena-orb arena-orb--muted" aria-hidden="true">
                        <Sparkles size={16} />
                      </div>
                    </div>

                    <section className="arena-prompt" aria-label="Round riddle">
                      <span className="arena-prompt__mark arena-prompt__mark--tl" aria-hidden="true">
                        &#10022;
                      </span>
                      <span className="arena-prompt__mark arena-prompt__mark--br" aria-hidden="true">
                        &#10022;
                      </span>
                      <QuestionTextRenderer text={state.question.text} />
                    </section>

                    {metaItems.length > 0 && (
                      <div className="arena-meta" aria-label="Revealed attributes">
                        {metaItems.map((item) => {
                          const Icon = item.icon;
                          return (
                            <div key={item.label} className="arena-meta__orb">
                              <div className="arena-meta__badge">
                                <Icon size={15} />
                              </div>
                              <div>
                                <span className="arena-meta__label">{item.label}</span>
                                <strong className="arena-meta__value">{item.value}</strong>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </CardFrame>
              </div>

              {/* RIGHT: Player Command Console */}
              <aside
                ref={cardShakeRef}
                className="arena-console arena-deal"
                aria-label="Command console"
              >
                <CardFrame variant="obsidian" className="arena-console__frame">
                  <div className="arena-console__inner">
                    <div className="arena-console__header">
                      <span className="arena-console__eyebrow">Command Deck</span>
                      <span className="arena-console__status">
                        <i className="arena-live-dot" /> Live Trial
                      </span>
                    </div>

                    {/* Oracle Hint Crystal */}
                    <button
                      type="button"
                      className={`arena-oracle ${
                        hintLocked ? 'arena-oracle--locked' : 'arena-oracle--ready'
                      }`}
                      disabled={hintLocked}
                      onClick={() => !hintLocked && setHintModalOpen(true)}
                    >
                      <div className="arena-oracle__gem">
                        {hintLocked ? <Lock size={19} /> : <Lightbulb size={20} />}
                      </div>
                      <div className="arena-oracle__copy">
                        <strong>
                          {hintLocked ? 'Oracle Sealed' : 'Reveal Hint Clue'}
                        </strong>
                        {hintCountdown !== null && hintCountdown > 0 ? (
                          <HintCountDown time={hintCountdown} />
                        ) : (
                          <span>
                            {hintLocked
                              ? 'Clue unavailable this round'
                              : 'Tap to unseal the whispered clue'}
                          </span>
                        )}
                      </div>
                    </button>

                    {/* Inscription Form */}
                    <div className="arena-form">
                      <label htmlFor="answerInput" className="arena-form__label">
                        Inscribe Answer
                      </label>
                      <input
                        id="answerInput"
                        type="text"
                        className="arena-input"
                        placeholder="Type your answer..."
                        autoComplete="off"
                        autoCapitalize="none"
                        onKeyDown={(e) => e.key === 'Enter' && checkAnswer()}
                      />
                      <button
                        type="button"
                        className="tcg-btn tcg-btn--primary arena-submit"
                        disabled={submitting}
                        onClick={checkAnswer}
                      >
                        <Send size={16} />
                        <span>{submitting ? 'Casting...' : 'Cast Answer'}</span>
                      </button>
                    </div>

                    {/* Quick Deck Actions */}
                    <div className="arena-quick">
                      <Link to="/powerups" className="arena-quick__btn">
                        <Shield size={16} />
                        <span>My Cards</span>
                      </Link>
                      <Link to="/powerupshop" className="arena-quick__btn">
                        <Store size={16} />
                        <span>The Shop</span>
                      </Link>
                      <Link to="/leaderboard" className="arena-quick__btn">
                        <Crown size={16} />
                        <span>Ranks</span>
                      </Link>
                      <Link to="/rules" className="arena-quick__btn">
                        <BookOpen size={16} />
                        <span>Codex</span>
                      </Link>
                    </div>
                  </div>
                </CardFrame>
              </aside>
            </div>
          </>
        ) : (
          <CardFrame variant="relic" pips={5} className="arena-complete-card">
            <div className="arena-complete">
              <CardBanner>Chapter Sealed</CardBanner>
              <h2 className="arena-complete__title">Thank you for playing!</h2>
              <p className="arena-complete__text">
                The next round begins in a <span>few hours</span>. Check the standings while you wait.
              </p>
              <div className="arena-complete__actions">
                <Link to="/leaderboard" className="tcg-btn tcg-btn--primary">
                  <Crown size={16} />
                  <span>Hall of Legends</span>
                </Link>
                <Link to="/updates" className="tcg-btn">
                  <BookOpen size={16} />
                  <span>Chronicles</span>
                </Link>
              </div>
            </div>
          </CardFrame>
        )}
      </div>
    </main>
  );
};

export default Question;
