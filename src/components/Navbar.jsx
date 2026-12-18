import React, { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  Menu,
  Moon,
  Plus,
  Sun,
  User,
  X,
} from 'lucide-react';

export default function Navbar({
  dark,
  onToggleDark,
  onOpenUpload,
  onOpenQuiz,
  onFilterType,
  contributorName,
  onChangeContributorName,
}) {
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [tempName, setTempName] = useState(contributorName);

  const jumpTo = (id) => {
    setMobileOpen(false);
    setMoreOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSaveName = (e) => {
    e.preventDefault();
    onChangeContributorName(tempName.trim() || 'Student Scholar');
    setProfileOpen(false);
  };

  return (
    <>
      <div className="vg-banner">
        <div className="vg-banner-inner">
          <span className="vg-banner-pill">100% Free Forever</span>
          <span>
            Notes Point Study Portal · Upload College &amp; School Notes, PYQs &amp; Formula Sheets
          </span>
          <button className="vg-banner-cta" onClick={() => onOpenUpload()}>
            Upload Now
          </button>
        </div>
      </div>

      <header className="vg-nav">
        <div className="vg-nav-inner">
          <a
            href="#top"
            className="vg-brand"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <div className="vg-brand-mark" aria-hidden="true">
              <BookOpen size={21} strokeWidth={2.4} />
            </div>
            <div className="vg-brand-text">
              <b>Notes Point</b>
              <small>Village of Knowledge</small>
            </div>
          </a>

          <nav className="vg-links" aria-label="Main navigation">
            <button className="vg-link-btn" onClick={() => jumpTo('library')}>
              Study Library
            </button>
            <button
              className="vg-link-btn"
              onClick={() => {
                onFilterType('PYQ Paper');
                jumpTo('library');
              }}
            >
              PYQ Vault
            </button>
            <button className="vg-link-btn" onClick={onOpenQuiz}>
              Daily Quiz
            </button>
            <button className="vg-link-btn" onClick={() => jumpTo('contributors')}>
              Contributors
            </button>

            <div className="vg-dropdown-wrap">
              <button
                className="vg-link-btn"
                onClick={() => setMoreOpen((v) => !v)}
                aria-expanded={moreOpen}
              >
                More <ChevronDown size={15} />
              </button>
              {moreOpen && (
                <div className="vg-dropdown" onMouseLeave={() => setMoreOpen(false)}>
                  {[
                    { type: 'Handwritten Notes', desc: 'Toppers’ scanned & written notes' },
                    { type: 'Formula Sheet', desc: 'One-night revision sheets' },
                    { type: 'E-Book / PDF', desc: 'Complete unit PDFs & booklets' },
                    { type: 'Lab / Assignment', desc: 'College practicals & viva prep' },
                    { type: 'Video Lecture', desc: 'Curated YouTube & class links' },
                  ].map((item) => (
                    <button
                      key={item.type}
                      className="vg-dropdown-item"
                      onClick={() => {
                        onFilterType(item.type);
                        jumpTo('library');
                      }}
                    >
                      <strong>{item.type}</strong>
                      <span>{item.desc}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </nav>

          <div className="vg-nav-actions">
            <button
              className="vg-icon-btn"
              onClick={onToggleDark}
              title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label="Toggle dark mode"
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button
              className="vg-profile-chip"
              onClick={() => {
                setTempName(contributorName);
                setProfileOpen(true);
              }}
              title="Set your contributor display name"
            >
              <User size={15} />
              <span>{contributorName}</span>
            </button>

            <button className="vg-btn-primary" onClick={() => onOpenUpload()}>
              <Plus size={17} />
              <span>Upload Notes</span>
            </button>

            <button
              className="vg-icon-btn vg-mobile-toggle"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Open menu"
            >
              {mobileOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div
            style={{
              padding: '12px 16px 18px',
              borderTop: '1px solid var(--line)',
              display: 'grid',
              gap: '6px',
              background: 'var(--surface)',
            }}
          >
            <button className="vg-link-btn" onClick={() => jumpTo('library')}>
              Study Library
            </button>
            <button
              className="vg-link-btn"
              onClick={() => {
                onFilterType('PYQ Paper');
                jumpTo('library');
              }}
            >
              PYQ Vault
            </button>
            <button
              className="vg-link-btn"
              onClick={() => {
                setMobileOpen(false);
                onOpenQuiz();
              }}
            >
              Daily Quiz
            </button>
            <button className="vg-link-btn" onClick={() => jumpTo('contributors')}>
              Top Contributors
            </button>
          </div>
        )}
      </header>

      {profileOpen && (
        <div className="vg-modal-backdrop" onClick={() => setProfileOpen(false)}>
          <div
            className="vg-modal"
            style={{ width: 'min(420px, 100%)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ margin: 0 }}>Contributor Profile</h3>
              <button className="vg-icon-btn" onClick={() => setProfileOpen(false)}>
                <X size={17} />
              </button>
            </div>
            <p style={{ margin: '0 0 14px', color: 'var(--mute)', fontSize: 14 }}>
              Namaste! Set the name shown when you upload notes, post doubts, or add quiz questions.
            </p>
            <form onSubmit={handleSaveName} style={{ display: 'grid', gap: 12 }}>
              <input
                className="vg-input"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                placeholder="e.g., Aditi Verma (B.Tech Sem 4)"
                maxLength={40}
              />
              <button type="submit" className="vg-btn-primary" style={{ justifyContent: 'center' }}>
                Save Display Name
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
