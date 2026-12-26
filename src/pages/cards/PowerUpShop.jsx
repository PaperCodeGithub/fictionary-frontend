import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Coins, Shield, Store } from 'lucide-react';
import useContext from '../context/UserContext';
import endpoints from '../../utils/APIendpoints';
import { useNavigate, Link } from 'react-router-dom';
import PowerUpShopView from './PowerUpShopView';
import AmbientBackdrop from '../../components/ui/AmbientBackdrop';
import StatePanel from '../../components/ui/StatePanel';
import './PowerUps.css';
import './PowerUpShop.css';

const PowerUpShop = () => {
  const [cards, setCards] = useState({ cardList: [], loaded: true });
  const [userCoins, setUserCoins] = useState(0);
  const [updateState, setUpdateState] = useState(false);
  const [gameLive, setGameLive] = useState(true);
  const gridRef = useRef(null);

  const refreshUpdateState = () => {
    setUpdateState(!updateState);
  };

  const navigate = useNavigate();
  const context = useContext();

  const getCards = () => {
    setCards((prev) => ({ ...prev, loaded: false }));

    fetch(endpoints.CARDS, {
      headers: {
        Authorization: `Token ${context.token || localStorage.getItem('fictionary_token')}`,
      },
    }).then((res) => {
      if (res.status === 401) {
        context.logout();
        navigate('/signin?redirected=true');
        return;
      }
      res.json().then((res) => {
        if (res.game_not_live) {
          setGameLive(false);
          navigate('/?redirected=true');
        } else {
          setCards({
            cardList: res.cards || [],
            loaded: true,
          });
        }
      });
    });
  };

  const getUserCoins = () => {
    fetch(endpoints.GET_USER_COINS, {
      headers: {
        Authorization: `Token ${context.token || localStorage.getItem('fictionary_token')}`,
      },
    }).then((res) => {
      if (res.status === 401) {
        context.logout();
        navigate('/sign-in?redirected=true');
        return;
      }
      res.json().then((res) => {
        setUserCoins(res.coins);
      });
    });
  };

  useEffect(() => {
    if (gameLive) {
      getCards();
      getUserCoins();
    } else {
      navigate('/?redirected=true');
    }
  }, [context.token, updateState, gameLive]);

  const shopCards = cards.cardList.filter(
    (card) => card.aval_cards?.[card.index] !== '1'
  );

  useEffect(() => {
    if (!cards.loaded || shopCards.length === 0 || !gridRef.current) return undefined;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.tcg-shop-item', {
          y: 22,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: 'power3.out',
        });
      }, gridRef);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, [cards.loaded, shopCards.length]);

  return (
    <main className="tcg-page deck-page">
      <AmbientBackdrop showSigil={false} />

      <div className="deck-inner">
        <header className="deck-masthead">
          <div>
            <span className="deck-kicker">The Merchant&apos;s Vault</span>
            <h1 className="deck-heading">
              POWER UP <span>SHOP</span>
            </h1>
          </div>

          <div className="deck-purse" aria-label={`Coin balance: ${userCoins}`}>
            <Coins size={18} className="deck-purse__icon" />
            <div>
              <strong className="tabular-nums">{userCoins}</strong>
              <span>COINS</span>
            </div>
          </div>
        </header>

        <div className="deck-hud-row">
          <div className="deck-switch" role="navigation" aria-label="Arsenal navigation">
            <Link to="/powerups" className="deck-switch__tab">
              <Shield size={14} />
              <span>Your Hand</span>
            </Link>
            <Link to="/powerupshop" className="deck-switch__tab deck-switch__tab--active">
              <Store size={14} />
              <span>The Vault</span>
            </Link>
          </div>
          <div className="deck-stats">
            <div className="deck-count-pill">
              <span>For Sale</span>
              <strong className="tabular-nums">{shopCards.length}</strong>
            </div>
          </div>
        </div>

        {!cards.loaded ? (
          <StatePanel
            variant="loading"
            title="Unlocking the vault..."
            subtitle="Listing available relics for trade."
          />
        ) : shopCards.length === 0 ? (
          <StatePanel
            variant="empty"
            title="Vault is emptied"
            subtitle="You already hold every available relic in your arsenal."
          />
        ) : (
          <div ref={gridRef} className="deck-grid">
            {cards.cardList.map((card, index) => (
              <PowerUpShopView
                key={card.index ?? index}
                card={card}
                refreshUpdateState={refreshUpdateState}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default PowerUpShop;
