import { useState, useRef, useEffect } from 'react';

interface Props {
  onComplete: () => void;
}

const API = '/api';

export default function Create({ onComplete }: Props) {
  const [mode, setMode] = useState<'select' | 'camera' | 'preview'>('select');
  const [videoBlob, setVideoBlob] = useState<Blob | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [uploading, setUploading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [recordTime, setRecordTime] = useState(0);
  const [cameraFacing, setCameraFacing] = useState<'user' | 'environment'>('user');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const previewRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: cameraFacing, width: 1080, height: 1920 },
        audio: true
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setMode('camera');
    } catch (err) {
      console.error('Camera error:', err);
      alert('Не удалось получить доступ к камере');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const switchCamera = async () => {
    stopCamera();
    setCameraFacing(prev => prev === 'user' ? 'environment' : 'user');
    setTimeout(startCamera, 100);
  };

  const startRecording = () => {
    if (!streamRef.current) return;

    setCountdown(3);
    const countdownInterval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdownInterval);
          beginRecord();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const beginRecord = () => {
    if (!streamRef.current) return;

    chunksRef.current = [];
    const mediaRecorder = new MediaRecorder(streamRef.current, {
      mimeType: 'video/webm;codecs=vp9'
    });

    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        chunksRef.current.push(e.data);
      }
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      setVideoBlob(blob);
      setVideoUrl(URL.createObjectURL(blob));
      setMode('preview');
      stopCamera();
    };

    mediaRecorderRef.current = mediaRecorder;
    mediaRecorder.start();
    setRecording(true);
    setRecordTime(0);

    timerRef.current = window.setInterval(() => {
      setRecordTime(prev => {
        if (prev >= 60) {
          stopRecording();
          return prev;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      clearInterval(timerRef.current);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('video/')) {
      setVideoBlob(file);
      setVideoUrl(URL.createObjectURL(file));
      setMode('preview');
    }
  };

  const retake = () => {
    setVideoBlob(null);
    setVideoUrl('');
    setMode('select');
    setRecordTime(0);
  };

  const upload = async () => {
    if (!videoBlob || uploading) return;

    setUploading(true);
    try {
      // Конвертируем в base64
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        
        const res = await fetch(`${API}/videos`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            videoData: base64,
            description,
            tags: tags.split(' ').filter(t => t.startsWith('#')).map(t => t.slice(1)),
            duration: recordTime
          })
        });

        if (res.ok) {
          onComplete();
        } else {
          throw new Error('Upload failed');
        }
      };
      reader.readAsDataURL(videoBlob);
    } catch (err) {
      console.error('Upload error:', err);
      alert('Ошибка загрузки');
      setUploading(false);
    }
  };

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Выбор режима
  if (mode === 'select') {
    return (
      <div className="create-screen">
        <h2>Создать видео</h2>
        
        <div className="create-options">
          <button className="create-option" onClick={startCamera}>
            <div className="option-icon">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
              </svg>
            </div>
            <span>Снять видео</span>
            <p>Используйте камеру для записи</p>
          </button>

          <label className="create-option">
            <input 
              type="file" 
              accept="video/*" 
              hidden 
              onChange={handleFileSelect}
            />
            <div className="option-icon">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
              </svg>
            </div>
            <span>Загрузить</span>
            <p>Выберите видео из галереи</p>
          </label>
        </div>
      </div>
    );
  }

  // Режим камеры
  if (mode === 'camera') {
    return (
      <div className="camera-screen">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="camera-preview"
        />

        {/* Обратный отсчет */}
        {countdown > 0 && (
          <div className="countdown">
            {countdown}
          </div>
        )}

        {/* Таймер записи */}
        {recording && (
          <div className="record-timer">
            <div className="record-dot"></div>
            {formatTime(recordTime)}
          </div>
        )}

        {/* Контролы */}
        <div className="camera-controls">
          <button className="camera-btn" onClick={retake}>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>

          {recording ? (
            <button className="record-btn recording" onClick={stopRecording}>
              <div className="record-stop"></div>
            </button>
          ) : (
            <button className="record-btn" onClick={startRecording}>
              <div className="record-inner"></div>
            </button>
          )}

          <button className="camera-btn" onClick={switchCamera}>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M9.5 16.5v-9l7 4.5-7 4.5z"/>
              <path d="M20 4h-3.17L15 2H9L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm-8 13c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z"/>
            </svg>
          </button>
        </div>

        {/* Прогресс записи */}
        {recording && (
          <div className="record-progress">
            <div 
              className="record-progress-bar" 
              style={{ width: `${(recordTime / 60) * 100}%` }}
            />
          </div>
        )}
      </div>
    );
  }

  // Превью и публикация
  return (
    <div className="preview-screen">
      <div className="preview-video-container">
        <video
          ref={previewRef}
          src={videoUrl}
          autoPlay
          loop
          playsInline
          className="preview-video"
        />
      </div>

      <div className="preview-form">
        <textarea
          placeholder="Добавьте описание..."
          value={description}
          onChange={e => setDescription(e.target.value)}
          maxLength={300}
        />
        
        <input
          type="text"
          placeholder="#теги #через #решетку"
          value={tags}
          onChange={e => setTags(e.target.value)}
        />

        <div className="preview-actions">
          <button className="btn-secondary" onClick={retake}>
            Переснять
          </button>
          <button 
            className="btn-primary" 
            onClick={upload}
            disabled={uploading}
          >
            {uploading ? 'Загрузка...' : 'Опубликовать'}
          </button>
        </div>
      </div>
    </div>
  );
}
