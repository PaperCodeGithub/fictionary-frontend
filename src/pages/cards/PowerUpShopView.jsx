import React, { useEffect, useState } from 'react';
import { Coins, ShoppingBag } from 'lucide-react';
import './PowerUpsView.css';
import './PowerUpShopView.css';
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
  0: { bg: TesseractFold, title: 'Tesseract Fold' },
  1: { bg: NonEuclidAnchor, title: 'Non-Euclid Anchor' },
  2: { bg: ObserverParadox, title: 'Observer Paradox' },
  3: { bg: MobiusLoop, title: 'Mobius Loop' },
  4: { bg: DimensionShear, title: 'Dimension Shear' },
  5: { bg: FracturedManifold, title: 'Fractured Manifold' },
};

const PowerUpShopView = ({ card, refreshUpdateState }) => {
  const [isClicked, setIsClicked] = useState(false);
  const [available, setAvailable] = useState(false);
  const [busy, setBusy] = useState(false);

  const ui = CARD_UI_MAP[card.index] || CARD_UI_MAP[1];
  const context = useContext();

  const checkAval = () => {
    setAvailable(card.aval_cards[card.index] === '1');
  };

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
      })
      .finally(() => {
        setBusy(false);
        setIsClicked(!isClicked);
      });
  };

  useEffect(checkAval, [card, isClicked]);

  if (!available) {
    return (
      <div className="tcg-shop-item">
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
                className="tcg-btn tcg-item-card__cta"
                onClick={handleClick}
                disabled={busy}
              >
                <ShoppingBag size={15} />
                <span>{busy ? 'Acquiring...' : `Acquire · ${card.coins}`}</span>
              </button>
            </div>
          </CardFrame>
        </TiltCard>
      </div>
    );
  }
  return null;
};

export default PowerUpShopView;
