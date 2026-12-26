import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import Leaderboard from './pages/Leaderboard/Leaderboard';
import Home from './pages/Home/Home';
import Login from './pages/Login/Login';
import PowerUps from './pages/cards/PowerUps';
import PowerUpShop from './pages/cards/PowerUpShop';
import Question from './pages/Play/Question';
import Navbar from './components/Navbar/Navbar';
import GameFinished from './pages/finish/game-finished';
import Updates from './pages/cards/Updates';
import RulesPage from './pages/Rules/RulesPage';
import StartPage from './pages/Start/StartPage';
import AmbientBackdrop from './components/ui/AmbientBackdrop';
import CardFrame, { CardBanner } from './components/ui/CardFrame';
import IntroCurtain from './components/game/IntroCurtain';
import PageTransition from './components/game/PageTransition';
import SanctumAtmosphere from './components/game/SanctumAtmosphere';

const NotFound = () => (
  <main className="tcg-page" style={{ display: 'grid', placeItems: 'center' }}>
    <AmbientBackdrop />
    <div style={{ width: 'min(460px, 100%)' }}>
      <CardFrame variant="relic" pips={3}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: '16px',
            padding: '40px 28px 20px',
          }}
        >
          <CardBanner>Lost Folio</CardBanner>
          <h1
            style={{
              margin: 0,
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(36px, 8vw, 52px)',
              color: 'var(--text-ivory)',
            }}
          >
            404
          </h1>
          <p
            style={{
              margin: 0,
              fontFamily: 'var(--font-body)',
              fontSize: '18px',
              color: 'var(--text-muted)',
            }}
          >
            This passage does not exist in the sanctum archive.
          </p>
          <Link to="/" className="tcg-btn tcg-btn--primary" style={{ marginTop: '6px' }}>
            Return Home
          </Link>
        </div>
      </CardFrame>
    </div>
  </main>
);

const App = () => {
  return (
    <Router>
      <SanctumAtmosphere />
      <IntroCurtain />
      <Navbar />
      <PageTransition>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/start" element={<StartPage />} />
          <Route path="/play" element={<Question />} />
          <Route path="/sign-in" element={<Login />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/powerups" element={<PowerUps />} />
          <Route path="/powerupshop" element={<PowerUpShop />} />
          <Route path="/game-finished" element={<GameFinished />} />
          <Route path="/updates" element={<Updates />} />
          <Route path="/rules" element={<RulesPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </PageTransition>
    </Router>
  );
};

export default App;
