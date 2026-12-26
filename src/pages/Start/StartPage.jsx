import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { Swords, BookOpen, Crown, Lightbulb, Shield, Sparkles } from 'lucide-react';
import CardFrame, { CardBanner } from '../../components/ui/CardFrame';
import './StartPage.css';

const FEATURES = [
  {
    icon: Swords,
    stat: '12',
    label: 'Trials',
    desc: 'Decipher each sealed riddle card to climb the realm.',
  },
  {
    icon: Lightbulb,
    stat: '✦',
    label: 'Oracle Clues',
    desc: 'Break the wax seal once each round timer unlocks.',
  },
  {
    icon: Shield,
    stat: '◈',
    label: 'Arcane Relics',
    desc: 'Earn coins and invoke power cards from your deck.',
  },
];

const StartPage = () => {
  const navigate = useNavigate();
  const stageRef = useRef(null);

  useEffect(() => {
    if (!stageRef.current) return undefined;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.start-anim', {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
        });
      }, stageRef);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, []);

  return (
    <main className="tcg-page start-page">
      <div ref={stageRef} className="start-stage">
        {/* Decorative fanned relic backs */}
        <div className="fan-card fan-card--left start-fan" aria-hidden="true">
          <div className="fan-card__sigil" />
        </div>
        <div className="fan-card fan-card--right start-fan" aria-hidden="true">
          <div className="fan-card__sigil" />
        </div>

        <CardFrame variant="relic" pips={5} foil className="start-card">
          <div className="start-card__inner">
            <div className="start-crest start-anim" aria-hidden="true">
              <span className="start-crest__ring" />
              <Sparkles size={26} strokeWidth={1.4} />
            </div>

            <div className="start-anim">
              <CardBanner>Your Seal Is Verified</CardBanner>
            </div>

            <h1 className="start-title start-anim">
              FICTION<span>ARY</span>
            </h1>

            <p className="start-lead start-anim">
              The table is set and the braziers are lit. When you are ready, step inside and draw your first trial.
            </p>

            {/* 3 compact readiness plaques */}
            <div className="start-features start-anim">
              {FEATURES.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="start-feature">
                    <div className="start-feature__top">
                      <Icon size={15} className="start-feature__icon" />
                      <strong className="tabular-nums">{item.stat}</strong>
                    </div>
                    <span className="start-feature__label">{item.label}</span>
                    <p>{item.desc}</p>
                  </div>
                );
              })}
            </div>

            {/* Primary Start Game CTA */}
            <button
              type="button"
              className="tcg-btn tcg-btn--primary start-cta start-anim"
              onClick={() => navigate('/play')}
            >
              <Swords size={19} />
              <span>Start Game</span>
            </button>

            <div className="start-links start-anim">
              <Link to="/rules" className="start-link">
                <BookOpen size={14} />
                <span>Codex of Rules</span>
              </Link>
              <Link to="/leaderboard" className="start-link">
                <Crown size={14} />
                <span>Hall of Legends</span>
              </Link>
            </div>
          </div>
        </CardFrame>
      </div>
    </main>
  );
};

export default StartPage;
