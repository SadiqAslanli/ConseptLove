'use client';

import React, { useState, useEffect } from 'react';
import { getInvitations, createInvitation, deleteInvitation, Invitation } from '../utils/db';

export default function AdminPage() {
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [baseUrl, setBaseUrl] = useState('');

  // Form states
  const [title, setTitle] = useState('');
  const [question, setQuestion] = useState('Will you be my Valentine? 💖');
  const [senderName, setSenderName] = useState('');
  const [theme, setTheme] = useState<'pink' | 'red' | 'starry' | 'sunset'>('pink');
  const [musicUrl, setMusicUrl] = useState('');
  const [meetingDate, setMeetingDate] = useState('');
  const [meetingTime, setMeetingTime] = useState('');
  const [activeTab, setActiveTab] = useState<'invite' | 'question' | 'responses'>('invite');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Check URL token or local storage on load
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setBaseUrl(window.location.origin);
      
      const params = new URLSearchParams(window.location.search);
      const token = params.get('token');
      const savedAuth = localStorage.getItem('admin_authorized');

      if (token === 'love' || savedAuth === 'true') {
        setIsAuthorized(true);
        localStorage.setItem('admin_authorized', 'true');
      }
    }
  }, []);

  useEffect(() => {
    if (isAuthorized) {
      setInvitations(getInvitations());
    }
  }, [isAuthorized]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'superadmin' && password === 'superadmin123') {
      setIsAuthorized(true);
      localStorage.setItem('admin_authorized', 'true');
      setError('');
    } else {
      setError('Yanlış istifadəçi adı və ya şifrə!');
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();

    if (!question.trim()) {
      alert('Zəhmət olmasa sualı doldurun!');
      return;
    }

    createInvitation({
      title: activeTab === 'question' ? title.trim() || 'Sual Dəvəti' : '',
      message: '',
      question,
      senderName: senderName.trim() || undefined,
      theme,
      musicUrl: musicUrl || undefined,
      meetingDate: meetingDate || undefined,
      meetingTime: meetingTime || undefined,
    });

    // Reset fields
    setTitle('');
    setQuestion('Will you be my Valentine? 💖');
    setSenderName('');
    setTheme('pink');
    setMusicUrl('');
    setMeetingDate('');
    setMeetingTime('');
    // Refresh invitations list immediately and go to Responses tab
    setInvitations(getInvitations());
    setActiveTab('responses');
  };

  const handleDelete = (id: string) => {
    if (confirm('Bu dəvəti silmək istədiyinizdən əminsiniz?')) {
      deleteInvitation(id);
      setInvitations(getInvitations());
    }
  };

  const copyLink = (id: string) => {
    const link = `${baseUrl}/invite/${id}`;
    navigator.clipboard.writeText(link);
    alert('Dəvət linki kopyalandı! Sevgilinizə göndərə bilərsiniz 💖');
  };

  const shareWhatsApp = (invite: Invitation) => {
    const link = `${baseUrl}/invite/${invite.id}`;
    const text = `${invite.title || 'Sənə dəvət'} - ${link}`;
    if (navigator.share) {
      navigator.share({ title: invite.title || 'Dəvət', text, url: link }).catch(() => {
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
      });
      return;
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const copyForInstagram = (id: string) => {
    const link = `${baseUrl}/invite/${id}`;
    navigator.clipboard.writeText(link).then(() => {
      alert('Dəvət linki Instagram üçün kopyalandı — yapışdırıb paylaşın!');
    }).catch(() => {
      alert('Kopyalama alınmadı');
    });
  };

  const acceptedCount = invitations.filter((invite) => invite.status === 'accepted').length;
  const pendingCount = invitations.length - acceptedCount;
  const pageTitle = activeTab === 'invite' ? 'Dəvət Göndər' : activeTab === 'question' ? 'Sual Ver' : 'Gələn Cavablar';
  const isQuestionTab = activeTab === 'question';
  const isResponsesTab = activeTab === 'responses';

  if (!isAuthorized) {
    return (
      <div className="admin-login-container">
        <div className="glass-panel admin-card">
          <div className="admin-header">
            <h1>Eşq Paneli</h1>
            <p>Dəvətlər yaratmaq və idarə etmək üçün daxil olun</p>
          </div>

          <form onSubmit={handleLogin} className="admin-form">
            <div className="form-group">
              <label htmlFor="username">İstifadəçi adı</label>
              <input
                type="text"
                id="username"
                placeholder="İstifadəçi adını daxil edin..."
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="input-field"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="password">Şifrə</label>
              <input
                type="password"
                id="password"
                placeholder="Şifrəni daxil edin..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                required
              />
            </div>

            {error && <p className="error-message">{error}</p>}

            <button type="submit" className="btn btn-primary">
              Giriş Et
            </button>
          </form>
        </div>

      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className={`sidebar-backdrop ${sidebarOpen ? 'visible' : ''}`} onClick={() => setSidebarOpen(false)} />
      <div className={`admin-shell ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="sidebar-brand">
            <div className="brand-mark">E</div>
            <div>
              <p>Admin Paneli</p>
              <h2>Eşq</h2>
            </div>
            <button type="button" className="sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="Close menu">
              ✕
            </button>
          </div>

          <nav className="sidebar-nav">
            <button
              type="button"
              className={`tab-link ${activeTab === 'invite' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('invite');
                setSidebarOpen(false);
              }}
            >
              Dəvət Göndər
            </button>
            <button
              type="button"
              className={`tab-link ${activeTab === 'question' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('question');
                setSidebarOpen(false);
              }}
            >
              Sual Ver
            </button>
            <button
              type="button"
              className={`tab-link ${activeTab === 'responses' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('responses');
                setSidebarOpen(false);
              }}
            >
              Gələn Cavablar
            </button>
          </nav>

          <button
            onClick={() => {
              localStorage.removeItem('admin_authorized');
              setIsAuthorized(false);
            }}
            className="logout-btn sidebar-logout"
          >
            Çıxış Et
          </button>
        </aside>

        <main className="admin-main">
          <header className="mobile-header">
            <button
              className="sidebar-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle navigation"
            >
              ☰
            </button>
            <div>
              <p className="topbar-subtitle">Admin Paneli</p>
              <h1>{pageTitle}</h1>
            </div>
          </header>

          <div className="admin-topbar">
            <button
              className="sidebar-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle navigation"
            >
              ☰
            </button>
            <div>
              <p className="topbar-subtitle">Səhifələr</p>
              <h1>{pageTitle}</h1>
            </div>
          </div>

          <section className="admin-content">
            {(activeTab === 'invite' || activeTab === 'question') && (
              <div className="glass-panel content-card">
                <div className="content-card-header">
                  <h2>{activeTab === 'invite' ? 'Yeni Dəvət Yarat' : 'Azad Sual Göndər'}</h2>
                  <p>
                    {activeTab === 'invite'
                      ? 'Romantik dəvətlər yaradın və cavabları buradan izləyin.'
                      : 'Qısa sual daxil edin; bu sual yeni bir dəvətnamə kimi saxlanacaq.'}
                  </p>
                </div>

                <form onSubmit={handleCreate} className="create-form">
                  {activeTab === 'question' && (
                    <div className="form-group">
                      <label>Sual Başlığı (istəyə bağlı)</label>
                      <input
                        type="text"
                        placeholder="Məsələn: Sən mənim üçün çox dəyərlisən..."
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="input-field"
                      />
                    </div>
                  )}

                  <div className="form-group">
                    <label>Sual</label>
                    <input
                      type="text"
                      placeholder="Məsələn: Mənimlə filmə gedərsən?"
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      className="input-field"
                      required
                    />
                  </div>

                  {activeTab === 'invite' && (
                    <>
                      <div className="form-group">
                        <label>Dəvət edənin adı (istəyə bağlı)</label>
                        <input
                          type="text"
                          placeholder="Məsələn: Leyla"
                          value={senderName}
                          onChange={(e) => setSenderName(e.target.value)}
                          className="input-field"
                        />
                      </div>

                      <div className="form-group">
                        <label>Musiqi URL (İstəyə bağlı)</label>
                        <input
                          type="text"
                          placeholder="MP3 fayl linki və ya boş buraxın"
                          value={musicUrl}
                          onChange={(e) => setMusicUrl(e.target.value)}
                          className="input-field"
                        />
                        <span className="hint-text">Varsayılan musiqi YouTube linki ilə açılacaq.</span>
                      </div>
                    </>
                  )}

                  <button type="submit" className="btn btn-primary submit-btn">
                    {activeTab === 'invite' ? 'Dəvət Göndər 💖' : 'Sualı Göndər 📩'}
                  </button>
                </form>
              </div>
            )}

            {isResponsesTab && (
              <div className="glass-panel content-card responses-card">
                <div className="content-card-header">
                  <h2>Gələn Cavablar</h2>
                  <p>Burada bütün göndərilən dəvətnamələr və onların cavab vəziyyətlərini görə bilərsiniz.</p>
                </div>

                <div className="summary-row">
                  <div className="summary-card">Bütün dəvətnamələr: {invitations.length}</div>
                  <div className="summary-card">Qəbul edilmiş: {acceptedCount}</div>
                  <div className="summary-card">Gözlənilir: {pendingCount}</div>
                </div>

                <div className="invitations-grid">
                  {invitations.length === 0 ? (
                    <div className="glass-panel empty-card">
                      <span className="empty-icon">✉️</span>
                      <h3>Hələ heç bir dəvət yoxdur</h3>
                      <p>"Dəvət Göndər" səhifəsindən ilk dəvətnaməni yaradın.</p>
                    </div>
                  ) : (
                    invitations.map((invite) => (
                      <div key={invite.id} className="glass-panel invite-card-preview">
                        <div className="invite-card-header">
                          <span className={`status-badge ${invite.status}`}>
                            {invite.status === 'accepted' ? 'QƏBUL EDİLDİ 💖' : 'Gözlənilir ⏳'}
                          </span>
                          <span className="invite-theme-badge">Tema: {invite.theme}</span>
                        </div>

                        <h3>{invite.title}</h3>
                        <div className="invite-question-preview">
                          <strong>Sual:</strong> {invite.question}
                        </div>
                        {(invite.meetingDate || invite.meetingTime) && (
                          <div className="invite-meeting-preview">
                            <strong>Görüş:</strong> {invite.meetingDate || 'Tarix yox'} {invite.meetingTime ? `, ${invite.meetingTime}` : ''}
                          </div>
                        )}
                        {invite.meetingActivity && (
                          <div className="invite-meeting-preview">
                            <strong>Aktivlik:</strong> {invite.meetingActivity}
                          </div>
                        )}

                        {invite.status === 'accepted' && invite.acceptedAt && (
                          <div className="acceptance-alert">
                            🎉 <strong>Bəli cavabı verdi!</strong> <br />
                            <small>Tarix: {new Date(invite.acceptedAt).toLocaleString()}</small>
                          </div>
                        )}

                        <div className="invite-card-actions">
                          <button
                            onClick={() => copyLink(invite.id)}
                            className="btn-action btn-copy"
                          >
                            Linki Kopyala 🔗
                          </button>
                          <button
                            onClick={() => shareWhatsApp(invite)}
                            className="btn-action btn-whatsapp"
                          >
                            WhatsApp ilə Göndər 📲
                          </button>
                          <button
                            onClick={() => copyForInstagram(invite.id)}
                            className="btn-action btn-instagram"
                          >
                            Instagram üçün Kopyala 📎
                          </button>
                          <button
                            onClick={() => handleDelete(invite.id)}
                            className="btn-action btn-delete"
                          >
                            Sil 🗑️
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </section>
        </main>
      </div>

      </div>
  );
}
