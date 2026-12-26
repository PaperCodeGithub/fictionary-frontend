import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Crown, Award } from 'lucide-react';
import AmbientBackdrop from '../../components/ui/AmbientBackdrop';
import CardFrame, { CardBanner } from '../../components/ui/CardFrame';
import TiltCard from '../../components/game/TiltCard';
import './EventAd.css';
import '../../index.css';

const GameFinished = () => {
  return (
    <main className="tcg-finished-page">
      <AmbientBackdrop />
      <div className="tcg-finished-stage">
        <div className="fan-card fan-card--left" aria-hidden="true">
          <div className="fan-card__sigil" />
        </div>
        <div className="fan-card fan-card--right" aria-hidden="true">
          <div className="fan-card__sigil" />
        </div>

        <TiltCard maxTilt={5} className="tcg-finished-wrap">
          <CardFrame variant="relic" pips={5} foil>
            <div className="tcg-finished-inner">
              <div className="tcg-finished-crest" aria-hidden="true">
                <Award size={32} strokeWidth={1.4} />
              </div>
              <CardBanner>The Curtain Falls</CardBanner>

              <h1 className="tcg-finished-title">GAME OVER</h1>

              <p className="tcg-finished-sub">Upcoming Event</p>
              <h2 className="tcg-finished-event">REVERBRATE!</h2>

              <div className="tcg-finished-actions">
                <a
                  href="https://debsocnitdgp.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tcg-btn tcg-btn--primary"
                >
                  <span>Register Now</span>
                  <ArrowUpRight size={17} />
                </a>
                <Link to="/leaderboard" className="tcg-btn">
                  <Crown size={15} />
                  <span>Final Standings</span>
                </Link>
              </div>
            </div>
          </CardFrame>
        </TiltCard>
      </div>
    </main>
  );
};

export default GameFinished;
