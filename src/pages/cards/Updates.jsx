import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Radio, ScrollText } from 'lucide-react';
import './Updates.css';
import UpdatePoint from './UpdatePoint';
import endpoints from '../../utils/APIendpoints';
import { useNavigate } from 'react-router-dom';
import useContext from '../context/UserContext';
import AmbientBackdrop from '../../components/ui/AmbientBackdrop';
import StatePanel from '../../components/ui/StatePanel';

const Updates = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const listRef = useRef(null);
  const { token } = useContext(useContext);
  const navigate = useNavigate();

  const getLeaderboard = () => {
    setLoading(true);
    fetch(endpoints.GET_UPDATES, {
      headers: {
        Authorization: `Token ${
          token || localStorage.getItem('fictionary_token')
        }`,
      },
    })
      .then((res) => {
        if (res.status === 401) {
          navigate('/signin?redirected=true');
          return null;
        }
        return res.json();
      })
      .then((res) => {
        if (res?.game_not_live) {
          navigate('/?redirected=true');
        } else if (res?.updates) {
          setLeaderboard(res.updates);
        }
      })
      .catch((error) => {
        console.error('Error fetching updates:', error);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    getLeaderboard();
  }, [token]);

  useEffect(() => {
    if (loading || leaderboard.length === 0 || !listRef.current) return undefined;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.chronicles-item', {
          x: -16,
          opacity: 0,
          duration: 0.45,
          stagger: 0.06,
          ease: 'power3.out',
        });
      }, listRef);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, [loading, leaderboard.length]);

  return (
    <main className="tcg-page chronicles-page">
      <AmbientBackdrop showSigil={false} />

      <div className="chronicles-inner">
        <header className="chronicles-masthead">
          <div>
            <span className="deck-kicker">Battle Ledger</span>
            <h1 className="deck-heading">
              CHRONICLES <span>FEED</span>
            </h1>
            <p className="chronicles-subtitle">
              Every invoked relic echoes across the realm. Track live events along the spine below.
            </p>
          </div>

          <div className="chronicles-live-badge">
            <Radio size={14} className="chronicles-live-icon" />
            <span>Realm Active</span>
            <strong className="tabular-nums">{leaderboard.length}</strong>
          </div>
        </header>

        {loading ? (
          <StatePanel
            variant="loading"
            title="Reading the chronicle..."
            subtitle="Fetching recent relic invocations."
          />
        ) : leaderboard.length === 0 ? (
          <StatePanel
            variant="empty"
            title="The pages remain silent"
            subtitle="Entries appear here whenever a contender invokes a power card."
          />
        ) : (
          <div className="chronicles-board">
            <div className="chronicles-spine" aria-hidden="true" />
            <ol ref={listRef} className="chronicles-list">
              {leaderboard.map((elem, index) => (
                <li key={elem.id || index} className="chronicles-item">
                  <span className="chronicles-node" aria-hidden="true">
                    <ScrollText size={12} />
                  </span>
                  <UpdatePoint
                    text={elem.update_text}
                    player={elem.player}
                    points={elem.points}
                    isIncrease={elem.isIncrease}
                  />
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </main>
  );
};

export default Updates;
