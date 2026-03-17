import { useState, useEffect } from 'react';

interface Comment {
  id: string;
  text: string;
  author: { id: string; username: string; avatar: string };
  createdAt: string;
  likes: number;
}

interface Props {
  videoId: string;
  onClose: () => void;
}

const API = '/api';

export default function Comments({ videoId, onClose }: Props) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    loadComments();
  }, [videoId]);

  const loadComments = async () => {
    try {
      const res = await fetch(`${API}/videos/${videoId}/comments`);
      const data = await res.json();
      setComments(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const sendComment = async () => {
    if (!text.trim() || sending) return;
    
    setSending(true);
    try {
      const res = await fetch(`${API}/videos/${videoId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.trim() })
      });
      const comment = await res.json();
      setComments(prev => [...prev, comment]);
      setText('');
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  const timeAgo = (date: string) => {
    const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
    if (seconds < 60) return 'только что';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} мин`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} ч`;
    return `${Math.floor(seconds / 86400)} д`;
  };

  return (
    <div className="comments-overlay" onClick={onClose}>
      <div className="comments-modal" onClick={e => e.stopPropagation()}>
        <div className="comments-header">
          <h3>{comments.length} комментариев</h3>
          <button className="close-btn" onClick={onClose}>
            <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
        </div>

        <div className="comments-list">
          {loading ? (
            <div className="comments-loading">
              <div className="loader"></div>
            </div>
          ) : comments.length === 0 ? (
            <div className="comments-empty">
              <p>Пока нет комментариев</p>
              <p>Будьте первым!</p>
            </div>
          ) : (
            comments.map(comment => (
              <div key={comment.id} className="comment">
                <div className="comment-avatar">
                  {comment.author.avatar || comment.author.username[0]}
                </div>
                <div className="comment-content">
                  <div className="comment-author">
                    {comment.author.username}
                    <span className="comment-time">{timeAgo(comment.createdAt)}</span>
                  </div>
                  <p className="comment-text">{comment.text}</p>
                  <div className="comment-actions">
                    <button className="comment-like">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                      </svg>
                      {comment.likes > 0 && comment.likes}
                    </button>
                    <button>Ответить</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="comments-input">
          <input
            type="text"
            placeholder="Добавьте комментарий..."
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendComment()}
          />
          <button 
            className={`send-btn ${text.trim() ? 'active' : ''}`}
            onClick={sendComment}
            disabled={!text.trim() || sending}
          >
            {sending ? '...' : 'Отправить'}
          </button>
        </div>
      </div>
    </div>
  );
}
