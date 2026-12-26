import React, { useEffect, useState, useMemo, useRef } from "react";
import useContext from "../context/UserContext";
import { useNavigate } from "react-router-dom";
import endpoints from "../../utils/APIendpoints";
import { Crown, ChevronLeft, ChevronRight } from "lucide-react";
import StatePanel from "../../components/ui/StatePanel";
import styles from "./Leaderboard.module.css";

const PAGE_SIZES = [25, 50];

const resolveAvatarUrl = (raw) => {
  if (!raw || typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("data:")) {
    return trimmed;
  }
  if (trimmed.startsWith("/")) {
    return `${endpoints.BASE_URL}${trimmed}`;
  }
  return trimmed;
};

const LeaderboardAvatar = ({ entry, className }) => {
  const [failed, setFailed] = useState(false);
  const src = resolveAvatarUrl(entry?.avatar);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <span className={`${className} ${styles.fallback}`} aria-hidden="true">
        {entry?.name?.[0]?.toUpperCase() || "?"}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={`${entry?.name || "Player"} avatar`}
      className={className}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
};

const clamp01 = (value) => Math.max(0, Math.min(1, value));
const smoothstep = (t) => t * t * (3 - 2 * t);

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageSize, setPageSize] = useState(25);
  const [page, setPage] = useState(1);
  const [morphProgress, setMorphProgress] = useState(0);
  const [isVerticalMode, setIsVerticalMode] = useState(false);

  const stageRef = useRef(null);
  const token = useContext().token;
  const navigate = useNavigate();

  const getLeaderboard = () => {
    setLoading(true);
    fetch(endpoints.LEADERBOARD, {
      headers: {
        Authorization: `Token ${
          token || localStorage.getItem("fictionary_token")
        }`,
      },
    })
      .then((res) => {
        if (res.status === 401) {
          navigate("/sign-in?redirected=true");
        } else {
          res.json().then((data) => {
            if (data.game_not_live) navigate("/?redirected=true");
            else {
              setLeaderboard(data.leaderboard || []);
              setPage(1);
            }
          });
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    getLeaderboard();
  }, [token]);

  const totalPages = Math.max(1, Math.ceil(leaderboard.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const isFirstPage = safePage === 1;

  useEffect(() => {
    if (!isFirstPage || loading || leaderboard.length === 0) {
      setMorphProgress(0);
      setIsVerticalMode(false);
      return undefined;
    }

    let rafId = null;

    const updateMorph = () => {
      rafId = null;
      const y = window.scrollY || window.pageYOffset || 0;
      const travel = 420;
      const eased = smoothstep(clamp01((y - 40) / travel));
      setMorphProgress(eased);

      setIsVerticalMode((prev) => {
        if (!prev && eased >= 0.78) return true;
        if (prev && eased <= 0.34) return false;
        return prev;
      });
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(updateMorph);
    };

    updateMorph();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, [isFirstPage, loading, leaderboard.length]);

  const pageSlice = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return leaderboard.slice(start, start + pageSize).map((entry, idx) => ({
      entry,
      rank: start + idx + 1,
    }));
  }, [leaderboard, safePage, pageSize]);

  const topPoints = useMemo(
    () => Math.max(Number(leaderboard[0]?.points) || 1, 1),
    [leaderboard]
  );

  const leader = isFirstPage ? pageSlice[0]?.entry : null;
  const runnersUp = isFirstPage ? pageSlice.slice(1, 3) : [];
  const topThreeForVertical = isFirstPage ? pageSlice.slice(0, 3) : [];
  const ledgerRows = isFirstPage ? pageSlice.slice(3) : pageSlice;

  const handlePageSizeChange = (size) => {
    setPageSize(size);
    setPage(1);
    setMorphProgress(0);
    setIsVerticalMode(false);
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    setMorphProgress(0);
    setIsVerticalMode(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const renderAvatar = (entry, className) => (
    <LeaderboardAvatar entry={entry} className={className} />
  );

  const stageStyle = {
    "--morph": isFirstPage ? morphProgress.toFixed(4) : "1",
  };

  return (
    <main className={styles.folio}>
      <div className={styles.backdrop} aria-hidden="true" />

      <div className={styles.inner}>
        <header className={styles.masthead}>
          <div>
            <span className={styles.kicker}>CODEX OF RENOWN</span>
            <h1 className={styles.heading}>
              FICTION<span>ARY</span> STANDINGS
            </h1>
          </div>

          {!loading && leaderboard.length > 0 && (
            <div className={styles.controls}>
              <div
                className={styles.sizes}
                role="group"
                aria-label="Entries per page"
              >
                {PAGE_SIZES.map((size) => (
                  <button
                    key={size}
                    type="button"
                    className={`${styles.sizeBtn} ${
                      pageSize === size ? styles.sizeBtnActive : ""
                    }`}
                    onClick={() => handlePageSizeChange(size)}
                  >
                    {size} / PAGE
                  </button>
                ))}
              </div>
              <div className={styles.count}>
                <strong>{leaderboard.length}</strong>
                <span>INSCRIBED</span>
              </div>
            </div>
          )}
        </header>

        {loading ? (
          <StatePanel
            variant="loading"
            title="Unsealing the chronicle..."
            subtitle="Gathering the standings of every contender."
          />
        ) : leaderboard.length === 0 ? (
          <StatePanel
            variant="empty"
            title="No names have been carved yet"
            subtitle="Be the first to conquer a trial and claim the sovereign seat."
          />
        ) : (
          <>
            <div
              ref={stageRef}
              style={stageStyle}
              className={`${styles.split} ${
                !isFirstPage || isVerticalMode ? styles.splitVertical : ""
              }`}
            >
              {leader && (
                <div
                  className={`${styles.sovereignSlot} ${
                    isVerticalMode ? styles.sovereignSlotCollapsed : ""
                  }`}
                >
                  <aside
                    className={`${styles.sovereign} ${
                      isVerticalMode ? styles.sovereignMorphOut : ""
                    }`}
                    aria-label="First place"
                  >
                    <div className={styles.sovereignTop}>
                      <span className={styles.sovereignCrown}>
                        <Crown size={16} strokeWidth={1.8} />
                        <span>SOVEREIGN</span>
                      </span>
                      <span className={styles.romanTag}>I</span>
                    </div>

                    <div className={styles.sovereignPlate}>
                      {renderAvatar(leader, styles.sovereignImg)}
                      <div className={styles.sovereignVeil} />
                      <div className={styles.sovereignAura} aria-hidden="true" />
                      <div className={styles.sovereignCaption}>
                        <h2 className={styles.sovereignName}>{leader.name}</h2>
                        <div className={styles.waxStamp}>
                          <strong>{leader.points}</strong>
                          <small>PTS</small>
                        </div>
                      </div>
                    </div>

                    <p className={styles.sovereignNote}>
                      Highest recorded score in the current trial.
                    </p>
                  </aside>
                </div>
              )}

              <section className={styles.scroll} aria-label="Leaderboard rankings">
                {runnersUp.length > 0 && (
                  <div
                    className={`${styles.vanguards} ${
                      isVerticalMode ? styles.vanguardsMorphOut : ""
                    }`}
                  >
                    {runnersUp.map(({ entry, rank }) => {
                      const ratio = Math.min(
                        100,
                        Math.round(
                          ((Number(entry.points) || 0) / topPoints) * 100
                        )
                      );
                      return (
                        <article
                          key={entry.id ?? `${entry.name}-${rank}`}
                          className={`${styles.vanguard} ${
                            rank === 2 ? styles.tier2 : styles.tier3
                          }`}
                        >
                          <div className={styles.vanguardMeta}>
                            <span className={styles.romanTag}>
                              {rank === 2 ? "II" : "III"}
                            </span>
                            <span className={styles.vanguardPts}>
                              {entry.points} PTS
                            </span>
                          </div>
                          <div className={styles.vanguardBody}>
                            {renderAvatar(entry, styles.vanguardAvatar)}
                            <div className={styles.vanguardInfo}>
                              <h3 className={styles.vanguardName}>
                                {entry.name}
                              </h3>
                              <div className={styles.meter} aria-hidden="true">
                                <i style={{ width: `${ratio}%` }} />
                              </div>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}

                {isFirstPage &&
                  isVerticalMode &&
                  topThreeForVertical.length > 0 && (
                    <ol className={`${styles.thread} ${styles.threadTopThree}`}>
                      {topThreeForVertical.map(({ entry, rank }, i) => {
                        const ratio = Math.min(
                          100,
                          Math.round(
                            ((Number(entry.points) || 0) / topPoints) * 100
                          )
                        );
                        return (
                          <li
                            key={entry.id ?? `top-${entry.name}-${rank}`}
                            className={`${styles.entry} ${styles.entryMedal} ${
                              styles[`medal${rank}`]
                            }`}
                            style={{ "--i": i }}
                          >
                            <span className={styles.entryRank}>
                              {rank === 1 ? (
                                <Crown size={15} strokeWidth={1.9} />
                              ) : (
                                String(rank).padStart(2, "0")
                              )}
                            </span>

                            <div className={styles.entryWho}>
                              {renderAvatar(entry, styles.entryAvatar)}
                              <div className={styles.entryText}>
                                <span className={styles.entryName}>
                                  {entry.name}
                                </span>
                                <span
                                  className={`${styles.meter} ${styles.meterThin}`}
                                  aria-hidden="true"
                                >
                                  <i style={{ width: `${ratio}%` }} />
                                </span>
                              </div>
                            </div>

                            <span className={styles.entryScore}>
                              {entry.points}
                            </span>
                          </li>
                        );
                      })}
                    </ol>
                  )}

                {ledgerRows.length > 0 && (
                  <ol className={styles.thread}>
                    {ledgerRows.map(({ entry, rank }, i) => {
                      const ratio = Math.min(
                        100,
                        Math.round(
                          ((Number(entry.points) || 0) / topPoints) * 100
                        )
                      );
                      return (
                        <li
                          key={entry.id ?? `${entry.name}-${rank}`}
                          className={styles.entry}
                          style={{ "--i": i }}
                        >
                          <span className={styles.entryRank}>
                            {String(rank).padStart(2, "0")}
                          </span>

                          <div className={styles.entryWho}>
                            {renderAvatar(entry, styles.entryAvatar)}
                            <div className={styles.entryText}>
                              <span className={styles.entryName}>
                                {entry.name}
                              </span>
                              <span
                                className={`${styles.meter} ${styles.meterThin}`}
                                aria-hidden="true"
                              >
                                <i style={{ width: `${ratio}%` }} />
                              </span>
                            </div>
                          </div>

                          <span className={styles.entryScore}>
                            {entry.points}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </section>
            </div>

            {totalPages > 1 && (
              <nav className={styles.pager} aria-label="Leaderboard pages">
                <button
                  type="button"
                  className={styles.pageBtn}
                  disabled={safePage <= 1}
                  onClick={() => handlePageChange(Math.max(1, safePage - 1))}
                >
                  <ChevronLeft size={15} />
                  <span>Prev</span>
                </button>

                <span className={styles.pageStatus}>
                  FOLIO <strong>{safePage}</strong> OF{" "}
                  <strong>{totalPages}</strong>
                </span>

                <button
                  type="button"
                  className={styles.pageBtn}
                  disabled={safePage >= totalPages}
                  onClick={() =>
                    handlePageChange(Math.min(totalPages, safePage + 1))
                  }
                >
                  <span>Next</span>
                  <ChevronRight size={15} />
                </button>
              </nav>
            )}
          </>
        )}
      </div>
    </main>
  );
};

export default Leaderboard;