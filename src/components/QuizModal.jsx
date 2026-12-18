import React, { useState } from 'react';
import { CheckCircle2, PlusCircle, Trophy, X, XCircle } from 'lucide-react';
import { STREAMS } from '../constants';

export default function QuizModal({
  open,
  quizzes,
  contributorName,
  onClose,
  onQuizAdded,
}) {
  const [tab, setTab] = useState('play'); // 'play' | 'add'
  const [answers, setAnswers] = useState({});
  const [question, setQuestion] = useState('');
  const [stream, setStream] = useState('B.Tech / Engineering');
  const [subject, setSubject] = useState('Computer Science');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctIndex, setCorrectIndex] = useState(0);
  const [explanation, setExplanation] = useState('');
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const answeredCount = Object.keys(answers).length;
  const correctCount = quizzes.reduce(
    (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );

  const handleAddMcq = async (e) => {
    e.preventDefault();
    const options = [optA, optB, optC, optD].filter((x) => x.trim());
    if (!question.trim() || options.length < 2) return;
    setSaving(true);
    try {
      const res = await fetch('/api/quizzes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stream,
          subject,
          question: question.trim(),
          options,
          correctIndex,
          explanation,
          author: contributorName,
        }),
      });
      if (res.ok) {
        const created = await res.json();
        onQuizAdded(created);
        setQuestion('');
        setOptA('');
        setOptB('');
        setOptC('');
        setOptD('');
        setExplanation('');
        setTab('play');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="vg-modal-backdrop" onClick={onClose}>
      <div className="vg-modal" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <div>
            <span className="vg-section-kicker" style={{ marginBottom: 2 }}>
              100% Free Practice
            </span>
            <h2 style={{ margin: 0, fontSize: 23 }}>Daily Quiz &amp; MCQ Bank</h2>
          </div>
          <button className="vg-icon-btn" onClick={onClose} aria-label="Close quiz">
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 18, alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            className={`vg-pill ${tab === 'play' ? 'active' : ''}`}
            onClick={() => setTab('play')}
          >
            Attempt Quiz ({quizzes.length})
          </button>
          <button
            className={`vg-pill ${tab === 'add' ? 'active' : ''}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            onClick={() => setTab('add')}
          >
            <PlusCircle size={14} /> Contribute an MCQ
          </button>

          {tab === 'play' && (
            <div
              style={{
                marginLeft: 'auto',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontWeight: 700,
                fontSize: 13.5,
                color: 'var(--gold)',
              }}
            >
              <Trophy size={16} /> Score: {correctCount}/{answeredCount || quizzes.length}
            </div>
          )}
        </div>

        {tab === 'play' ? (
          <div style={{ display: 'grid', gap: 14 }}>
            {quizzes.map((q, idx) => {
              const picked = answers[q.id];
              const isAnswered = picked !== undefined;
              return (
                <div
                  key={q.id}
                  style={{
                    background: 'var(--bg)',
                    border: '1px solid var(--line)',
                    borderRadius: 16,
                    padding: 16,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--mute)', marginBottom: 6 }}>
                    <span>Q{idx + 1} · {q.stream} · {q.subject}</span>
                    <span>By {q.author}</span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 15.5, marginBottom: 12 }}>
                    {q.question}
                  </div>
                  <div style={{ display: 'grid', gap: 8 }}>
                    {q.options.map((opt, optIdx) => {
                      const isCorrect = optIdx === q.correctIndex;
                      const isSelected = picked === optIdx;
                      let borderColor = 'var(--line)';
                      let bg = 'var(--surface)';
                      if (isAnswered) {
                        if (isCorrect) {
                          borderColor = '#16a34a';
                          bg = 'rgba(22, 163, 74, 0.1)';
                        } else if (isSelected) {
                          borderColor = '#dc2626';
                          bg = 'rgba(220, 38, 38, 0.1)';
                        }
                      }
                      return (
                        <button
                          key={optIdx}
                          disabled={isAnswered}
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                          style={{
                            textAlign: 'left',
                            padding: '10px 14px',
                            borderRadius: 11,
                            border: `1.5px solid ${borderColor}`,
                            background: bg,
                            color: 'var(--ink)',
                            fontSize: 14,
                            fontWeight: 600,
                            cursor: isAnswered ? 'default' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}
                        >
                          <span>{opt}</span>
                          {isAnswered && isCorrect && <CheckCircle2 size={17} color="#16a34a" />}
                          {isAnswered && isSelected && !isCorrect && <XCircle size={17} color="#dc2626" />}
                        </button>
                      );
                    })}
                  </div>
                  {isAnswered && q.explanation && (
                    <div
                      style={{
                        marginTop: 10,
                        padding: '9px 12px',
                        borderRadius: 10,
                        background: 'var(--surface-soft)',
                        fontSize: 13,
                        color: 'var(--ink-soft)',
                      }}
                    >
                      <strong>Explanation:</strong> {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <form onSubmit={handleAddMcq} style={{ display: 'grid', gap: 12 }}>
            <div className="vg-form-grid">
              <div className="vg-field">
                <label>Stream</label>
                <select className="vg-select" value={stream} onChange={(e) => setStream(e.target.value)}>
                  {STREAMS.filter((s) => s !== 'All').map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="vg-field">
                <label>Subject</label>
                <input
                  className="vg-input"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>
            </div>
            <div className="vg-field">
              <label>Question *</label>
              <textarea
                className="vg-textarea"
                rows={2}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                required
              />
            </div>
            <div className="vg-form-grid">
              <input className="vg-input" placeholder="Option A *" value={optA} onChange={(e) => setOptA(e.target.value)} required />
              <input className="vg-input" placeholder="Option B *" value={optB} onChange={(e) => setOptB(e.target.value)} required />
              <input className="vg-input" placeholder="Option C" value={optC} onChange={(e) => setOptC(e.target.value)} />
              <input className="vg-input" placeholder="Option D" value={optD} onChange={(e) => setOptD(e.target.value)} />
            </div>
            <div className="vg-field">
              <label>Correct Option</label>
              <select
                className="vg-select"
                value={correctIndex}
                onChange={(e) => setCorrectIndex(Number(e.target.value))}
              >
                <option value={0}>Option A</option>
                <option value={1}>Option B</option>
                <option value={2}>Option C</option>
                <option value={3}>Option D</option>
              </select>
            </div>
            <div className="vg-field">
              <label>Short Explanation</label>
              <input
                className="vg-input"
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="Why is this option correct?"
              />
            </div>
            <button type="submit" className="vg-btn-primary" disabled={saving}>
              {saving ? 'Adding...' : 'Publish Question to Quiz Bank'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
