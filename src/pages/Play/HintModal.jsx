import styles from './HintModel.module.css';
import { useState, useEffect, useRef } from 'react';
import { X, Sparkles, Eye } from 'lucide-react';
import endpoints from '../../utils/APIendpoints';
import useContext from '../context/UserContext';
import CardFrame, { CardBanner } from '../../components/ui/CardFrame';

const formatClue = (raw) => {
  let nextClue = typeof raw === 'string' ? raw : '';
  while (nextClue.indexOf('\n') > -1) {
    nextClue = nextClue.replace('\n', '<br />');
  }
  const start = nextClue.indexOf('__linkstart__');
  const end = nextClue.indexOf('__linkend__');
  if (start > -1 && end > -1) {
    nextClue =
      nextClue.slice(0, start) +
      '<a href="' +
      nextClue.slice(start + 13, end) +
      '" target="blank">' +
      nextClue.slice(start + 13, end) +
      '</a>' +
      nextClue.slice(end + 11);
  }
  return nextClue;
};

export default function HintModal(props) {
  const [modalOpen, setModalOpen] = useState(props.open);
  const [phase, setPhase] = useState('sealed'); // sealed | flipping | revealed
  const [clue, setClue] = useState('');
  const [loaded, setLoaded] = useState(false);
  const timersRef = useRef([]);
  const token = useContext().token;

  const clearTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    clearTimers();
    setModalOpen(props.open);

    if (!props.open) {
      setLoaded(false);
      setPhase('sealed');
      setClue('');
      return undefined;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    setLoaded(false);
    setPhase(prefersReduced ? 'revealed' : 'sealed');
    const startedAt = Date.now();

    fetch(endpoints.CLUE, {
      headers: {
        Authorization: `Token ${token}`,
      },
    })
      .then((res) =>
        res.json().then((serverResponse) => {
          if (res.status === 200) {
            if (serverResponse.success) {
              setClue(formatClue(serverResponse.clue));
            } else {
              setClue(
                Array.isArray(serverResponse.message)
                  ? serverResponse.message.join(' ')
                  : serverResponse.message || 'The oracle remains silent.'
              );
            }
            setLoaded(true);

            if (prefersReduced) {
              setPhase('revealed');
              return;
            }

            // Ensure a brief theatrical ritual beat before breaking the seal
            const elapsed = Date.now() - startedAt;
            const wait = Math.max(0, 780 - elapsed);
            const t1 = window.setTimeout(() => {
              setPhase('flipping');
              const t2 = window.setTimeout(() => {
                setPhase('revealed');
              }, 360);
              timersRef.current.push(t2);
            }, wait);
            timersRef.current.push(t1);
          }
        })
      )
      .catch(() => {
        setClue('The oracle could not be reached. Please try again.');
        setLoaded(true);
        setPhase('revealed');
      });

    return clearTimers;
  }, [props.open, token]);

  useEffect(() => {
    if (!modalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setModalOpen(false);
        props.onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, props]);

  const handleClose = () => {
    clearTimers();
    setModalOpen(false);
    props.onClose();
  };

  if (!modalOpen) return null;

  const isFlipped = phase === 'flipping' || phase === 'revealed';

  return (
    <div
      className={styles.overlay}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Oracle Clue Card"
    >
      {/* Arcane background aura & expanding seal pulse */}
      <div className={styles.aura} aria-hidden="true" />
      {phase === 'flipping' && <div className={styles.burst} aria-hidden="true" />}

      <div
        id="hintModalBox"
        className={styles.stage}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`${styles.card3d} ${isFlipped ? styles.card3dFlipped : ''}`}>
          {/* FRONT (SEALED ORACLE BACK) */}
          <div className={`${styles.face} ${styles.faceBack}`} aria-hidden={isFlipped}>
            <CardFrame variant="obsidian" pips={3} className={styles.frameFull}>
              <div className={styles.sealedInner}>
                <div className={styles.runeCircle} aria-hidden="true">
                  <span className={styles.runeDash} />
                  <div className={styles.waxSeal}>
                    <Eye size={26} strokeWidth={1.5} />
                  </div>
                </div>
                <CardBanner>Breaking the Seal</CardBanner>
                <p className={styles.sealedNote}>
                  {loaded ? 'The oracle speaks...' : 'Summoning the whispered clue...'}
                </p>
                <div className={styles.sparkRow} aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </CardFrame>
          </div>

          {/* BACK (REVEALED CLUE FACE) */}
          <div className={`${styles.face} ${styles.faceFront}`} aria-hidden={!isFlipped}>
            <CardFrame variant="relic" pips={5} className={styles.frameFull}>
              <div className={styles.revealedInner}>
                <button
                  type="button"
                  className={styles.closeBtn}
                  onClick={handleClose}
                  aria-label="Close clue"
                >
                  <X size={18} />
                </button>

                <div className={styles.oracleEmblem} aria-hidden="true">
                  <Sparkles size={20} strokeWidth={1.6} />
                </div>

                <CardBanner>Whispered Clue</CardBanner>

                <div className={styles.clueScroll}>
                  <p
                    className={styles.clueText}
                    dangerouslySetInnerHTML={{ __html: clue }}
                  />
                </div>

                <button
                  type="button"
                  className="tcg-btn tcg-btn--primary"
                  onClick={handleClose}
                  style={{ width: '100%' }}
                >
                  Return to Table
                </button>
              </div>
            </CardFrame>
          </div>
        </div>
      </div>
    </div>
  );
}
