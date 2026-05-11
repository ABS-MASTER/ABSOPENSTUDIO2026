import { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import { get, onValue, ref, runTransaction } from 'firebase/database';
import { db, missingFirebaseKeys } from './firebase.js';
import { playBellSound, startDrumrollSound } from './sounds.js';

const ADMIN_PASSWORD_HASH = 'fd37075990f6e1daa83c5b045869854b7ed136faf2bc1ac1414be937a11cd72c';
const WINNER_STORAGE_KEY = 'abs-ku-restaurant-winner-history';

function navigateTo(path) {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

async function sha256(text) {
  const encodedText = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', encodedText);
  return Array.from(new Uint8Array(hashBuffer))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

function getWinnerHistory() {
  try {
    return JSON.parse(localStorage.getItem(WINNER_STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveWinnerHistory(nextHistory) {
  localStorage.setItem(WINNER_STORAGE_KEY, JSON.stringify(nextHistory));
}

function participantsFromSnapshot(snapshot) {
  const raw = snapshot.val() || {};
  return Object.entries(raw)
    .map(([studentId, value]) => ({
      studentId,
      createdAt: value?.createdAt || 0
    }))
    .sort((a, b) => a.createdAt - b.createdAt);
}

function FirebaseNotice() {
  if (missingFirebaseKeys.length === 0) return null;

  return (
    <div className="firebase-notice" role="alert">
      <strong>Firebase 설정이 아직 비어 있어요.</strong>
      <span>
        프로젝트 폴더의 <code>.env.local</code> 또는 Vercel 환경변수에 Firebase 설정값을 넣으면 저장 기능이 작동합니다.
      </span>
    </div>
  );
}

function StudentPage() {
  const [studentId, setStudentId] = useState('');
  const [status, setStatus] = useState({ type: 'idle', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const onlyNumbers = event.target.value.replace(/[^0-9]/g, '').slice(0, 9);
    setStudentId(onlyNumbers);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!db) {
      setStatus({ type: 'error', message: 'Firebase 설정을 먼저 완료해야 학번 저장이 가능합니다.' });
      return;
    }

    if (studentId.length !== 9) {
      setStatus({ type: 'error', message: '학번은 숫자 9자리로 입력해주세요.' });
      return;
    }

    setIsSubmitting(true);
    setStatus({ type: 'idle', message: '' });

    try {
      const participantRef = ref(db, `participants/${studentId}`);
      const result = await runTransaction(participantRef, (currentData) => {
        if (currentData !== null) return;
        return {
          studentId,
          createdAt: Date.now()
        };
      });

      if (!result.committed) {
        setStatus({ type: 'error', message: '이미 입력된 학번입니다. 한 번 입력한 학번은 다시 입력할 수 없어요.' });
        return;
      }

      setStatus({ type: 'success', message: '입장이 완료되었습니다! 포춘쿠키의 행운을 기다려주세요.' });
      setStudentId('');
    } catch (error) {
      console.error(error);
      setStatus({ type: 'error', message: '저장 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="page poster-page student-page">
      <FirebaseNotice />

      <button className="admin-link" type="button" onClick={() => navigateTo('/admin')}>
        관리자모드
      </button>

      <section className="entry-card" aria-label="학번 입력">
        <div className="mini-label">2026 ABS OPEN STUDIO</div>
        <h1 className="main-title" aria-label="괴담 KU스토랑">
          <span className="title-orange">괴담</span>
          <span className="title-yellow">KU</span>
          <span className="title-red">스토랑</span>
        </h1>
        <p className="subtitle">THRILLER FORTUNE RESTAURANT</p>

        <form className="student-form" onSubmit={handleSubmit}>
          <label htmlFor="studentId">학번을 입력해주세요</label>
          <input
            id="studentId"
            value={studentId}
            onChange={handleChange}
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={9}
            placeholder="학번을 입력해주세요"
            autoComplete="off"
          />
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? '저장 중...' : '포춘쿠키 응모하기'}
          </button>
        </form>

        {status.message && (
          <p className={`status-message ${status.type}`}>
            {status.message}
          </p>
        )}

        <div className="event-info-grid">
          <div>
            <span>위치</span>
            <strong>건국대학교 노천극장</strong>
          </div>
          <div>
            <span>일시</span>
            <strong>2026.05.19 15:00 ~ 17:00</strong>
          </div>
        </div>
      </section>
    </main>
  );
}

function AdminLogin({ onLogin }) {
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const handleLogin = async (event) => {
    event.preventDefault();
    const inputHash = await sha256(password);

    if (inputHash === ADMIN_PASSWORD_HASH) {
      sessionStorage.setItem('abs-ku-restaurant-admin', 'true');
      onLogin();
      return;
    }

    setMessage('비밀번호가 올바르지 않습니다.');
  };

  return (
    <main className="page poster-page admin-page">
      <FirebaseNotice />
      <button className="admin-link" type="button" onClick={() => navigateTo('/')}>
        학번 입력 화면
      </button>

      <section className="login-card">
        <div className="mini-label">MANAGER MODE</div>
        <h1>관리자모드 입장</h1>
        <p>비밀번호를 입력하면 추첨 화면으로 이동합니다.</p>

        <form className="student-form" onSubmit={handleLogin}>
          <label htmlFor="adminPassword">비밀번호</label>
          <input
            id="adminPassword"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="비밀번호를 입력해주세요"
            autoComplete="current-password"
          />
          <button type="submit">입장하기</button>
        </form>

        {message && <p className="status-message error">{message}</p>}
      </section>
    </main>
  );
}

function AdminPage() {
  const [participants, setParticipants] = useState([]);
  const [phase, setPhase] = useState('idle');
  const [winner, setWinner] = useState('');
  const [drawMessage, setDrawMessage] = useState('종을 누르면 포춘쿠키가 열립니다.');
  const [isDrawing, setIsDrawing] = useState(false);
  const [localWinnerHistory, setLocalWinnerHistory] = useState(getWinnerHistory);

  useEffect(() => {
    if (!db) return undefined;

    const unsubscribe = onValue(ref(db, 'participants'), (snapshot) => {
      setParticipants(participantsFromSnapshot(snapshot));
    });

    return () => unsubscribe();
  }, []);

  const availableCount = useMemo(() => {
    return participants.filter((participant) => !localWinnerHistory.includes(participant.studentId)).length;
  }, [participants, localWinnerHistory]);

  const fireConfetti = () => {
    confetti({ particleCount: 170, spread: 85, origin: { y: 0.62 } });
    window.setTimeout(() => confetti({ particleCount: 110, spread: 120, origin: { x: 0.2, y: 0.72 } }), 220);
    window.setTimeout(() => confetti({ particleCount: 110, spread: 120, origin: { x: 0.8, y: 0.72 } }), 360);
  };

  const handleDraw = async () => {
    if (isDrawing) return;

    if (!db) {
      setDrawMessage('Firebase 설정을 먼저 완료해야 추첨이 가능합니다.');
      return;
    }

    const snapshot = await get(ref(db, 'participants'));
    const latestParticipants = participantsFromSnapshot(snapshot);
    const winnerHistory = getWinnerHistory();
    const availableParticipants = latestParticipants.filter((participant) => !winnerHistory.includes(participant.studentId));

    if (availableParticipants.length === 0) {
      setWinner('');
      setPhase('idle');
      setDrawMessage(latestParticipants.length === 0
        ? '아직 입력된 학번이 없습니다.'
        : '이미 모든 학번이 한 번씩 추첨되었습니다. 아래 버튼으로 당첨 기록을 초기화할 수 있어요.');
      return;
    }

    setParticipants(latestParticipants);
    setIsDrawing(true);
    setWinner('');
    setPhase('ringing');
    setDrawMessage('땡! 종이 울렸습니다.');
    playBellSound();

    window.setTimeout(() => {
      setPhase('opening');
      setDrawMessage('두구두구... 그릇이 열리는 중입니다.');
    }, 700);

    let stopDrumroll = () => {};
    window.setTimeout(() => {
      stopDrumroll = startDrumrollSound();
    }, 900);

    window.setTimeout(() => {
      setPhase('cookie');
      setDrawMessage('포춘쿠키가 갈라지고 있습니다.');
    }, 2500);

    window.setTimeout(() => {
      stopDrumroll();
      const picked = availableParticipants[Math.floor(Math.random() * availableParticipants.length)].studentId;
      const nextHistory = [...winnerHistory, picked];
      saveWinnerHistory(nextHistory);
      setLocalWinnerHistory(nextHistory);
      setWinner(picked);
      setPhase('result');
      setDrawMessage('행운의 포춘쿠키가 열렸습니다!');
      fireConfetti();
      setIsDrawing(false);
    }, 4300);
  };

  const resetLocalWinners = () => {
    if (!window.confirm('이 브라우저에 저장된 당첨 기록만 초기화합니다. 입력된 학번 데이터는 삭제되지 않습니다. 초기화할까요?')) return;
    saveWinnerHistory([]);
    setLocalWinnerHistory([]);
    setWinner('');
    setPhase('idle');
    setDrawMessage('당첨 기록이 초기화되었습니다. 다시 종을 눌러 추첨할 수 있어요.');
  };

  return (
    <main className="page poster-page admin-page">
      <FirebaseNotice />
      <button className="admin-link" type="button" onClick={() => navigateTo('/')}>
        학번 입력 화면
      </button>

      <section className="admin-panel">
        <div className="admin-header">
          <div>
            <div className="mini-label">괴담 KU스토랑</div>
            <h1>포춘쿠키 추첨 관리자</h1>
          </div>
          <div className="counter-box">
            <span>총 응모</span>
            <strong>{participants.length}</strong>
            <em>남은 추첨 {availableCount}</em>
          </div>
        </div>

        <div className={`show-stage phase-${phase}`}>
          <img className="ghost-waiter" src="/images/ghost.png" alt="유령 웨이터" />

          <div className="serving-area" aria-live="polite">
            <div className="tray-shadow" />
            <div className="tray-base" />
            <div className="cloche-knob" />
            <div className="cloche-lid" />
            <div className="fortune-cookie">
              <span className="cookie-half left" />
              <span className="cookie-half right" />
            </div>
            <div className="fortune-paper">
              <span className="paper-label">행운의 학번</span>
              <strong>{winner || '?????'}</strong>
            </div>
          </div>

          <button
            className={`bell-button ${phase === 'ringing' ? 'ringing' : ''}`}
            type="button"
            onClick={handleDraw}
            disabled={isDrawing}
            aria-label="종을 눌러 추첨하기"
          >
            🔔
          </button>
        </div>

        <div className="draw-info">
          <p>{drawMessage}</p>
          {winner && <strong className="winner-text">당첨 학번: {winner}</strong>}
        </div>

        <div className="admin-actions">
          <button type="button" onClick={resetLocalWinners}>당첨 기록 초기화</button>
          <button type="button" onClick={() => window.location.reload()}>화면 새로고침</button>
        </div>
      </section>
    </main>
  );
}

export default function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(
    sessionStorage.getItem('abs-ku-restaurant-admin') === 'true'
  );

  useEffect(() => {
    const handlePopState = () => setPath(window.location.pathname);
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  if (path === '/admin') {
    if (!isAdminLoggedIn) {
      return <AdminLogin onLogin={() => setIsAdminLoggedIn(true)} />;
    }
    return <AdminPage />;
  }

  return <StudentPage />;
}
