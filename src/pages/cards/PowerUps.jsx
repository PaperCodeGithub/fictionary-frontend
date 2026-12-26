import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Coins, Shield, Store } from 'lucide-react';
import useContext from '../context/UserContext';
import endpoints from '../../utils/APIendpoints';
import { useNavigate, Link } from 'react-router-dom';
import PowerUpsViews from './PowerUpsView';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AmbientBackdrop from '../../components/ui/AmbientBackdrop';
import StatePanel from '../../components/ui/StatePanel';
import './GamingToast.css';
import './PowerUps.css';

const PowerUps = () => {
  const [cards, setCards] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userCoins, setUserCoins] = useState(0);
  const [updateState, setUpdateState] = useState(false);
  const gridRef = useRef(null);

  const refreshUpdateState = () => {
    setUpdateState(!updateState);
  };

  const navigate = useNavigate();
  const context = useContext();

  const getCards = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(endpoints.CARDS, {
        headers: {
          Authorization: `Token ${context.token || localStorage.getItem('fictionary_token')}`,
        },
      });

      if (response.status === 401) {
        context.logout();
        navigate('/signin?redirected=true');
        return;
      }

      const data = await response.json();
      setCards(data.cards || []);
    } catch (error) {
      console.error('Error fetching cards:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const showCardRedeemedAlert = (cardDescription) => {
    toast(`Relic invoked: ${cardDescription}`, {
      position: 'top-center',
      autoClose: 3000,
      hideProgressBar: true,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      className: 'gaming-toast',
    });
  };

  const getUserCoins = async () => {
    try {
      const response = await fetch(endpoints.GET_USER_COINS, {
        headers: {
          Authorization: `Token ${context.token || localStorage.getItem('fictionary_token')}`,
        },
      });

      if (response.status === 401) {
        context.logout();
        navigate('/sign-in?redirected=true');
        return;
      }

      const data = await response.json();
      setUserCoins(data.coins || 0);
    } catch (error) {
      console.error('Error fetching user coins:', error);
    }
  };

  useEffect(() => {
    getCards();
    getUserCoins();
  }, [context.token, updateState]);

  const availableCards = cards.filter(
    (card) => card.aval_cards && card.aval_cards.includes('1')
  );

  useEffect(() => {
    if (isLoading || availableCards.length === 0 || !gridRef.current) return undefined;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.tcg-deck-item', {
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
  }, [isLoading, availableCards.length]);

  return (
    <main className="tcg-page deck-page">
      <AmbientBackdrop showSigil={false} />
      <ToastContainer theme="dark" />

      <div className="deck-inner">
        <header className="deck-masthead">
          <div>
            <span className="deck-kicker">Your Arsenal</span>
            <h1 className="deck-heading">
              ARCANE <span>CARDS</span>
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
            <Link to="/powerups" className="deck-switch__tab deck-switch__tab--active">
              <Shield size={14} />
              <span>Your Hand</span>
            </Link>
            <Link to="/powerupshop" className="deck-switch__tab">
              <Store size={14} />
              <span>The Vault</span>
            </Link>
          </div>
          <div className="deck-stats">
            <div className="deck-count-pill">
              <span>Ready</span>
              <strong className="tabular-nums">{availableCards.length}</strong>
            </div>
          </div>
        </div>

        {isLoading ? (
          <StatePanel
            variant="loading"
            title="Gathering your deck..."
            subtitle="Inspecting active arcane relics."
          />
        ) : availableCards.length === 0 ? (
          <StatePanel
            variant="empty"
            title="Your hand is empty"
            subtitle="Visit the shop to acquire relics with the coins you earn."
            action={
              <Link to="/powerupshop" className="tcg-btn tcg-btn--primary">
                Visit The Shop
              </Link>
            }
          />
        ) : (
          <div ref={gridRef} className="deck-grid">
            {availableCards.map((card, index) => (
              <div key={card.index ?? index} className="tcg-deck-item">
                <PowerUpsViews
                  card={card}
                  refreshUpdateState={refreshUpdateState}
                  onCardRedeemed={showCardRedeemedAlert}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default PowerUps;
