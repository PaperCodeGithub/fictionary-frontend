import React, { useEffect, useState } from 'react';
import { Coins, Sparkles } from 'lucide-react';
import './PowerUpsView.css';
import useContext from '../context/UserContext';
import ENDPOINTS from '../../utils/APIendpoints';
import CardFrame, { CardBanner } from '../../components/ui/CardFrame';
import TiltCard from '../../components/game/TiltCard';
import TesseractFold from '/assets/TesseractFold.png';
import MobiusLoop from '/assets/MobiusLoop.png';
import FracturedManifold from '/assets/FracturedManifold.png';
import NonEuclidAnchor from '/assets/NonEuclidAnchor.png';
import ObserverParadox from '/assets/ObserverParadox.png';
import DimensionShear from '/assets/DimensionShear.png';

const CARD_UI_MAP = {
  3: { bg: TesseractFold, title: 'Tesseract Fold' },
  4: { bg: NonEuclidAnchor, title: 'Non-Euclid Anchor' },
  5: { bg: ObserverParadox, title: 'Observer Paradox' },
  0: { bg: MobiusLoop, title: 'Mobius Loop' },
  1: { bg: DimensionShear, title: 'Dimension Shear' },
  2: { bg: FracturedManifold, title: 'Fractured Manifold' },
};

const PowerUpsViews = ({ card, refreshUpdateState, onCardRedeemed }) => {
  const [available, setAvailable] = useState(false);
  const [busy, setBusy] = useState(false);
  const context = useContext();
  const ui = CARD_UI_MAP[card.index] || CARD_UI_MAP[1];

  useEffect(() => {
    setAvailable(card.aval_cards[card.index] === '1');
  }, [card]);

  const handleClick = () => {
    if (busy) return;
    setBusy(true);
    fetch(ENDPOINTS.CHANGE_CARD_STATUS, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Token ${
          context.token || localStorage.getItem('fictionary_token')
        }`,
      },
      body: JSON.stringify({ index: card.index, coins: card.coins }),
    })
      .then((res) => res.json())
      .then(() => {
        refreshUpdateState();
        if (onCardRedeemed) {
          onCardRedeemed(card.desc);
        }
      })
      .finally(() => setBusy(false));
  };

  if (!available) return null;

  return (
    <TiltCard maxTilt={6} className="tcg-item-card">
      <CardFrame variant="obsidian" interactive foil pips={3} className="tcg-item-card">
        <div className="tcg-item-card__inner">
          <div className="tcg-item-card__art-wrap">
            <img
              src={ui.bg}
              alt={ui.title}
              className="tcg-item-card__art"
              draggable={false}
            />
            <span className="tcg-item-card__cost tabular-nums" title={`${card.coins} coins`}>
              <Coins size={13} />
              {card.coins}
            </span>
          </div>

          <CardBanner className="tcg-item-card__banner">{ui.title}</CardBanner>

          <p className="tcg-item-card__desc">{card.desc}</p>

          <button
            type="button"
            className="tcg-btn tcg-btn--primary tcg-item-card__cta"
            onClick={handleClick}
            disabled={busy}
          >
            <Sparkles size={15} />
            <span>{busy ? 'Invoking...' : 'Invoke Relic'}</span>
          </button>
        </div>
      </CardFrame>
    </TiltCard>
  );
};

export default PowerUpsViews;
