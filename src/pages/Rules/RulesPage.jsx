import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import {
  BookOpen,
  Scale,
  Coins,
  Shield,
  Lightbulb,
  Swords,
  Store,
  Crown,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import AmbientBackdrop from '../../components/ui/AmbientBackdrop';
import CardFrame, { CardBanner } from '../../components/ui/CardFrame';
import TiltCard from '../../components/game/TiltCard';
import './RulesPage.css';

const CHAPTERS = [
  {
    id: 'trial',
    label: 'The Trial',
    roman: 'I',
    icon: Swords,
    title: 'How the Arena Works',
    lead: 'Each round draws a sealed riddle card from the Sanctum archive. Decipher it, inscribe your answer, and advance before your rivals.',
    plaques: [
      {
        stat: '12',
        unit: 'Rounds',
        heading: 'Twelve Trials',
        body: 'Progress sequentially through the deck of challenges. Each solved card unlocks the next seal and advances your standing.',
      },
      {
        stat: '∞',
        unit: 'Tries',
        heading: 'Unlimited Attempts',
        body: 'Never fear a wrong guess. There is no negative marking — experiment freely until the exact answer clicks.',
      },
      {
        stat: '01',
        unit: 'Goal',
        heading: 'Claim the Sovereign Seat',
        body: 'Climb the Hall of Legends by solving swiftly and deploying arcane relics at the decisive moment.',
      },
    ],
  },
  {
    id: 'scoring',
    label: 'Scoring',
    roman: 'II',
    icon: Scale,
    title: 'Points & Coin Economy',
    lead: 'Every victory feeds both your rank on the leaderboard and your purse for the Merchant Vault.',
    plaques: [
      {
        stat: '+10',
        unit: 'PTS',
        heading: 'Base Reward',
        body: 'Each correct answer grants +10 points toward your official standing on the leaderboard.',
      },
      {
        stat: '◈',
        unit: 'Coins',
        heading: 'Earn While Playing',
        body: 'Coins are awarded as you answer correctly. Hoard them wisely or spend them early to break tough rounds.',
      },
      {
        stat: '∑',
        unit: 'Rank',
        heading: 'Dynamic Standings',
        body: 'Your total score and progress update live across the realm leaderboard as contenders solve trials.',
      },
    ],
  },
  {
    id: 'cards',
    label: 'Power Cards',
    roman: 'III',
    icon: Shield,
    title: 'Arcane Relics & The Vault',
    lead: 'Power cards alter your fate. Acquire them in The Shop with your earned coins, then invoke them from your Arsenal.',
    plaques: [
      {
        stat: 'I',
        unit: 'Step',
        heading: 'Acquire in The Shop',
        body: 'Open The Shop to browse locked relics. Spend your coins to seal a card into your personal hand.',
      },
      {
        stat: 'II',
        unit: 'Step',
        heading: 'Invoke from Your Hand',
        body: 'Visit Power-ups to inspect cards you hold and trigger them when a round demands an edge.',
      },
      {
        stat: 'III',
        unit: 'Step',
        heading: 'Watch the Chronicle',
        body: 'Every relic invoked echoes across the realm and appears in the live Chronicles Feed.',
      },
    ],
  },
  {
    id: 'hints',
    label: 'Hints',
    roman: 'IV',
    icon: Lightbulb,
    title: 'Oracles & Unlocked Clues',
    lead: 'When a riddle refuses to yield, patience unlocks the oracle. Each round tracks its own clue cooldown.',
    plaques: [
      {
        stat: '⏳',
        unit: 'Timer',
        heading: 'Cooldown Seal',
        body: 'The Hint crystal begins sealed. A live countdown tracks the exact seconds remaining before the clue opens.',
      },
      {
        stat: '✦',
        unit: 'Clue',
        heading: 'Whispered Guidance',
        body: 'Once unlocked, tap the Hint crystal in the arena command deck to unseal the round’s oracle scroll.',
      },
      {
        stat: '◎',
        unit: 'Meta',
        heading: 'Revealed Attributes',
        body: 'Some cards reveal extra medallions — Country, Original Media, Language, or Year — directly on the table.',
      },
    ],
  },
];

const QUICK_CHECKS = [
  'No negative marking on wrong guesses',
  'All hints unlock automatically when their timer hits zero',
  'Coins earned from answers buy Power-Up cards in The Shop',
  'Power card activations broadcast live to the Chronicles Feed',
];

const RulesPage = () => {
  const [activeId, setActiveId] = useState('trial');
  const contentRef = useRef(null);
  const chapter = CHAPTERS.find((c) => c.id === activeId) || CHAPTERS[0];

  useEffect(() => {
    if (!contentRef.current) return undefined;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.codex-anim', {
          y: 16,
          opacity: 0,
          duration: 0.45,
          stagger: 0.07,
          ease: 'power3.out',
        });
      }, contentRef);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, [activeId]);

  return (
    <main className="tcg-page rules-page">
      <AmbientBackdrop />

      <div className="rules-shell">
        {/* Top Masthead */}
        <header className="rules-hero">
          <div className="rules-hero__left">
            <div className="rules-eyebrow">
              <BookOpen size={14} />
              <span>Sanctum Grimoire &middot; Vol. XIII</span>
            </div>
            <h1 className="rules-title">
              CODEX OF <span>LAWS</span>
            </h1>
            <p className="rules-lead">
              Study the rites of Fictionary before you draw your next card. Every coin, clue, and relic follows these decrees.
            </p>
          </div>

          <div className="rules-hero__actions">
            <Link to="/play" className="tcg-btn tcg-btn--primary">
              <Swords size={16} />
              <span>Enter Arena</span>
            </Link>
            <Link to="/powerupshop" className="tcg-btn">
              <Store size={15} />
              <span>The Vault</span>
            </Link>
          </div>
        </header>

        {/* Chapter Deck Switcher */}
        <div className="rules-layout">
          <aside className="rules-chapters" aria-label="Codex chapters">
            <div className="rules-chapters__label">Chapters</div>
            <div className="rules-chapters__list" role="tablist">
              {CHAPTERS.map((item) => {
                const Icon = item.icon;
                const active = item.id === activeId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`rules-tab ${active ? 'rules-tab--active' : ''}`}
                    onClick={() => setActiveId(item.id)}
                  >
                    <span className="rules-tab__roman">{item.roman}</span>
                    <Icon size={16} className="rules-tab__icon" />
                    <span className="rules-tab__text">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="rules-oath">
              <div className="rules-oath__head">
                <Sparkles size={14} />
                <span>Quick Oath</span>
              </div>
              <ul>
                {QUICK_CHECKS.map((line) => (
                  <li key={line}>
                    <CheckCircle2 size={14} />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Active Chapter Folio */}
          <section ref={contentRef} className="rules-folio" role="tabpanel">
            <CardFrame variant="relic" pips={5} className="rules-folio__frame">
              <div className="rules-folio__inner">
                <div className="rules-folio__top codex-anim">
                  <CardBanner>Chapter {chapter.roman}</CardBanner>
                  <h2 className="rules-folio__title">{chapter.title}</h2>
                  <p className="rules-folio__lead">{chapter.lead}</p>
                </div>

                <div className="rules-plaques">
                  {chapter.plaques.map((plaque) => (
                    <TiltCard key={plaque.heading} maxTilt={5} className="codex-anim">
                      <article className="rules-plaque">
                        <div className="rules-plaque__orb" aria-hidden="true">
                          <strong className="tabular-nums">{plaque.stat}</strong>
                          <span>{plaque.unit}</span>
                        </div>
                        <h3 className="rules-plaque__heading">{plaque.heading}</h3>
                        <p className="rules-plaque__body">{plaque.body}</p>
                      </article>
                    </TiltCard>
                  ))}
                </div>

                <div className="rules-folio__footer codex-anim">
                  <Link to="/leaderboard" className="tcg-btn">
                    <Crown size={15} />
                    <span>Hall of Legends</span>
                  </Link>
                  <Link to="/play" className="tcg-btn tcg-btn--primary">
                    <Swords size={15} />
                    <span>Play Now</span>
                  </Link>
                </div>
              </div>
            </CardFrame>
          </section>
        </div>
      </div>
    </main>
  );
};

export default RulesPage;
