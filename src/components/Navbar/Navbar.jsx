import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Menu,
  X,
  LogOut,
  ScrollText,
  Swords,
  Crown,
  Shield,
  Store,
  BookOpen,
} from 'lucide-react';
import styles from './NavBar.module.css';
import useContext from '../../pages/context/UserContext';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import endpoints from '../../utils/APIendpoints';

const links = [
  { label: 'Play', shortLabel: 'Play', path: '/play', icon: Swords },
  { label: 'Leaderboard', shortLabel: 'Ranks', path: '/leaderboard', icon: Crown },
  { label: 'Power-ups', shortLabel: 'Cards', path: '/powerups', icon: Shield },
  { label: 'The Shop', shortLabel: 'Shop', path: '/powerupshop', icon: Store },
  { label: 'Chronicles', shortLabel: 'Feed', path: '/updates', icon: BookOpen },
  { label: 'Rules', shortLabel: 'Codex', path: '/rules', icon: ScrollText, desktopOnly: true },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [, setGameLive] = useState({
    game_live: false,
    time_up: false,
    date: new Date(),
  });
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });

  const headerRef = useRef(null);
  const navRef = useRef(null);
  const linkRefs = useRef({});
  const menuRef = useRef(null);

  const context = useContext();
  const navigate = useNavigate();
  const location = useLocation();

  const refresh = useCallback(() => {
    fetch(endpoints.CHECK_GAME_LIVE).then((res) => {
      if (res.status === 200) {
        res.json().then((data) => setGameLive((prev) => ({ ...prev, ...data })));
      }
    });
  }, []);

  useEffect(() => {
    const token = context.token || localStorage.getItem('fictionary_frontend');
    if (!token) refresh();
  }, [context.token, refresh]);

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event) => event.key === 'Escape' && setIsOpen(false);
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const dockLinks = links.filter((l) => !l.desktopOnly);

  const syncIndicator = useCallback(() => {
    const navEl = navRef.current;
    const activeEl = linkRefs.current[location.pathname];
    if (!navEl || !activeEl) {
      setIndicator((prev) => ({ ...prev, ready: false }));
      return;
    }
    const navRect = navEl.getBoundingClientRect();
    const itemRect = activeEl.getBoundingClientRect();
    setIndicator({
      left: itemRect.left - navRect.left,
      width: itemRect.width,
      ready: true,
    });
  }, [location.pathname]);

  useEffect(() => {
    syncIndicator();
    window.addEventListener('resize', syncIndicator);
    return () => window.removeEventListener('resize', syncIndicator);
  }, [syncIndicator]);

  const handleLogout = () => {
    context.logout();
    navigate('/');
  };

  if (!context.token && !localStorage.getItem('fictionary_frontend')) return null;

  const navItems = (mobile = false) =>
    links.map((item) => {
      const isActive = location.pathname === item.path;
      const Icon = item.icon;
      return (
        <Link
          key={item.path}
          ref={
            !mobile
              ? (node) => {
                  if (node) linkRefs.current[item.path] = node;
                }
              : undefined
          }
          to={item.path}
          className={`${styles.navLink} ${isActive ? styles.active : ''}`}
        >
          {mobile && <Icon size={16} />}
          <span>{item.label}</span>
        </Link>
      );
    });

  return (
    <>
      <div className={styles.stickyWrap}>
        <header ref={headerRef} className={styles.header}>
          <button
            className={styles.brand}
            onClick={() => navigate('/')}
            aria-label="Fictionary home"
          >
            <span className={styles.crestDiamond} aria-hidden="true" />
            <span>
              FICTION<span className={styles.brandAccent}>ARY</span>
            </span>
          </button>

          <nav ref={navRef} className={styles.desktopNav} aria-label="Main navigation">
            <span
              className={styles.glider}
              aria-hidden="true"
              style={{
                opacity: indicator.ready ? 1 : 0,
                transform: `translate3d(${indicator.left}px, 0, 0)`,
                width: `${indicator.width}px`,
              }}
            />
            {navItems(false)}
            <button type="button" className={styles.logout} onClick={handleLogout}>
              <LogOut size={14} />
              <span>Log out</span>
            </button>
          </nav>

          <div className={styles.mobileActions}>
            <Link
              to="/rules"
              className={styles.iconBtn}
              aria-label="Open Codex of Rules"
            >
              <ScrollText size={18} />
            </Link>
            <button
              type="button"
              className={styles.iconBtn}
              onClick={() => setIsOpen((value) => !value)}
              aria-label={isOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isOpen}
            >
              {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </header>
      </div>

      {/* Mobile thumb-friendly bottom dock */}
      <nav className={styles.mobileDock} aria-label="Quick navigation">
        {dockLinks.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`${styles.dockItem} ${isActive ? styles.dockActive : ''}`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={18} strokeWidth={isActive ? 2.1 : 1.7} />
              <span>{item.shortLabel}</span>
            </Link>
          );
        })}
      </nav>

      {/* Collapsible Grimoire Drawer on mobile */}
      {isOpen && (
        <div className={styles.mobileOverlay} onClick={() => setIsOpen(false)}>
          <nav
            ref={menuRef}
            className={styles.mobilePanel}
            onClick={(event) => event.stopPropagation()}
            aria-label="Grimoire menu"
          >
            <div className={styles.mobileHeader}>
              <div className={styles.mobileEyebrow}>The Sanctum</div>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={() => setIsOpen(false)}
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>
            <div className={styles.mobileRule} />
            {navItems(true)}
            <div className={styles.mobileFooter}>
              <button type="button" className={styles.logout} onClick={handleLogout}>
                <LogOut size={15} />
                <span>Leave Sanctum</span>
              </button>
            </div>
          </nav>
        </div>
      )}
    </>
  );
};

export default Navbar;
