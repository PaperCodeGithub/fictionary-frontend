import {
  useEffect,
  useState,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { useNavigate, Link } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";
import {
  ArrowUpRight,
  BookOpen,
  Crown,
  Shield,
  Facebook,
  Instagram,
  Youtube,
  Linkedin,
  MessageCircle,
  Globe,
} from "lucide-react";

import useContext from "../context/UserContext";
import endpoints from "../../utils/APIendpoints";
import HOME_CONFIG from "./HomeConfig";

import "./Home.css";
import Timer from "../../components/Timer/Timer";

import debsocLogo from "/assets/debsoc_logo.png";
import AtmosphericLayer from "./AtmosphericLayer";

// --------------------------------------------------
// STATIC CONTENT
// --------------------------------------------------

const DEFAULT_HINT = "THE CHALLENGE IS LIVE, YOUR DESTINY AWAITS";

const HINTS = {
  play: "STEP INTO THE ARENA AND FACE THE CHALLENGE",
  login: "SIGN IN WITH GOOGLE TO JOIN THE EVENT",
  leaderboard: "SEE WHO STANDS AT THE TOP OF THE BOARD",
  powerups: "LEARN THE ABILITIES YOU CAN USE IN PLAY",
  updates: "READ THE LATEST EVENT ANNOUNCEMENTS",
};

const TITLE_MAIN = "Fiction".split("");
const TITLE_ACCENT = "ary".split("");

// Bats crossing the sky (purely decorative)
const BATS = [
  { top: "11%", duration: 28, delay: 3, scale: 1, drift: -46 },
  { top: "21%", duration: 36, delay: 12, scale: 0.7, drift: 34 },
  { top: "7%", duration: 44, delay: 21, scale: 0.5, drift: -24 },
];

const Home = () => {
  const navigate = useNavigate();
  const context = useContext();

  const homeRef = useRef(null);
  const navRef = useRef(null);

  // Parallax animation references
  const pointerTarget = useRef({ x: 0, y: 0 });
  const pointerCurrent = useRef({ x: 0, y: 0 });
  const animationFrame = useRef(null);

  const [lightning, setLightning] = useState(false);
  const [hint, setHint] = useState(DEFAULT_HINT);

  const [gameLive, setGameLive] = useState({
    game_live: false,
    time_up: false,
    date: new Date(),
  });

  const loggedIn =
    context.token || localStorage.getItem("fictionary_frontend");

  const timeoutDate = useMemo(() => gameLive.date, [gameLive]);

  // --------------------------------------------------
  // GAME STATUS
  // --------------------------------------------------

  const refresh = useCallback(() => {
    fetch(endpoints.CHECK_GAME_LIVE).then((res) => {
      if (res.status === 200) {
        res.json().then((data) => {
          setGameLive((live) => ({
            ...live,
            ...data,
          }));
        });
      }
    });
  }, []);

  useEffect(() => {
    const token =
      context.token || localStorage.getItem("fictionary_frontend");

    if (token && gameLive.game_live) {
      navigate("/start");
    } else if (gameLive.time_up) {
      navigate("/game-finished");
    } else {
      refresh();
    }
  }, [
    context.token,
    gameLive.game_live,
    gameLive.time_up,
    navigate,
    refresh,
  ]);

  // --------------------------------------------------
  // GOOGLE LOGIN
  // --------------------------------------------------

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: (tokenResponse) => {
      fetch(
        `https://www.googleapis.com/oauth2/v3/userinfo?access_token=${tokenResponse.access_token}`
      )
        .then((res) => res.json())
        .then((userInfo) =>
          fetch(endpoints.SOCIAL_LOGIN_TOKEN, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              access_token: tokenResponse.access_token,
              ...userInfo,
            }),
          })
        )
        .then((res) => res.json())
        .then((data) => {
          if (data.token) {
            context.login(data.token);
            navigate("/start");
          }
        });
    },
  });

  // --------------------------------------------------
  // EMBER GENERATION
  // --------------------------------------------------

  const [embers] = useState(() => {
    const config = HOME_CONFIG.embers;

    if (!config.enabled) return [];

    return Array.from({ length: config.count }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * config.maxDelay,
      duration:
        config.minDuration +
        Math.random() * (config.maxDuration - config.minDuration),
      size:
        config.minSize +
        Math.random() * (config.maxSize - config.minSize),
    }));
  });

  // --------------------------------------------------
  // MOUSE PARALLAX
  // --------------------------------------------------

  const animatePointer = useCallback(() => {
    const config = HOME_CONFIG.parallax;

    const smoothing = Math.max(0.01, Math.min(1, config.smoothing));

    const current = pointerCurrent.current;
    const target = pointerTarget.current;

    current.x += (target.x - current.x) * smoothing;
    current.y += (target.y - current.y) * smoothing;

    const element = homeRef.current;

    if (element) {
      element.style.setProperty("--parallax-x", `${current.x}px`);
      element.style.setProperty("--parallax-y", `${current.y}px`);
    }

    const differenceX = Math.abs(target.x - current.x);
    const differenceY = Math.abs(target.y - current.y);

    if (differenceX < 0.05 && differenceY < 0.05) {
      current.x = target.x;
      current.y = target.y;

      if (element) {
        element.style.setProperty("--parallax-x", `${current.x}px`);
        element.style.setProperty("--parallax-y", `${current.y}px`);
      }

      animationFrame.current = null;
      return;
    }

    animationFrame.current = requestAnimationFrame(animatePointer);
  }, []);

  const handlePointerMove = useCallback(
    (event) => {
      if (
        !HOME_CONFIG.parallax.enabled &&
        !HOME_CONFIG.cursorLight.enabled
      ) {
        return;
      }

      if (event.pointerType === "touch") return;

      if (window.matchMedia("(pointer: coarse)").matches) {
        return;
      }

      const element = homeRef.current;
      if (!element) return;

      const rect = element.getBoundingClientRect();

      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      const normalizedX = (x / rect.width - 0.5) * 2;
      const normalizedY = (y / rect.height - 0.5) * 2;

      if (HOME_CONFIG.parallax.enabled) {
        const intensity = HOME_CONFIG.parallax.intensity;

        pointerTarget.current = {
          x: normalizedX * intensity,
          y: normalizedY * intensity,
        };

        if (animationFrame.current === null) {
          animationFrame.current = requestAnimationFrame(animatePointer);
        }
      }

      if (HOME_CONFIG.cursorLight.enabled) {
        element.style.setProperty("--cursor-x", `${x}px`);
        element.style.setProperty("--cursor-y", `${y}px`);
      }
    },
    [animatePointer]
  );

  const handlePointerLeave = useCallback(() => {
    if (HOME_CONFIG.parallax.resetOnLeave) {
      pointerTarget.current = { x: 0, y: 0 };

      if (
        HOME_CONFIG.parallax.enabled &&
        animationFrame.current === null
      ) {
        animationFrame.current = requestAnimationFrame(animatePointer);
      }
    }

    if (HOME_CONFIG.cursorLight.enabled) {
      const element = homeRef.current;

      if (element) {
        element.style.setProperty("--cursor-x", "50%");
        element.style.setProperty("--cursor-y", "50%");
      }
    }
  }, [animatePointer]);

  useEffect(() => {
    return () => {
      if (animationFrame.current !== null) {
        cancelAnimationFrame(animationFrame.current);
      }
    };
  }, []);

  // --------------------------------------------------
  // LIGHTNING
  // --------------------------------------------------

  useEffect(() => {
    const config = HOME_CONFIG.lightning;

    if (!config.enabled) return;

    const timers = new Set();

    const addTimer = (callback, delay) => {
      const timer = setTimeout(() => {
        timers.delete(timer);
        callback();
      }, delay);

      timers.add(timer);
      return timer;
    };

    const triggerLightning = () => {
      setLightning(true);

      addTimer(() => {
        setLightning(false);
      }, config.flashDuration);

      if (Math.random() < config.doubleFlashChance) {
        addTimer(() => {
          setLightning(true);

          addTimer(() => {
            setLightning(false);
          }, config.secondFlashDuration);
        }, config.secondFlashDelay);
      }
    };

    let scheduleTimer;

    const scheduleLightning = () => {
      const delay =
        config.minInterval +
        Math.random() * (config.maxInterval - config.minInterval);

      scheduleTimer = addTimer(() => {
        triggerLightning();
        scheduleLightning();
      }, delay);
    };

    scheduleLightning();

    return () => {
      timers.forEach(clearTimeout);
      timers.clear();
      clearTimeout(scheduleTimer);
    };
  }, []);


  // --------------------------------------------------
  // MENU HINT (changes with hovered / focused option)
  // --------------------------------------------------

  const showHint = useCallback((event) => {
    const option = event.target.closest?.("[data-hint]");
    setHint(option ? option.dataset.hint : DEFAULT_HINT);
  }, []);

  const resetHint = useCallback(() => setHint(DEFAULT_HINT), []);

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <main
      ref={homeRef}
      className={`fic-home ${loggedIn ? "fic-home--nav" : ""} ${
        lightning ? "fic-home--lightning" : ""
      }`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        "--cursor-size": `${HOME_CONFIG.cursorLight.size}px`,
        "--cursor-opacity": HOME_CONFIG.cursorLight.opacity,
      }}
    >
      {/* ---------- World layers (back → front) ---------- */}
      <div className="fic-home__backdrop" aria-hidden="true" />
      <div className="fic-home__moon" aria-hidden="true" />
      <div className="fic-home__shade" aria-hidden="true" />
      <div className="fic-home__rune" aria-hidden="true" />
      <AtmosphericLayer mode="lantern" />

      <div className="fic-home__fog fic-home__fog--a" aria-hidden="true" />
      <div className="fic-home__fog fic-home__fog--b" aria-hidden="true" />

      <div className="fic-home__bats" aria-hidden="true">
        {BATS.map((bat, i) => (
          <span
            key={i}
            className="fic-bat"
            style={{
              "--by": bat.top,
              "--bd": `${bat.duration}s`,
              "--bdelay": `${bat.delay}s`,
              "--bs": bat.scale,
              "--bw": `${bat.drift}px`,
            }}
          >
            
          </span>
        ))}
      </div>

      {HOME_CONFIG.lightning.enabled && (
        <div className="fic-home__lightning" aria-hidden="true" />
      )}

      {HOME_CONFIG.embers.enabled && (
        <div className="fic-home__embers" aria-hidden="true">
          {embers.map((ember) => (
            <span
              key={ember.id}
              style={{
                left: `${ember.left}%`,
                animationDelay: `${ember.delay}s`,
                animationDuration: `${ember.duration}s`,
                width: `${ember.size}px`,
                height: `${ember.size}px`,
              }}
            />
          ))}
        </div>
      )}

      {HOME_CONFIG.cursorLight.enabled && (
        <div className="fic-home__cursor-light" aria-hidden="true" />
      )}

      <div className="fic-home__vignette" aria-hidden="true" />
      <div className="fic-home__grain" aria-hidden="true" />

      
      
      <div className="fic-hud">
        <div className="fic-hud__top">
          <div className="fic-hud__brand">
            <a
              href="https://www.debsocnitdgp.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="fic-hud__logo-link"
              aria-label="DebSoc official website"
            >
              <img
                src={debsocLogo}
                alt="DebSoc logo"
                className="fic-hud__logo"
              />
            </a>

            <span className="fic-hud__eyebrow">
              THE DEBATING SOCIETY PRESENCE
            </span>
          </div>

          <nav className="fic-hud__socials" aria-label="DebSoc social links">
            <a
              href="https://www.facebook.com/debatingsociety3103.nitd"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              title="Facebook"
            >
              <Facebook />
            </a>

            <a
              href="https://www.instagram.com/debsocnitd/profilecard/?igsh=MWk2a25panBrNjJlbQ=="
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              title="Instagram"
            >
              <Instagram />
            </a>

            <a
              href="https://www.youtube.com/@thedebatingsocietynitdurga3689"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              title="YouTube"
            >
              <Youtube />
            </a>

            <a
              href="https://www.linkedin.com/company/debating-society-nit-durgapur/people/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
            >
              <Linkedin />
            </a>

            <a
              href="https://chat.whatsapp.com/BlUYd2SoQxZKda7saRGAyS"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              title="WhatsApp"
            >
              <MessageCircle />
            </a>

            <a
              href="https://www.debsocnitdgp.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Official website"
              title="Official website"
            >
              <Globe />
            </a>
          </nav>
        </div>

        <div className="fic-hud__bottom">
          <div className="fic-hud__hint" aria-live="polite">
            <span key={hint} className="fic-hud__hint-text">
              {hint}
            </span>
          </div>
        </div>
      </div>


      {/* Vertical rail on the right edge */}
      <div className="fic-rail" aria-hidden="true">
        <i />
        <span>A WORLD OF WORDS</span>
        <i />
      </div>

      {/* ---------- Main menu ---------- */}
      <section className="fic-menu" aria-label="Fictionary main menu">
        <div className="fic-menu__content">
          <div className="fic-menu__edition">A WORLD OF WORDS</div>

          <h1 className="fic-menu__title" aria-label="Fictionary">
            <span className="fic-menu__title-main" aria-hidden="true">
              {TITLE_MAIN.map((char, i) => (
                <span
                  key={i}
                  className="fic-menu__letter"
                  style={{ "--i": i }}
                >
                  {char}
                </span>
              ))}
            </span>
            <span className="fic-menu__title-accent" aria-hidden="true">
              {TITLE_ACCENT.map((char, i) => (
                <span
                  key={i}
                  className="fic-menu__letter"
                  style={{ "--i": i + TITLE_MAIN.length }}
                >
                  {char}
                </span>
              ))}
            </span>
          </h1>

          <div className="fic-menu__divider fic-rise" style={{ "--i": 3 }}>
            <i />
            THE ART OF KNOWING
            <i />
          </div>

          <p className="fic-menu__tagline fic-rise" style={{ "--i": 4 }}>
            Enter the unknown.
            <br />
            Question everything. Trust your wit.
          </p>

          <nav
            ref={navRef}
            className="fic-menu__options"
            aria-label="Main menu options"
            onMouseOver={showHint}
            onMouseLeave={resetHint}
            onFocus={showHint}
            onBlur={resetHint}
          >
            {loggedIn ? (
              gameLive.game_live ? (
                <Link
                  to="/play"
                  data-hint={HINTS.play}
                  className="fic-menu__option fic-menu__option--primary fic-rise"
                  style={{ "--i": 5 }}
                >
                  <span className="fic-menu__number">01</span>
                  <span>Enter the arena</span>
                  <ArrowUpRight size={19} />
                </Link>
              ) : (
                <div
                  className="fic-menu__countdown fic-rise"
                  style={{ "--i": 5 }}
                >
                  <span className="fic-menu__status">
                    THE GATES OPEN IN
                  </span>

                  <Timer timer={timeoutDate} refresh={refresh} />
                </div>
              )
            ) : (
              <button
                type="button"
                data-hint={HINTS.login}
                className="fic-menu__option fic-menu__option--primary fic-rise"
                style={{ "--i": 5 }}
                onClick={handleGoogleLogin}
              >
                <span className="fic-menu__number">01</span>
                <span>Begin your journey</span>
                <ArrowUpRight size={19} />
              </button>
            )}

            <Link
              to="/leaderboard"
              data-hint={HINTS.leaderboard}
              className="fic-menu__option fic-rise"
              style={{ "--i": 6 }}
            >
              <span className="fic-menu__number">02</span>
              <span>Hall of legends</span>
              <Crown size={17} />
            </Link>

            <Link
              to="/powerups"
              data-hint={HINTS.powerups}
              className="fic-menu__option fic-rise"
              style={{ "--i": 7 }}
            >
              <span className="fic-menu__number">03</span>
              <span>Arcane abilities</span>
              <Shield size={17} />
            </Link>

            <Link
              to="/updates"
              data-hint={HINTS.updates}
              className="fic-menu__option fic-rise"
              style={{ "--i": 8 }}
            >
              <span className="fic-menu__number">04</span>
              <span>Event chronicles</span>
              <BookOpen size={17} />
            </Link>
          </nav>
        </div>
      </section>
    </main>
  );
};

export default Home;