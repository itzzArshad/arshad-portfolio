import React, { useState, useEffect, useRef, useCallback } from 'react';
import CodeBlock from './CodeBlock';

interface MCQQuestion {
  question: string;
  options: string[];
  correct: number; // 0-indexed
  explanation?: string;
}

interface MCQQuizProps {
  topics: string[];
  icons: Record<string, string>;
  callAPI: (systemPrompt: string, userPrompt: string) => Promise<any>;
}

interface QuizStats {
  totalQuizzes: number;
  totalCorrect: number;
  totalAnswered: number;
  bestScore: number;
}

const LETTERS = ['A', 'B', 'C', 'D'];

/** Parse text and extract code blocks (```lang\ncode\n```) */
function parseTextWithCode(text: string): Array<{ type: 'text' | 'code'; content: string; language?: string }> {
  const segments: Array<{ type: 'text' | 'code'; content: string; language?: string }> = [];
  const codeBlockRegex = /```(\w*)\n?([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      const beforeText = text.substring(lastIndex, match.index).trim();
      if (beforeText) segments.push({ type: 'text', content: beforeText });
    }
    segments.push({ type: 'code', content: match[2].trim(), language: match[1] || undefined });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    const remaining = text.substring(lastIndex).trim();
    if (remaining) segments.push({ type: 'text', content: remaining });
  }

  if (segments.length === 0) segments.push({ type: 'text', content: text });
  return segments;
}

/** Renders text with inline code blocks */
function RichText({ text, style }: { text: string; style?: React.CSSProperties }) {
  const segments = parseTextWithCode(text);
  const hasCode = segments.some(s => s.type === 'code');

  return (
    <div style={style}>
      {segments.map((seg, i) => (
        seg.type === 'code' ? (
          <CodeBlock key={i} code={seg.content} language={seg.language} />
        ) : (
          <span key={i} style={{ whiteSpace: 'pre-wrap' }}>{seg.content}</span>
        )
      ))}
    </div>
  );
}

function loadStats(): QuizStats {
  try {
    const raw = localStorage.getItem('jp_mcq_stats');
    if (raw) return JSON.parse(raw);
  } catch { }
  return { totalQuizzes: 0, totalCorrect: 0, totalAnswered: 0, bestScore: 0 };
}

function saveStats(stats: QuizStats) {
  try {
    localStorage.setItem('jp_mcq_stats', JSON.stringify(stats));
  } catch { }
}

const MCQQuiz: React.FC<MCQQuizProps> = ({ topics, icons, callAPI }) => {
  const [topic, setTopic] = useState(topics[0]);
  const [diff, setDiff] = useState('Medium');
  const [questions, setQuestions] = useState<MCQQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(false);
  const [quizDone, setQuizDone] = useState(false);
  const [quizStarted, setQuizStarted] = useState(false);
  const [stats, setStats] = useState<QuizStats>(loadStats);
  const [showExplanation, setShowExplanation] = useState(false);
  const [explanation, setExplanation] = useState('');
  const [loadingExplanation, setLoadingExplanation] = useState(false);

  // Timer
  const [timerEnabled, setTimerEnabled] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const timerRef = useRef<any>(null);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    stopTimer();
    setTimeLeft(60);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          stopTimer();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [stopTimer]);

  // Auto-submit on timer expiry
  useEffect(() => {
    if (timerEnabled && timeLeft === 0 && !answered && quizStarted && questions.length > 0) {
      handleSelect(-1); // force wrong answer
    }
  }, [timeLeft, timerEnabled, answered, quizStarted, questions.length]);

  useEffect(() => {
    return () => stopTimer();
  }, [stopTimer]);

  const generateQuiz = async () => {
    setLoading(true);
    setQuizStarted(false);
    setQuestions([]);
    setCurrentIdx(0);
    setScore(0);
    setSelected(null);
    setAnswered(false);
    setQuizDone(false);
    setShowExplanation(false);
    setExplanation('');

    try {
      const res = await callAPI(
        `Generate exactly 5 Java MCQ questions. Keep questions SHORT. Each has 4 options, 1 correct (0-indexed). Use \`\`\`java for code. Return JSON array: [{"question":"...","options":["a","b","c","d"],"correct":0,"explanation":"brief"}]`,
        `Topic: ${topic}. Difficulty: ${diff}. Mix conceptual and code-based questions.`
      );

      // Handle both array response and object with array inside
      const questions = Array.isArray(res) ? res : (res.questions || res.data || []);

      if (Array.isArray(questions) && questions.length > 0) {
        const validated = questions.slice(0, 5).map((q: any) => ({
          question: q.question || 'Question unavailable',
          options: Array.isArray(q.options) ? q.options.slice(0, 4) : ['A', 'B', 'C', 'D'],
          correct: typeof q.correct === 'number' ? Math.min(Math.max(q.correct, 0), 3) : 0,
          explanation: q.explanation || ''
        }));
        setQuestions(validated);
        setQuizStarted(true);
        if (timerEnabled) startTimer();
      } else {
        setQuestions([{
          question: 'Failed to generate questions. Please try again.',
          options: ['—', '—', '—', '—'],
          correct: 0,
          explanation: ''
        }]);
        setQuizStarted(true);
      }
    } catch (err) {
      setQuestions([{
        question: 'Failed to load quiz. Check your connection and try again.',
        options: ['—', '—', '—', '—'],
        correct: 0,
        explanation: ''
      }]);
      setQuizStarted(true);
    }
    setLoading(false);
  };

  const handleSelect = (optionIdx: number) => {
    if (answered) return;
    setSelected(optionIdx);
    setAnswered(true);
    stopTimer();

    const isCorrect = optionIdx === questions[currentIdx].correct;
    if (isCorrect) setScore(s => s + 1);
  };

  const handleNext = () => {
    setShowExplanation(false);
    setExplanation('');
    if (currentIdx + 1 >= questions.length) {
      setQuizDone(true);
      const finalScore = score;
      const newStats = {
        totalQuizzes: stats.totalQuizzes + 1,
        totalCorrect: stats.totalCorrect + finalScore,
        totalAnswered: stats.totalAnswered + questions.length,
        bestScore: Math.max(stats.bestScore, Math.round((finalScore / questions.length) * 100))
      };
      setStats(newStats);
      saveStats(newStats);
    } else {
      setCurrentIdx(i => i + 1);
      setSelected(null);
      setAnswered(false);
      if (timerEnabled) startTimer();
    }
  };

  const handleExplain = async () => {
    if (questions[currentIdx].explanation) {
      setExplanation(questions[currentIdx].explanation);
      setShowExplanation(true);
      return;
    }
    setLoadingExplanation(true);
    try {
      const q = questions[currentIdx];
      const res = await callAPI(
        `You are a Java expert. Explain why the correct answer is correct in 2-3 concise sentences. If code helps explain, use \`\`\`java code blocks. Respond ONLY with plain text, not JSON.`,
        `Question: ${q.question}\nOptions: ${q.options.join(', ')}\nCorrect answer: ${q.options[q.correct]}`
      );
      const text = typeof res === 'string' ? res : (res.text || res.answer || JSON.stringify(res));
      setExplanation(text);
      setShowExplanation(true);
    } catch {
      setExplanation('Could not load explanation.');
      setShowExplanation(true);
    }
    setLoadingExplanation(false);
  };

  const currentQ = questions[currentIdx];
  const accuracy = stats.totalAnswered > 0 ? Math.round((stats.totalCorrect / stats.totalAnswered) * 100) : 0;

  // Check if an option contains code
  const hasCode = (text: string) => text.includes('```');

  return (
    <div>
      {/* Stats Bar */}
      <div className="prep-stats-grid">
        <div className="prep-stat-card">
          <div className="prep-stat-value">{stats.totalQuizzes}</div>
          <div className="prep-stat-label">QUIZZES</div>
        </div>
        <div className="prep-stat-card">
          <div className="prep-stat-value" style={{ color: accuracy >= 70 ? '#34d399' : accuracy >= 40 ? '#fbbf24' : '#f87171' }}>
            {accuracy}%
          </div>
          <div className="prep-stat-label">ACCURACY</div>
        </div>
        <div className="prep-stat-card">
          <div className="prep-stat-value" style={{ color: '#fbbf24' }}>
            {stats.bestScore}%
          </div>
          <div className="prep-stat-label">BEST</div>
        </div>
      </div>

      {/* Topic Selection */}
      {!quizStarted && !loading && (
        <>
          <div style={{ fontSize: '10px', color: '#334155', letterSpacing: '2px', marginBottom: '14px' }}>
            PICK A TOPIC
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '18px' }}>
            {topics.map(t => (
              <button
                key={t}
                className={`prep-topic-chip ${topic === t ? 'active' : ''}`}
                onClick={() => setTopic(t)}
              >
                {icons[t]} {t}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '7px', alignItems: 'center', marginBottom: '14px' }}>
            <span style={{ fontSize: '10px', color: '#334155' }}>LEVEL:</span>
            {['Easy', 'Medium', 'Hard'].map(d => (
              <button
                key={d}
                className={`prep-diff-btn prep-diff-${d.toLowerCase()} ${diff === d ? 'on' : ''}`}
                onClick={() => setDiff(d)}
              >
                {d}
              </button>
            ))}
          </div>

          {/* Timer toggle */}
          <div style={{
            display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '18px',
            padding: '10px 14px', borderRadius: '10px', background: '#111827',
            border: '1px solid rgba(255,255,255,0.06)'
          }}>
            <span style={{ fontSize: '10px', color: '#475569', letterSpacing: '1px' }}>⏱ TIMED MODE:</span>
            <button
              style={{
                padding: '4px 14px', borderRadius: '5px', border: '1px solid',
                borderColor: timerEnabled ? '#22d3ee' : 'rgba(255,255,255,0.1)',
                background: timerEnabled ? 'rgba(34,211,238,0.1)' : 'transparent',
                color: timerEnabled ? '#22d3ee' : '#475569',
                fontFamily: "'JetBrains Mono', monospace", fontSize: '11px', cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onClick={() => setTimerEnabled(!timerEnabled)}
            >
              {timerEnabled ? 'ON (60s)' : 'OFF'}
            </button>
            <span style={{ fontSize: '10px', color: '#334155' }}>60s per question</span>
          </div>

          <button className="prep-btn prep-btn-primary" onClick={generateQuiz}>
            🧠  Start Quiz
          </button>
        </>
      )}

      {/* Loading */}
      {loading && (
        <div className="prep-card" style={{ textAlign: 'center', padding: '40px' }}>
          <div className="prep-pulse" style={{ fontSize: '12px', color: 'rgba(34,211,238,0.35)' }}>
            generating {diff.toLowerCase()} MCQ quiz on {topic}...
          </div>
        </div>
      )}

      {/* Quiz In Progress */}
      {quizStarted && !quizDone && currentQ && (
        <div className="prep-fade-up">
          {/* Progress bar */}
          <div className="mcq-score-bar">
            <div className="mcq-score-item">
              <div className="mcq-score-value" style={{ color: '#22d3ee' }}>{currentIdx + 1}/{questions.length}</div>
              <div className="mcq-score-label">QUESTION</div>
            </div>
            <div className="mcq-progress-bar">
              <div className="mcq-progress-fill" style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }} />
            </div>
            <div className="mcq-score-item">
              <div className="mcq-score-value" style={{ color: '#34d399' }}>{score}</div>
              <div className="mcq-score-label">CORRECT</div>
            </div>
            {timerEnabled && (
              <div className={`prep-timer ${timeLeft <= 15 ? 'danger' : timeLeft <= 30 ? 'warning' : ''}`}>
                ⏱ {timeLeft}s
              </div>
            )}
          </div>

          {/* Question — now renders code blocks */}
          <div className="prep-card prep-card-blue">
            <div className="prep-tag" style={{ color: 'rgba(56,189,248,0.55)' }}>
              Q{currentIdx + 1} · {topic}
            </div>
            <RichText
              text={currentQ.question}
              style={{
                fontSize: '14px', lineHeight: '1.8', color: '#e2e8f0',
                fontFamily: "'Inter', 'Space Grotesk', sans-serif"
              }}
            />
          </div>

          {/* Options — now renders code blocks inside options */}
          <div style={{ marginBottom: '12px' }}>
            {currentQ.options.map((opt, i) => {
              let classes = 'mcq-option';
              if (answered) {
                classes += ' mcq-answered';
                if (i === currentQ.correct) classes += ' mcq-correct';
                if (i === selected && i !== currentQ.correct) classes += ' mcq-wrong mcq-selected';
              } else if (selected === i) {
                classes += ' mcq-selected';
              }

              const cleanOpt = opt.replace(/^[A-D]\)\s*/, '');
              const optHasCode = hasCode(cleanOpt);

              return (
                <div
                  key={i}
                  className={classes}
                  onClick={() => !answered && handleSelect(i)}
                  style={optHasCode ? { flexDirection: 'column', alignItems: 'stretch' } : undefined}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <span className="mcq-option-letter">{LETTERS[i]}</span>
                    {optHasCode ? (
                      <RichText
                        text={cleanOpt}
                        style={{ flex: 1, fontSize: '13px', lineHeight: '1.6' }}
                      />
                    ) : (
                      <span style={{ flex: 1 }}>{cleanOpt}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Correct/Wrong feedback badge */}
          {answered && (
            <div className="prep-fade-up" style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              padding: '10px 14px', borderRadius: '8px', marginBottom: '12px',
              background: selected === currentQ.correct ? 'rgba(52,211,153,0.08)' : 'rgba(248,113,113,0.08)',
              border: `1px solid ${selected === currentQ.correct ? 'rgba(52,211,153,0.25)' : 'rgba(248,113,113,0.25)'}`,
            }}>
              <span style={{ fontSize: '18px' }}>
                {selected === currentQ.correct ? '✅' : '❌'}
              </span>
              <span style={{
                fontSize: '13px',
                color: selected === currentQ.correct ? '#34d399' : '#f87171',
                fontFamily: "'Inter', sans-serif",
              }}>
                {selected === currentQ.correct
                  ? 'Correct!'
                  : selected === -1
                    ? `Time's up! Answer: ${LETTERS[currentQ.correct]}`
                    : `Wrong — correct answer: ${LETTERS[currentQ.correct]}`
                }
              </span>
            </div>
          )}

          {/* Explain + Next buttons */}
          {answered && (
            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }} className="prep-fade-up">
              <button
                className="prep-btn prep-btn-ghost"
                style={{ flex: 1 }}
                onClick={handleExplain}
                disabled={loadingExplanation || showExplanation}
              >
                {loadingExplanation ? '⠋ Loading...' : showExplanation ? '✓ Explained' : '💡 Explain'}
              </button>
              <button
                className="prep-btn prep-btn-primary"
                style={{ flex: 1 }}
                onClick={handleNext}
              >
                {currentIdx + 1 >= questions.length ? '📊 See Results' : '→ Next'}
              </button>
            </div>
          )}

          {/* Explanation — now renders code blocks */}
          {showExplanation && explanation && (
            <div className="prep-card prep-card-glow prep-fade-up" style={{ marginTop: '4px' }}>
              <div className="prep-tag" style={{ color: 'rgba(34,211,238,0.4)' }}>💡 EXPLANATION</div>
              <RichText
                text={explanation}
                style={{
                  fontSize: '13px', lineHeight: '1.75', color: '#94a3b8',
                  fontFamily: "'Inter', 'Space Grotesk', sans-serif"
                }}
              />
            </div>
          )}
        </div>
      )}

      {/* Quiz Complete — improved results screen */}
      {quizDone && (
        <div className="prep-fade-up">
          <div className="prep-card prep-card-glow" style={{ textAlign: 'center', padding: '32px 20px' }}>
            {/* Trophy/emoji */}
            <div style={{ fontSize: '48px', marginBottom: '8px' }}>
              {score === questions.length ? '🏆' : score >= questions.length * 0.8 ? '🌟' : score >= questions.length * 0.6 ? '🎯' : score >= questions.length * 0.4 ? '💪' : '📚'}
            </div>

            {/* Score circle */}
            <div style={{
              width: '100px', height: '100px', borderRadius: '50%', margin: '0 auto 16px',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              background: `conic-gradient(${score / questions.length >= 0.6 ? '#34d399' : '#fbbf24'} ${(score / questions.length) * 360}deg, #1e293b 0deg)`,
              position: 'relative' as const,
            }}>
              <div style={{
                width: '82px', height: '82px', borderRadius: '50%', background: '#111827',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                position: 'absolute' as const,
              }}>
                <span style={{
                  fontSize: '28px', fontWeight: 700, color: '#e2e8f0',
                  fontFamily: "'JetBrains Mono', monospace"
                }}>
                  {score}/{questions.length}
                </span>
              </div>
            </div>

            {/* Percentage */}
            <div style={{
              fontSize: '14px', fontWeight: 600, marginBottom: '6px',
              color: score / questions.length >= 0.8 ? '#34d399' : score / questions.length >= 0.6 ? '#fbbf24' : '#f87171',
              fontFamily: "'JetBrains Mono', monospace"
            }}>
              {Math.round((score / questions.length) * 100)}% Accuracy
            </div>

            {/* Message */}
            <div style={{
              fontSize: '14px', color: '#64748b',
              fontFamily: "'Inter', sans-serif", marginBottom: '16px'
            }}>
              {score === questions.length
                ? 'Perfect score! You nailed it! 🔥'
                : score >= questions.length * 0.8
                  ? 'Excellent! Almost perfect!'
                  : score >= questions.length * 0.6
                    ? 'Good job! Keep practicing!'
                    : score >= questions.length * 0.4
                      ? 'Decent effort. Review the topics.'
                      : 'Keep studying. Practice makes perfect!'}
            </div>

            {/* Topic & difficulty badge */}
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              padding: '6px 14px', borderRadius: '20px',
              background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
              fontSize: '11px', color: '#475569', fontFamily: "'JetBrains Mono', monospace"
            }}>
              {icons[topic]} {topic} · {diff}
            </div>
          </div>

          <button className="prep-btn prep-btn-primary" onClick={generateQuiz} style={{ marginBottom: '10px' }}>
            🔄  New Quiz
          </button>
          <button
            className="prep-btn prep-btn-ghost"
            onClick={() => {
              setQuizStarted(false);
              setQuizDone(false);
              setQuestions([]);
              setCurrentIdx(0);
              setScore(0);
            }}
          >
            ← Change Topic
          </button>
        </div>
      )}
    </div>
  );
};

export default MCQQuiz;
