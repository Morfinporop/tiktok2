import { useState, useEffect } from 'react';

interface Video {
  id: string;
  videoUrl: string;
  description: string;
  likes: number;
  views: number;
}

interface UserProfile {
  id: string;
  username: string;
  avatar: string;
  videosCount: number;
  totalLikes: number;
  totalViews: number;
  followers: number;
  following: number;
}

interface Props {
  onRefresh: () => void;
}

const API = '/api';

export default function Profile({ onRefresh }: Props) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'videos' | 'liked'>('videos');

  useEffect(() => {
    loadProfile();
    loadVideos();
  }, []);

  const loadProfile = async () => {
    try {
      const res = await fetch(`${API}/profile`);
      const data = await res.json();
      setProfile(data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadVideos = async () => {
    try {
      const res = await fetch(`${API}/videos`);
      const data = await res.json();
      // Фильтруем только свои видео
      setVideos(data.filter((v: Video & { author?: { id: string } }) => v.author?.id === 'user1'));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const deleteVideo = async (id: string) => {
    if (!confirm('Удалить это видео?')) return;
    
    try {
      await fetch(`${API}/videos/${id}`, { method: 'DELETE' });
      setVideos(prev => prev.filter(v => v.id !== id));
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const formatNumber = (n: number) => {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return n.toString();
  };

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <div className="profile-screen">
      {/* Header */}
      <div className="profile-header">
        <div className="profile-avatar">
          {profile?.avatar || '👤'}
        </div>
        <h2 className="profile-username">@{profile?.username || 'Вы'}</h2>
        
        <div className="profile-stats">
          <div className="stat">
            <span className="stat-value">{profile?.following || 0}</span>
            <span className="stat-label">Подписки</span>
          </div>
          <div className="stat">
            <span className="stat-value">{formatNumber(profile?.followers || 0)}</span>
            <span className="stat-label">Подписчики</span>
          </div>
          <div className="stat">
            <span className="stat-value">{formatNumber(profile?.totalLikes || 0)}</span>
            <span className="stat-label">Лайки</span>
          </div>
        </div>

        <div className="profile-actions">
          <button className="btn-outline">Редактировать</button>
          <button className="btn-icon">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="profile-tabs">
        <button 
          className={`profile-tab ${tab === 'videos' ? 'active' : ''}`}
          onClick={() => setTab('videos')}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
            <path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8 12.5v-9l6 4.5-6 4.5z"/>
          </svg>
          Видео
        </button>
        <button 
          className={`profile-tab ${tab === 'liked' ? 'active' : ''}`}
          onClick={() => setTab('liked')}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
          Понравилось
        </button>
      </div>

      {/* Videos Grid */}
      <div className="profile-grid">
        {videos.length === 0 ? (
          <div className="profile-empty">
            <p>У вас пока нет видео</p>
          </div>
        ) : (
          videos.map(video => (
            <div key={video.id} className="profile-video">
              <video
                src={video.videoUrl}
                muted
                loop
                playsInline
                onMouseEnter={e => (e.target as HTMLVideoElement).play()}
                onMouseLeave={e => {
                  const v = e.target as HTMLVideoElement;
                  v.pause();
                  v.currentTime = 0;
                }}
              />
              <div className="profile-video-overlay">
                <span>
                  <svg viewBox="0 0 24 24" fill="white" width="14" height="14">
                    <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z"/>
                  </svg>
                  {formatNumber(video.views)}
                </span>
              </div>
              <button 
                className="delete-video-btn"
                onClick={() => deleteVideo(video.id)}
              >
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                </svg>
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
