import { useState } from 'react';
import VideoFeed from './components/VideoFeed';
import Create from './components/Create';
import Profile from './components/Profile';
import Discover from './components/Discover';
import './styles.css';

type Tab = 'home' | 'discover' | 'create' | 'inbox' | 'profile';

export default function App() {
  const [tab, setTab] = useState<Tab>('home');
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = () => setRefreshKey(k => k + 1);

  return (
    <div className="app">
      {/* Контент */}
      <main className="app-content">
        {tab === 'home' && <VideoFeed key={refreshKey} />}
        {tab === 'discover' && <Discover />}
        {tab === 'create' && <Create onComplete={() => { setTab('home'); refresh(); }} />}
        {tab === 'inbox' && (
          <div className="empty-state">
            <div className="empty-icon">💬</div>
            <h3>Уведомления</h3>
            <p>Здесь будут ваши уведомления</p>
          </div>
        )}
        {tab === 'profile' && <Profile onRefresh={refresh} />}
      </main>

      {/* Навигация */}
      <nav className="nav-bar">
        <button 
          className={`nav-item ${tab === 'home' ? 'active' : ''}`}
          onClick={() => setTab('home')}
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 3L4 9v12h5v-7h6v7h5V9z"/>
          </svg>
          <span>Главная</span>
        </button>

        <button 
          className={`nav-item ${tab === 'discover' ? 'active' : ''}`}
          onClick={() => setTab('discover')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/>
            <path d="M21 21l-4.35-4.35"/>
          </svg>
          <span>Поиск</span>
        </button>

        <button 
          className="nav-item create-btn"
          onClick={() => setTab('create')}
        >
          <div className="create-icon">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 4v16m-8-8h16"/>
            </svg>
          </div>
        </button>

        <button 
          className={`nav-item ${tab === 'inbox' ? 'active' : ''}`}
          onClick={() => setTab('inbox')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
          </svg>
          <span>Входящие</span>
        </button>

        <button 
          className={`nav-item ${tab === 'profile' ? 'active' : ''}`}
          onClick={() => setTab('profile')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
          <span>Профиль</span>
        </button>
      </nav>
    </div>
  );
}
