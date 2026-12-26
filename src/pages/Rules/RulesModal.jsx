import React, { useEffect } from 'react';
import { X, Scale, Coins, Store, Lightbulb, Shield } from 'lucide-react';
import CardFrame, { CardBanner } from '../../components/ui/CardFrame';
import './RulesModal.css';

export const rulesData = [
  { title: 'Scoring', text: '+10 points per correct answer', icon: Scale },
  { title: 'Coins', text: 'Earn coins for every answer', icon: Coins },
  { title: 'Stuck?', text: 'Redeem coins in the shop for power-ups', icon: Store },
  { title: 'Confused?', text: 'Hints unlock after the timer runs out', icon: Lightbulb },
  {
    title: 'Fearless Play',
    text: 'Unlimited attempts allowed, no negative marking!',
    icon: Shield,
  },
];

const RulesModal = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="codex-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Codex of Rules"
    >
      <div className="codex-wrap" onClick={(e) => e.stopPropagation()}>
        <CardFrame variant="relic" pips={5} className="codex-frame">
          <div className="codex-inner">
            <button
              type="button"
              className="codex-close-icon"
              onClick={onClose}
              aria-label="Close rules"
            >
              <X size={20} />
            </button>

            <CardBanner>Codex of Laws</CardBanner>
            <h2 className="codex-title">
              RULES OF THE <span>SANCTUM</span>
            </h2>

            <div className="codex-grid">
              {rulesData.map((rule, index) => {
                const Icon = rule.icon;
                return (
                  <article
                    key={rule.title}
                    className={`codex-rule ${index === 4 ? 'codex-rule--wide' : ''}`}
                  >
                    <div className="codex-rule__head">
                      <Icon size={15} className="codex-rule__icon" />
                      <h3>{rule.title}</h3>
                    </div>
                    <p>{rule.text}</p>
                  </article>
                );
              })}
            </div>

            <button type="button" className="tcg-btn tcg-btn--primary codex-close-btn" onClick={onClose}>
              Seal Codex
            </button>
          </div>
        </CardFrame>
      </div>
    </div>
  );
};

export default RulesModal;
