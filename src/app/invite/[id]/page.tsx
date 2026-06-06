'use client';

import React, { use, useEffect, useState, useRef } from 'react';
import { getInvitationById, acceptInvitation, Invitation } from '../../utils/db';
import FloatingHearts from '../../components/FloatingHearts';
import FallingPetals from '../../components/FallingPetals';

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

export default function InvitePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;

  const [invite, setInvite] = useState<Invitation | null>(null);
  const [loading, setLoading] = useState(true);
  const [noCount, setNoCount] = useState(0);
  const [yesPressed, setYesPressed] = useState(false);
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleHour, setScheduleHour] = useState('20');
  const [scheduleMinute, setScheduleMinute] = useState('00');
  const [selectedActivity, setSelectedActivity] = useState('');
  const todayDateString = new Date().toISOString().split('T')[0];
  const [isPlaying, setIsPlaying] = useState(false);
  const [resolvedMusicUrl, setResolvedMusicUrl] = useState('');
  const [musicPlaybackError, setMusicPlaybackError] = useState<string | null>(null);
  const [isYouTubeSource, setIsYouTubeSource] = useState(false);
  const [playYouTube, setPlayYouTube] = useState(false);
  const [autoPlayAttempted, setAutoPlayAttempted] = useState(false);
  const [letterOpened, setLetterOpened] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playerRef = useRef<any>(null);
  const youtubePlayerDiv = useRef<HTMLDivElement | null>(null);
  const youtubeApiLoaded = useRef(false);

  const supportedAudioExtensions = ['mp3', 'wav', 'ogg', 'm4a', 'aac', 'webm', 'flac'];

  const getAudioMimeType = (url: string) => {
    const extension = url.split('?')[0].split('#')[0].split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'mp3': return 'audio/mpeg';
      case 'wav': return 'audio/wav';
      case 'ogg': return 'audio/ogg';
      case 'opus': return 'audio/ogg; codecs="opus"';
      case 'm4a':
      case 'mp4': return 'audio/mp4';
      case 'webm': return 'audio/webm';
      case 'flac': return 'audio/flac';
      case 'aac': return 'audio/aac';
      default: return null;
    }
  };

  const isAudioUrlSupported = (url: string) => {
    if (!url) return false;
    const mimeType = getAudioMimeType(url);
    if (!mimeType) return false;

    const audio = document.createElement('audio');
    if (typeof audio.canPlayType === 'function') {
      const playable = audio.canPlayType(mimeType);
      return playable !== '';
    }

    return true;
  };

  const isYouTubeUrl = (url: string) => {
    return /(?:youtube\.com\/watch\?|youtu\.be\/)/.test(url);
  };

  const getYouTubeVideoId = (url: string) => {
    try {
      const normalized = url.replace('youtu.be/', 'youtube.com/watch?v=');
      const params = new URL(normalized).searchParams;
      return params.get('v') || undefined;
    } catch {
      return undefined;
    }
  };

  // Pleading texts for the "No" button
  const noPhrases = [
    'Yox 😢',
    'Əminsən? 🥺',
    'Bir daha düşün... 💕',
    'Yox deyil Bəli de də... ❤️',
    'Ürəyim ağrıyır axı 😭',
    'Məni məyus etmə 🙏',
    'Səni çox xoşbəxt edəcəm! ✨',
    'Həqiqətən yox deyirsən? 💔',
    'Düymə xarab olub bəlkə? 😜',
    'Qaçış yoxdur, mənə BƏLİ de! 💖'
  ];

  useEffect(() => {
    const data = getInvitationById(id);
    setInvite(data);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    const defaultMusic = 'https://www.youtube.com/watch?v=0wPhbmeNSOs&list=RD0wPhbmeNSOs&start_radio=1';
    const url = invite?.musicUrl?.trim();

    const sourceUrl = url || defaultMusic;
    const youtubeSource = isYouTubeUrl(sourceUrl);

    setIsYouTubeSource(youtubeSource);

    if (!url) {
      setResolvedMusicUrl(defaultMusic);
      setMusicPlaybackError(null);
      return;
    }

    if (youtubeSource) {
      setResolvedMusicUrl(sourceUrl);
      setMusicPlaybackError(null);
      return;
    }

    if (!isAudioUrlSupported(sourceUrl)) {
      setResolvedMusicUrl(defaultMusic);
      setIsYouTubeSource(true);
      setMusicPlaybackError('Musiqi URL-si bu brauzerdə dəstəklənmir. Varsayılan musiqi YouTube üçün açılacaq.');
      return;
    }

    setResolvedMusicUrl(sourceUrl);
    setMusicPlaybackError(null);
  }, [invite?.musicUrl]);

  // Handle playing music
  const startMusic = (userGesture = false) => {
    if (isYouTubeSource) {
      const videoId = getYouTubeVideoId(resolvedMusicUrl);
      if (!videoId) {
        setMusicPlaybackError('YouTube musiqi URL-si düzgün tanınmadı. Başqa bir link yoxlayın.');
        return;
      }
      setPlayYouTube(true);
      setIsPlaying(true);
      setMusicPlaybackError(null);
      return;
    }

    if (audioRef.current) {
      try {
        // If this is a user gesture, unmute so sound is audible.
        if (userGesture) {
          audioRef.current.muted = false;
        }
        const playPromise = audioRef.current.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise.then(() => setIsPlaying(true)).catch(err => {
            console.log('Audio playback failed:', err);
            setMusicPlaybackError('Musiqi çalınmadı. Dəstəkli bir audio URL istifadə edin.');
            setIsPlaying(false);
          });
        } else {
          setIsPlaying(true);
        }
      } catch (err) {
        console.log('Audio playback error:', err);
        setMusicPlaybackError('Musiqi çalınmadı.');
        setIsPlaying(false);
      }
    }
  };

  const handleNoClick = () => {
    setNoCount(prev => prev + 1);
    startMusic(true); // Start music on first interaction (user gesture)
  };

  const handleYesClick = () => {
    if (!invite) return;
    setShowScheduleForm(true);
  };

  const activityOptions = ['Lunch', 'Kofe', 'Gezinti', 'Film', 'Park', 'Sürpriz'];

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduleDate) {
      alert('Zəhmət olmasa tarix seçin.');
      return;
    }

    const selectedDate = new Date(scheduleDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      alert('Keçmiş tarixi seçmək olmaz. Zəhmət olmasa bu gündən sonrakı tarix seçin.');
      return;
    }

    if (!selectedActivity) {
      alert('Zəhmət olmasa aktivlik seçin.');
      return;
    }

    const selectedTime = `${scheduleHour}:${scheduleMinute}`;
    const updated = acceptInvitation(id, scheduleDate, selectedTime, selectedActivity);
    if (updated) {
      setInvite(updated);
      setYesPressed(true);
      setShowScheduleForm(false);
      startMusic(true);
    }
  };

  useEffect(() => {
    if (!isYouTubeSource) {
      setPlayYouTube(false);
    }
  }, [isYouTubeSource]);

  useEffect(() => {
    if (!autoPlayAttempted && resolvedMusicUrl) {
      setAutoPlayAttempted(true);
      startMusic();
    }
  }, [resolvedMusicUrl, autoPlayAttempted]);

  useEffect(() => {
    if (!isPlaying && resolvedMusicUrl) {
      const tryStartOnInteraction = () => {
        startMusic(true);
      };

      window.addEventListener('click', tryStartOnInteraction, { once: true });
      window.addEventListener('touchstart', tryStartOnInteraction, { once: true });

      return () => {
        window.removeEventListener('click', tryStartOnInteraction);
        window.removeEventListener('touchstart', tryStartOnInteraction);
      };
    }
  }, [resolvedMusicUrl, isPlaying]);

  const youtubeVideoId = isYouTubeSource ? getYouTubeVideoId(resolvedMusicUrl) : undefined;

  const [copied, setCopied] = useState(false);

  const handleCopyDetails = async () => {
    if (!invite) return;
    const details = `Görüş: ${invite.meetingDate || ''}${invite.meetingTime ? `, ${invite.meetingTime}` : ''}\nAktivlik: ${invite.meetingActivity || ''}`;
    try {
      await navigator.clipboard.writeText(details);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Copy failed', err);
      alert('Kopyalama alınmadı');
    }
  };

  // Try to play audio directly within the same user gesture callstack.
  const attemptPlayNow = () => {
    if (isYouTubeSource) {
      // delegate to startMusic for YouTube handling
      startMusic(true);
      return;
    }

    if (audioRef.current) {
      try {
        audioRef.current.muted = false;
        audioRef.current.volume = 1;
        audioRef.current.currentTime = 0;
        const playPromise = audioRef.current.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise.then(() => setIsPlaying(true)).catch(err => {
            console.log('Direct play failed:', err);
            setMusicPlaybackError('Musiqini çalmaq mümkün olmadı.');
            setIsPlaying(false);
          });
        } else {
          setIsPlaying(true);
        }
      } catch (err) {
        console.log('Direct play error:', err);
        setMusicPlaybackError('Musiqini çalmaq mümkün olmadı.');
        setIsPlaying(false);
      }
    } else {
      // fallback
      startMusic(true);
    }
  };

  // Load YouTube API and initialize player
  useEffect(() => {
    if (!isYouTubeSource || !youtubeVideoId) return;

    // Load YouTube API script
    const loadYouTubeAPI = () => {
      if (window.YT && window.YT.Player) {
        // API already loaded
        initializePlayer();
      } else if (!youtubeApiLoaded.current) {
        youtubeApiLoaded.current = true;
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag?.parentNode?.insertBefore(tag, firstScriptTag);

        // Define callback for when API is ready
        window.onYouTubeIframeAPIReady = () => {
          initializePlayer();
        };
      }
    };

    const initializePlayer = () => {
      if (!youtubePlayerDiv.current || playerRef.current) return;

      try {
        playerRef.current = new window.YT.Player(youtubePlayerDiv.current, {
          height: '0',
          width: '0',
          videoId: youtubeVideoId,
          playerVars: {
            controls: 0,
            autoplay: 0,
            fs: 0,
            modestbranding: 1,
            rel: 0,
            loop: 1,
            playlist: youtubeVideoId,
          },
          events: {
            onReady: (event: any) => {
              console.log('YouTube player ready');
            },
            onStateChange: (event: any) => {
              if (event.data === window.YT.PlayerState.ENDED) {
                playerRef.current?.playVideo();
              }
            },
          },
        });
      } catch (err) {
        console.log('YouTube player initialization error:', err);
      }
    };

    loadYouTubeAPI();
  }, [isYouTubeSource, youtubeVideoId]);

  // Play YouTube video when playYouTube becomes true
  useEffect(() => {
    if (playYouTube && playerRef.current && playerRef.current.playVideo) {
      try {
        playerRef.current.unMute();
        playerRef.current.setVolume(100);
        playerRef.current.playVideo();
        console.log('Playing YouTube video');
      } catch (err) {
        console.log('Error playing YouTube:', err);
      }
    }
  }, [playYouTube]);

  if (loading) {
    return (
      <div className="invite-loading">
        <div className="spinner"></div>
        <style jsx>{`
          .invite-loading {
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            background: #0f0c20;
            color: white;
          }
          .spinner {
            border: 4px solid rgba(255, 255, 255, 0.1);
            width: 50px;
            height: 50px;
            border-radius: 50%;
            border-left-color: #ff4d6d;
            animation: spin 1s linear infinite;
          }
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!invite) {
    return (
      <div className="invite-not-found">
        <FloatingHearts />
        <div className="glass-panel error-card">
          <span className="broken-heart">💔</span>
          <h2>Dəvətnamə tapılmadı</h2>
          <p>Bu dəvətnamə silinmiş və ya link yanlış yazılmış ola bilər.</p>
          <a href="/admin" className="admin-link">İdarəetmə Panelinə Keç</a>
        </div>
        <style jsx>{`
          .invite-not-found {
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            background: #0f0c20;
            color: white;
            padding: 20px;
          }
          .error-card {
            max-width: 450px;
            padding: 40px;
            text-align: center;
          }
          .broken-heart {
            font-size: 4rem;
            display: inline-block;
            margin-bottom: 20px;
          }
          h2 {
            font-family: var(--font-playfair);
            margin-bottom: 15px;
          }
          p {
            color: rgba(255, 255, 255, 0.6);
            margin-bottom: 25px;
          }
          .admin-link {
            display: inline-block;
            padding: 12px 24px;
            background: linear-gradient(135deg, #ff4d6d 0%, #ff758f 100%);
            color: white;
            border-radius: 12px;
            font-weight: 600;
            box-shadow: 0 4px 15px rgba(255, 77, 109, 0.3);
          }
        `}</style>
      </div>
    );
  }

  // Determine theme styling classes and values
  const themeClass = `theme-${invite.theme}`;
  
  // Calculate Yes button size/styles based on "No" clicks
  const isFullPageYes = noCount >= 10;
  const yesScale = 1 + noCount * 0.45;
  const yesFontSize = Math.min(1 + noCount * 0.2, 5); // caps at 5rem

  return (
    <div className={`invite-wrapper ${themeClass}`}>
      <FloatingHearts />
      <FallingPetals />
      
      {/* Music source */}
      {!isYouTubeSource ? (
        <audio
          ref={audioRef}
          src={resolvedMusicUrl}
          autoPlay
          playsInline
          loop
          muted
          preload="auto"
          onError={() => {
            setMusicPlaybackError('Audio mənbəyi həqiqətən çatışmır və ya bir format xətası var. Səssiz rejimə keçildi.');
            setIsPlaying(false);
          }}
        />
      ) : null}

      {/* Floating music control removed — use bottom play buttons */}

      {/* YouTube player container - hidden from view */}
      {isYouTubeSource && (
        <div
          ref={youtubePlayerDiv}
          style={{
            display: 'none',
          }}
        />
      )}

      {musicPlaybackError && (
        <div className="music-error-banner">
          {musicPlaybackError}
        </div>
      )}

      <div className="invite-content-container">
        {!letterOpened ? (
          <div className="glass-panel letter-card animated-entrance">
            <div className="letter-emblem">✉️</div>
            <h1 className="romantic-title">Xoş gəlmisən!</h1>
            <div className="letter-intro">
              <p>Əzizim,</p>
              <p>Bu, sənin üçün xüsusi olaraq hazırlanmış bir məktubdur.</p>
            </div>
            <div className="letter-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setLetterOpened(true);
                  startMusic(true);
                }}
              >
                Dəvətə davam et
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => attemptPlayNow()}
              >
                Musiqini Aç
              </button>
            </div>
          </div>
        ) : showScheduleForm ? (
          <div className="glass-panel invite-card animated-entrance">
            <h1 className="romantic-title">Görüş tarixini seç</h1>
            <p className="romantic-message">Dəvətə BƏLİ dedikdən sonra görüş tarixi və saatını seçin.</p>
            <form onSubmit={handleScheduleSubmit} className="schedule-form">
              <div className="form-group schedule-row">
                <label>Tarix</label>
                <input
                  type="date"
                  min={todayDateString}
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  className="input-field"
                  required
                />
              </div>
              <div className="form-group schedule-row">
                <label>Saat</label>
                <div className="time-selects">
                  <select
                    value={scheduleHour}
                    onChange={(e) => setScheduleHour(e.target.value)}
                    className="input-field time-part"
                    required
                  >
                    {Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')).map(hour => (
                      <option key={hour} value={hour}>{hour}</option>
                    ))}
                  </select>
                  <span className="time-separator">:</span>
                  <select
                    value={scheduleMinute}
                    onChange={(e) => setScheduleMinute(e.target.value)}
                    className="input-field time-part"
                    required
                  >
                    {['00', '15', '30', '45'].map(minute => (
                      <option key={minute} value={minute}>{minute}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group schedule-row">
                <label>Fəaliyyət</label>
                <div className="activity-options">
                  {activityOptions.map((activity) => (
                    <button
                      type="button"
                      key={activity}
                      className={`activity-chip ${selectedActivity === activity ? 'selected' : ''}`}
                      onClick={() => setSelectedActivity(activity)}
                    >
                      {activity}
                    </button>
                  ))}
                </div>
              </div>
              <button type="submit" className="btn btn-primary">
                Tarixi Təsdiq Et
              </button>
            </form>
          </div>
        ) : !yesPressed ? (
          <div className="glass-panel invite-card animated-entrance">
            <div className="sender-name">
              Dəvət edən: {invite.senderName || 'Admin'}
            </div>
            {invite.title ? (
              <h1 className="romantic-title">{invite.title}</h1>
            ) : null}
            
            {invite.message && (
              <div className="romantic-message">
                {invite.message.split('\n').map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            )}

            <h2 className="romantic-question">{invite.question}</h2>

            <div className="buttons-container">
              {/* YES BUTTON */}
              <button
                className={`btn-yes ${isFullPageYes ? 'full-screen-yes' : ''}`}
                style={{
                  transform: isFullPageYes ? 'none' : `scale(${yesScale})`,
                  fontSize: isFullPageYes ? '3rem' : `${yesFontSize}rem`,
                  zIndex: isFullPageYes ? 999999 : 10,
                }}
                onClick={handleYesClick}
              >
                BƏLİ! 🥰💍
              </button>

              {/* NO BUTTON */}
              {!isFullPageYes && (
                <button
                  className="btn-no"
                  onClick={handleNoClick}
                  style={{
                    transform: `scale(${Math.max(1 - noCount * 0.08, 0.4)})`,
                    opacity: Math.max(1 - noCount * 0.08, 0.3),
                  }}
                >
                  {noPhrases[Math.min(noCount, noPhrases.length - 1)]}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="glass-panel celebration-card animated-entrance">
            <h1 className="celebration-title">Görüş təyin olundu</h1>
            <p className="celebration-subtitle">Görüşünüzün detalları aşağıdadır:</p>

            <div className="meeting-details">
              <p><strong>Tarix:</strong> {invite.meetingDate || '—'}</p>
              <p><strong>Saat:</strong> {invite.meetingTime || '—'}</p>
              <p><strong>Aktivlik:</strong> {invite.meetingActivity || '—'}</p>
            </div>

            <div className="actions-row">
              <button type="button" className="btn btn-copy-details" onClick={handleCopyDetails}>
                Kopyala
              </button>
            </div>

            {copied && <div className="copy-success">Detallar kopyalandı!</div>}
          </div>
        )}
      </div>

      {/* Fallback big tap-to-play overlay for browsers that block autoplay */}
      {!isPlaying && resolvedMusicUrl && (
        <div className="play-overlay" onClick={() => attemptPlayNow()}>
          <button className="play-btn" onClick={() => attemptPlayNow()}>Musiqini Aç</button>
        </div>
      )}

      <style jsx>{`
        .invite-wrapper {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          position: relative;
          overflow: hidden;
          transition: all 0.8s ease;
        }

        /* Themes styles */
        .theme-pink {
          background: var(--pink-bg);
          color: var(--pink-text);
        }
        .theme-pink .glass-panel {
          background: rgba(255, 255, 255, 0.7);
          border-color: rgba(255, 77, 109, 0.2);
          box-shadow: 0 10px 40px rgba(255, 77, 109, 0.15);
        }
        .theme-pink .btn-yes {
          background: linear-gradient(135deg, #ff4d6d 0%, #ff758f 100%);
          color: white;
          box-shadow: 0 4px 15px rgba(255, 77, 109, 0.4);
        }

        .sender-name {
          font-size: 1rem;
          color: #1f2937;
          margin-bottom: 12px;
          letter-spacing: 0.03em;
          font-weight: 600;
        }
        
        .theme-red {
          background: var(--red-bg);
          color: var(--red-text);
        }
        .theme-red .glass-panel {
          background: rgba(40, 0, 10, 0.6);
          border-color: rgba(201, 24, 74, 0.3);
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
        }
        .theme-red .btn-yes {
          background: linear-gradient(135deg, #c9184a 0%, #ff4d6d 100%);
          color: white;
          box-shadow: 0 4px 15px rgba(201, 24, 74, 0.5);
        }

        .theme-starry {
          background: var(--starry-bg);
          color: var(--starry-text);
        }
        .theme-starry .glass-panel {
          background: rgba(10, 5, 30, 0.6);
          border-color: rgba(114, 9, 183, 0.3);
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.6);
        }
        .theme-starry .btn-yes {
          background: linear-gradient(135deg, #7209b7 0%, #ec38bc 100%);
          color: white;
          box-shadow: 0 4px 15px rgba(114, 9, 183, 0.5);
        }

        .theme-sunset {
          background: var(--sunset-bg);
          color: var(--sunset-text);
        }
        .theme-sunset .glass-panel {
          background: rgba(20, 10, 35, 0.6);
          border-color: rgba(255, 95, 109, 0.3);
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
        }
        .theme-sunset .btn-yes {
          background: linear-gradient(135deg, #ff5f6d 0%, #ffc371 100%);
          color: white;
          box-shadow: 0 4px 15px rgba(255, 95, 109, 0.5);
        }

        /* Common Elements */
        .music-toggle {
          position: fixed;
          top: 20px;
          right: 20px;
          z-index: 1000;
          background: rgba(255, 255, 255, 0.15);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(255, 255, 255, 0.3);
          color: white;
          padding: 10px 15px;
          border-radius: 50px;
          cursor: pointer;
          font-weight: bold;
          font-size: 0.9rem;
          transition: all 0.3s;
          box-shadow: 0 4px 10px rgba(0,0,0,0.15);
        }
        .music-toggle:hover {
          background: rgba(255, 255, 255, 0.3);
          transform: scale(1.05);
        }
        .music-toggle.playing {
          animation: pulse 1.5s infinite;
        }

        .invite-content-container {
          width: 100%;
          max-width: 580px;
          z-index: 10;
        }

        .play-overlay {
          position: fixed;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(0,0,0,0.35);
          z-index: 1200;
          pointer-events: auto;
        }

        .play-btn {
          padding: 18px 28px;
          border-radius: 999px;
          background: linear-gradient(135deg, #ff4d6d 0%, #ff758f 100%);
          color: white;
          border: none;
          font-weight: 800;
          font-size: 1.15rem;
          box-shadow: 0 12px 30px rgba(0,0,0,0.25);
          cursor: pointer;
        }

        .letter-card {
          padding: 48px 36px;
          text-align: left;
          border-radius: 28px;
          background: rgba(255, 255, 245, 0.95);
          border: 1px solid rgba(209, 213, 219, 0.6);
          box-shadow: 0 28px 80px rgba(15, 23, 42, 0.12);
          color: #1f2937;
          position: relative;
          overflow: hidden;
        }

        .letter-card:before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 72px;
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0));
          transform: skewY(-3deg);
          transform-origin: top left;
          pointer-events: none;
        }

        .letter-card .letter-emblem {
          font-size: 1.8rem;
          margin-bottom: 18px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: rgba(255, 77, 109, 0.1);
          color: #ff4d6d;
          box-shadow: inset 0 0 0 1px rgba(255, 77, 109, 0.18);
        }

        .letter-intro {
          margin: 10px 0 28px;
          font-size: 1rem;
          line-height: 1.8;
          color: #374151;
        }

        .letter-actions {
          display: flex;
          gap: 12px;
          margin-top: 6px;
        }

        .btn-secondary {
          padding: 12px 18px;
          border-radius: 12px;
          background: transparent;
          border: 1px solid rgba(15,23,42,0.06);
          color: #1f2937;
          font-weight: 700;
          cursor: pointer;
        }

        .btn-secondary:hover {
          background: rgba(15,23,42,0.03);
        }

        .letter-intro p {
          margin: 0 0 14px;
        }

        .invite-card, .celebration-card {
          padding: 40px 30px;
          text-align: center;
          border-radius: 28px;
        }

        .schedule-form {
          display: flex;
          flex-direction: column;
          gap: 20px;
          margin-top: 20px;
        }

        .schedule-row {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 8px;
        }

        .schedule-row label {
          font-size: 0.95rem;
          font-weight: 600;
          color: #1f2937;
        }

        .schedule-row .input-field {
          width: 100%;
          max-width: 100%;
          padding: 14px 16px;
          border-radius: 16px;
          background: rgba(255, 255, 255, 0.95);
          color: #1f2937;
          border: 1px solid rgba(148, 163, 184, 0.45);
          outline: none;
          box-shadow: inset 0 1px 3px rgba(15, 23, 42, 0.08);
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .activity-options {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 8px;
        }

        .activity-chip {
          border: 1px solid rgba(148, 163, 184, 0.5);
          background: rgba(255, 255, 255, 0.95);
          color: #1f2937;
          padding: 10px 16px;
          border-radius: 999px;
          cursor: pointer;
          transition: all 0.2s ease;
          font-weight: 600;
        }

        .activity-chip.selected {
          background: #ffeff0;
          border-color: rgba(255, 77, 109, 0.35);
          box-shadow: 0 8px 20px rgba(255, 77, 109, 0.12);
          color: #b91c1c;
        }

        .time-selects {
          display: flex;
          align-items: center;
          gap: 10px;
          width: 100%;
        }

        .time-selects .time-part {
          flex: 1;
          max-width: 100px;
          appearance: none;
          -webkit-appearance: none;
          -moz-appearance: none;
        }

        .time-selects .time-separator {
          font-size: 1.2rem;
          color: #4b5563;
          font-weight: 700;
        }

        .schedule-row .input-field:focus {
          border-color: rgba(59, 130, 246, 0.75);
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.12);
        }

        .heart-crown {
          font-size: 1.5rem;
          margin-bottom: 15px;
          opacity: 0.9;
        }

        .romantic-title {
          font-family: var(--font-playfair);
          font-size: 2.2rem;
          margin-bottom: 25px;
          font-weight: 700;
          line-height: 1.3;
        }

        .romantic-message {
          font-family: var(--font-outfit);
          font-size: 1.15rem;
          line-height: 1.8;
          opacity: 0.95;
          margin-bottom: 25px;
          text-align: center;
        }
        
        .romantic-message p {
          margin-bottom: 12px;
        }

        .romantic-divider {
          font-size: 1.4rem;
          margin: 20px 0;
          opacity: 0.7;
        }

        .romantic-question {
          font-family: var(--font-playfair);
          font-size: 1.6rem;
          font-weight: 600;
          margin-bottom: 35px;
          line-height: 1.4;
        }

        .buttons-container {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 20px;
          flex-wrap: wrap;
          min-height: 100px;
          position: relative;
        }

        /* Yes Button standard */
        .btn-yes {
          padding: 14px 28px;
          border-radius: 50px;
          border: none;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .btn-yes:hover {
          box-shadow: 0 12px 30px rgba(255, 77, 109, 0.35);
          filter: brightness(1.08);
        }

        /* Full Screen Yes Button styling */
        .btn-yes.full-screen-yes {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          border-radius: 0;
          margin: 0;
          padding: 0;
          animation: pulse 1s infinite alternate;
          transition: none;
          font-family: var(--font-playfair);
        }

        /* No Button standard */
        .btn-no {
          padding: 14px 28px;
          background: rgba(255, 255, 255, 0.2);
          border: 1px solid rgba(255, 255, 255, 0.3);
          color: inherit;
          border-radius: 50px;
          font-weight: 600;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.2s;
        }
        .btn-no:hover {
          background: rgba(255, 0, 0, 0.2);
          border-color: rgba(255, 0, 0, 0.4);
        }

        /* Celebration Screen styling */
        .huge-heart {
          font-size: 5rem;
          animation: pulse 1s infinite;
          margin-bottom: 20px;
          filter: drop-shadow(0 5px 15px rgba(255, 77, 109, 0.4));
        }

        .celebration-title {
          font-family: var(--font-playfair);
          font-size: 2.8rem;
          margin-bottom: 10px;
          background: linear-gradient(to right, #ff4d6d, #ffccd5);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .celebration-subtitle {
          font-size: 0.95rem;
          opacity: 0.7;
          margin-bottom: 30px;
        }

        .celebration-message {
          font-size: 1.25rem;
          line-height: 1.8;
          font-style: italic;
          margin-bottom: 30px;
          font-family: var(--font-playfair);
        }

        .floating-sparkles {
          font-size: 1.2rem;
          opacity: 0.8;
        }

        .meeting-details {
          text-align: left;
          margin: 18px 0 22px;
          font-size: 1rem;
          color: #374151;
          line-height: 1.6;
        }

        .actions-row {
          display: flex;
          justify-content: center;
          gap: 12px;
          margin-top: 8px;
        }

        .btn-copy-details {
          padding: 10px 18px;
          border-radius: 12px;
          background: linear-gradient(135deg, #ff4d6d 0%, #ff758f 100%);
          color: white;
          border: none;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 8px 18px rgba(255,77,109,0.18);
        }

        .copy-success {
          margin-top: 12px;
          text-align: center;
          color: #047857;
          font-weight: 600;
        }

        /* Entrance Animations */
        .animated-entrance {
          animation: entrance 1s cubic-bezier(0.19, 1, 0.22, 1) forwards;
        }

        @keyframes entrance {
          0% {
            opacity: 0;
            transform: translateY(40px) scale(0.95);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        /* Mobile responsiveness media queries */
        @media (max-width: 600px) {
          .invite-wrapper {
            padding: 15px;
          }
          .invite-card, .celebration-card {
            padding: 30px 20px;
            border-radius: 20px;
          }
          .romantic-title {
            font-size: 1.65rem;
            margin-bottom: 15px;
          }
          .romantic-message {
            font-size: 1rem;
            line-height: 1.6;
            margin-bottom: 20px;
          }
          .romantic-divider {
            margin: 15px 0;
          }
          .romantic-question {
            font-size: 1.3rem;
            margin-bottom: 25px;
          }
          .btn-yes, .btn-no {
            padding: 12px 24px;
            font-size: 0.95rem;
          }
          .btn-yes.full-screen-yes {
            font-size: 2.2rem !important;
          }
          .celebration-title {
            font-size: 2.1rem;
          }
          .celebration-message {
            font-size: 1.1rem;
          }
          .music-toggle {
            top: 15px;
            right: 15px;
            padding: 8px 12px;
            font-size: 0.8rem;
          }
        }
      `}</style>
    </div>
  );
}
