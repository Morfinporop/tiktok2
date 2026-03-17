import { useState, useRef, useEffect } from 'react';

interface Video {
  id: string;
  videoUrl: string;
  description: string;
  tags: string[];
  author: { id: string; username: string; avatar: string };
  likes: number;
  comments: number;
  views: number;
  isLiked: boolean;
}

interface Props {
  video: Video;
  isActive: boolean;
  onLike: () => void;
  onComment: () => void;
}

export default function VideoCard({ video, isActive, onLike, onComment }: Props) {
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [showHeart, setShowHeart] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastTap = useRef(0);

  useEffect(() => {
    if (videoRef.current) {
      if (isActive && playing) {
        videoRef.current.play().catch(() => {});
      } else {
        videoRef.current.pause();
      }
    }
  }, [isActive, playing]);

  const togglePlay = () => {
    setPlaying(!playing);
  };

  const handleDoubleTap = () => {
    const now = Date.now();
    if (now - lastTap.current < 300) {
      // Двойной тап - лайк
      if (!video.isLiked) {
        onLike();
        setShowHeart(true);
        setTimeout(() => setShowHeart(false), 800);
      }
    } else {
      togglePlay();
    }
    lastTap.current = now;
  };

  const formatNumber = (n: number) => {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return n.toString();
  };

  return (
    <div className="video-card">
      {/* Видео */}
      <video
        ref={videoRef}
        className="video-player"
        src={video.videoUrl}
        loop
        muted={muted}
        playsInline
        onClick={handleDoubleTap}
      />

      {/* Пауза */}
      {!playing && (
        <div className="play-overlay" onClick={togglePlay}>
          <svg viewBox="0 0 24 24" fill="white" width="80" height="80">
            <path d="M8 5v14l11-7z"/>
          </svg>
        </div>
      )}

      {/* Сердце при двойном тапе */}
      {showHeart && (
        <div className="heart-animation">
          <svg viewBox="0 0 24 24" fill="#ff2d55">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        </div>
      )}

      {/* Информация */}
      <div className="video-info">
        <div className="video-author">
          <div className="author-avatar">
            {video.author.avatar || video.author.username[0]}
          </div>
          <span className="author-name">@{video.author.username}</span>
          <button className="follow-btn">+</button>
        </div>
        <p className="video-desc">{video.description}</p>
        {video.tags.length > 0 && (
          <div className="video-tags">
            {video.tags.map(tag => (
              <span key={tag} className="tag">#{tag}</span>
            ))}
          </div>
        )}
      </div>

      {/* Действия */}
      <div className="video-actions">
        <button className="action-btn" onClick={onLike}>
          <div className={`action-icon ${video.isLiked ? 'liked' : ''}`}>
            <svg viewBox="0 0 24 24" fill={video.isLiked ? '#ff2d55' : 'white'}>
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
          </div>
          <span>{formatNumber(video.likes)}</span>
        </button>

        <button className="action-btn" onClick={onComment}>
          <div className="action-icon">
            <svg viewBox="0 0 24 24" fill="white">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
            </svg>
          </div>
          <span>{formatNumber(video.comments)}</span>
        </button>

        <button className="action-btn">
          <div className="action-icon">
            <svg viewBox="0 0 24 24" fill="white">
              <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/>
            </svg>
          </div>
          <span>Поделиться</span>
        </button>

        <button className="action-btn" onClick={() => setMuted(!muted)}>
          <div className="action-icon">
            {muted ? (
              <svg viewBox="0 0 24 24" fill="white">
                <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="white">
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
              </svg>
            )}
          </div>
        </button>

        <div className="action-btn views">
          <svg viewBox="0 0 24 24" fill="white" width="20" height="20">
            <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
          </svg>
          <span>{formatNumber(video.views)}</span>
        </div>
      </div>
    </div>
  );
}
