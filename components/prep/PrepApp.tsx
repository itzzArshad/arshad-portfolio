import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import QuestionCard from './QuestionCard';
import AnswerCard from './AnswerCard';
import MCQQuiz from './MCQQuiz';
import './PrepStyles.css';

const TOPICS = [
  "Java Streams API", "Java Collections Framework",
  "Multithreading & Concurrency", "Spring Boot & Microservices",
  "REST API Design", "JVM Internals & GC", "Design Patterns",
  "SQL & Database Optimization", "Exception Handling",
  "Java 8+ Features", "Spring Security", "AML / Banking Domain",
];

const ICONS: Record<string, string> = {
  "Java Streams API": "⚡", "Java Collections Framework": "📦",
  "Multithreading & Concurrency": "🔄", "Spring Boot & Microservices": "🌱",
  "REST API Design": "🔗", "JVM Internals & GC": "⚙️",
  "Design Patterns": "🏗️", "SQL & Database Optimization": "🗄️",
  "Exception Handling": "🛡️", "Java 8+ Features": "☕",
  "Spring Security": "🔒", "AML / Banking Domain": "🏦",
};

const getDayTopic = () => {
  const diff = Math.floor((Date.now() - new Date("2024-01-01").getTime()) / 86400000);
  return TOPICS[diff % TOPICS.length];
};

/**
 * Try to repair truncated JSON from Gemini (token limit cuts it off mid-string)
 * Handles both objects {...} and arrays [{...}, ...]
 */
function repairJSON(raw: string): any {
  // First try normal parse
  try { return JSON.parse(raw); } catch {}

  let fixed = raw;

  // If ends mid-string, close the string
  const quoteCount = (fixed.match(/(?<!\\)"/g) || []).length;
  if (quoteCount % 2 !== 0) {
    fixed += '"';
  }

  // Close any unclosed arrays and objects
  const opens = { '{': 0, '[': 0 };
  let inString = false;
  for (let i = 0; i < fixed.length; i++) {
    const c = fixed[i];
    if (c === '"' && (i === 0 || fixed[i - 1] !== '\\')) { inString = !inString; continue; }
    if (inString) continue;
    if (c === '{') opens['{']++;
    if (c === '}') opens['{']--;
    if (c === '[') opens['[']++;
    if (c === ']') opens['[']--;
  }

  for (let i = 0; i < opens['{']; i++) fixed += '}';
  for (let i = 0; i < opens['[']; i++) fixed += ']';

  try { return JSON.parse(fixed); } catch {}

  // For arrays: extract all complete JSON objects from truncated array
  if (raw.trimStart().startsWith('[')) {
    const objects: any[] = [];
    let depth = 0;
    let objStart = -1;
    let inStr = false;
    for (let i = 0; i < raw.length; i++) {
      const c = raw[i];
      if (c === '"' && (i === 0 || raw[i-1] !== '\\')) { inStr = !inStr; continue; }
      if (inStr) continue;
      if (c === '{') { if (depth === 0) objStart = i; depth++; }
      if (c === '}') {
        depth--;
        if (depth === 0 && objStart >= 0) {
          try {
            objects.push(JSON.parse(raw.substring(objStart, i + 1)));
          } catch {}
          objStart = -1;
        }
      }
    }
    if (objects.length > 0) return objects;
  }

  // Last resort for objects: extract fields with regex
  const question = raw.match(/"question"\s*:\s*"((?:[^"\\]|\\.)*)(?:"|$)/)?.[1] || '';
  const answer = raw.match(/"answer"\s*:\s*"((?:[^"\\]|\\.)*)(?:"|$)/)?.[1] || '';
  const hint = raw.match(/"hint"\s*:\s*"((?:[^"\\]|\\.)*)(?:"|$)/)?.[1] || '';
  const tip = raw.match(/"tip"\s*:\s*"((?:[^"\\]|\\.)*)(?:"|$)/)?.[1] || '';
  const followup = raw.match(/"followup"\s*:\s*"((?:[^"\\]|\\.)*)(?:"|$)/)?.[1] || '';

  const keyPoints: string[] = [];
  const kpMatch = raw.match(/"keyPoints"\s*:\s*\[([\s\S]*?)(?:\]|$)/);
  if (kpMatch) {
    const items = kpMatch[1].match(/"((?:[^"\\]|\\.)*)"/g);
    if (items) items.forEach(item => keyPoints.push(item.replace(/^"|"$/g, '')));
  }

  if (question || answer) {
    return { question, answer, hint, tip, followup, keyPoints };
  }

  throw new Error('Could not parse Gemini response');
}

const callAPI = async (systemPrompt: string, userPrompt: string): Promise<any> => {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ systemPrompt, prompt: userPrompt }),
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    const errMsg = errData.error || `API error: ${res.status}`;
    throw new Error(errMsg);
  }
  const data = await res.json();
  let raw = (data.text || "{}");
  // Strip markdown JSON fences
  raw = raw.replace(/^```json\s*\n?/i, '').replace(/\n?```\s*$/i, '').trim();
  // Strip any leading text before JSON starts
  const firstBracket = Math.min(
    raw.indexOf('[') === -1 ? Infinity : raw.indexOf('['),
    raw.indexOf('{') === -1 ? Infinity : raw.indexOf('{')
  );
  if (firstBracket > 0 && firstBracket < Infinity) {
    raw = raw.substring(firstBracket);
  }
  try {
    return repairJSON(raw);
  } catch (e) {
    console.error('JSON parse failed. Raw (first 500 chars):', raw.substring(0, 500));
    throw e;
  }
};

interface QuestionData {
  question: string;
  hint?: string;
  followup?: string;
}

interface AnswerData {
  answer: string;
  keyPoints?: string[];
  tip?: string;
}

const PrepApp: React.FC = () => {
  const [tab, setTab] = useState<'daily' | 'topics' | 'mcq'>('daily');
  const [topic, setTopic] = useState(getDayTopic());
  const [diff, setDiff] = useState('Medium');
  const [q, setQ] = useState<QuestionData | null>(null);
  const [a, setA] = useState<AnswerData | null>(null);
  const [showA, setShowA] = useState(false);
  const [loadQ, setLoadQ] = useState(false);
  const [loadA, setLoadA] = useState(false);

  const [streak, setStreak] = useState(() => {
    try { return parseInt(localStorage.getItem("jp_streak") || "0"); } catch { return 0; }
  });
  const [answered, setAnswered] = useState(() => {
    try { return localStorage.getItem("jp_date") === new Date().toDateString(); } catch { return false; }
  });

  const todayTopic = getDayTopic();

  const reset = () => {
    setQ(null);
    setA(null);
    setShowA(false);
  };

  const getQuestion = async (t: string) => {
    setLoadQ(true);
    reset();
    try {
      const res = await callAPI(
        `You are a senior Java interviewer. Generate ONE commonly asked interview question for a 3.5yr Java dev. Keep the question CONCISE (max 3-4 sentences). If code is needed, use \`\`\`java blocks. Return JSON: {"question":"...","hint":"one-line hint","followup":"one follow-up"}`,
        `Topic: ${t}. Difficulty: ${diff}. Ask a practical question interviewers actually test.`
      );
      setQ(res);
    } catch (e: any) {
      console.error('Question error:', e);
      const msg = e?.message || '';
      const isRateLimit = msg.includes('Rate limited') || msg.includes('429') || msg.includes('503');
      setQ({ 
        question: isRateLimit 
          ? "⏳ Gemini is rate limited — wait 10-15 seconds and try again. Free tier has per-minute limits."
          : "Failed to load. Check connection and try again.", 
        hint: isRateLimit ? "Free tier: ~15 requests/minute" : "", 
        followup: "" 
      });
    }
    setLoadQ(false);
  };

  const getAnswer = async () => {
    if (!q) return;
    setLoadA(true);
    try {
      const res = await callAPI(
        `You are a friendly senior Java dev explaining answers simply. Keep answer SHORT (max 4-5 sentences + code if needed). Use \`\`\`java for code blocks. Return JSON: {"answer":"concise explanation with code","keyPoints":["point1","point2","point3"],"tip":"what interviewer wants to hear"}`,
        `Question: ${q.question}\n\nGive a clear, simple answer I can explain in an interview. Keep it concise.`
      );
      setA(res);
      setShowA(true);

      if (!answered) {
        const prev = localStorage.getItem("jp_date");
        const yesterday = new Date(Date.now() - 86400000).toDateString();
        const ns = prev === yesterday ? streak + 1 : 1;
        setStreak(ns);
        setAnswered(true);
        try {
          localStorage.setItem("jp_streak", ns.toString());
          localStorage.setItem("jp_date", new Date().toDateString());
        } catch { }
      }
    } catch (e: any) {
      console.error('Answer error:', e);
      const msg = e?.message || '';
      const isRateLimit = msg.includes('Rate limited') || msg.includes('429') || msg.includes('503');
      setA({ 
        answer: isRateLimit 
          ? "⏳ Rate limited — wait 10-15 seconds and click Reveal Answer again."
          : "Failed to load answer.", 
        keyPoints: [], 
        tip: isRateLimit ? "Free tier has per-minute token limits. Just wait and retry!" : "" 
      });
      setShowA(true);
    }
    setLoadA(false);
  };

  const Loader = ({ text }: { text: string }) => (
    <div className="prep-card prep-loader">
      <div className="prep-pulse prep-loader-text">{text}</div>
    </div>
  );

  return (
    <div className="prep-root">
      {/* Header */}
      <div className="prep-header">
        <div>
          <Link to="/prep" className="prep-header-title" style={{ textDecoration: 'none' }}>
            JAVA PREP
          </Link>
          <div className="prep-header-sub">ARSHAD · 3.5 YRS · FINTECH</div>
        </div>
        <div className="prep-header-streak">
          <div className="prep-header-streak-value" style={{ color: streak > 0 ? '#fbbf24' : '#1e293b' }}>
            {streak > 0 ? `🔥 ${streak}` : '☕'}
          </div>
          <div className="prep-header-streak-label">STREAK</div>
        </div>
      </div>

      {/* Content */}
      <div className="prep-container">
        {/* Back link */}
        <Link to="/" className="prep-back-link">
          ← back to portfolio
        </Link>

        {/* Tabs */}
        <div className="prep-tabs">
          {[
            { key: 'daily' as const, label: 'Daily Q' },
            { key: 'topics' as const, label: 'Topics' },
            { key: 'mcq' as const, label: 'MCQ Quiz' },
          ].map(t => (
            <button
              key={t.key}
              className={`prep-tab-btn ${tab === t.key ? 'active' : ''}`}
              onClick={() => { setTab(t.key); reset(); if (t.key === 'daily') setTopic(todayTopic); }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ==================== DAILY TAB ==================== */}
        {tab === 'daily' && (
          <>
            <div className="prep-card prep-card-glow prep-card-gradient" style={{ marginBottom: '16px' }}>
              <div className="prep-tag" style={{ color: 'rgba(34,211,238,0.55)' }}>TODAY'S TOPIC</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '24px' }}>{ICONS[todayTopic]}</span>
                <span style={{
                  fontSize: '18px', fontWeight: 700, color: '#22d3ee',
                  fontFamily: "'Inter', 'Space Grotesk', sans-serif"
                }}>
                  {todayTopic}
                </span>
              </div>
              <div style={{ fontSize: '10px', color: '#334155', marginTop: '8px' }}>
                {new Date().toLocaleDateString("en-IN", {
                  weekday: "long", day: "numeric", month: "long", year: "numeric"
                })}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '7px', alignItems: 'center', marginBottom: '16px' }}>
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

            <button
              className="prep-btn prep-btn-primary"
              onClick={() => getQuestion(todayTopic)}
              disabled={loadQ}
              style={{ marginBottom: '14px' }}
            >
              {loadQ ? '⠋  Generating...' : "⚡  Get Today's Question"}
            </button>

            {loadQ && <Loader text="generating question..." />}
            {q && !loadQ && <QuestionCard q={q} />}
            {q && !loadQ && !showA && (
              <button
                className="prep-btn prep-btn-reveal"
                onClick={getAnswer}
                disabled={loadA}
                style={{ marginBottom: '14px' }}
              >
                {loadA ? '⠋  Loading...' : '💡  Reveal Answer'}
              </button>
            )}
            {loadA && <Loader text="crafting answer..." />}
            {showA && a && <AnswerCard a={a} streak={streak} />}
          </>
        )}

        {/* ==================== TOPICS TAB ==================== */}
        {tab === 'topics' && (
          <>
            <div style={{ fontSize: '10px', color: '#334155', letterSpacing: '2px', marginBottom: '14px' }}>
              PICK A TOPIC
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '18px' }}>
              {TOPICS.map(t => (
                <button
                  key={t}
                  className={`prep-topic-chip ${topic === t ? 'active' : ''}`}
                  onClick={() => { setTopic(t); reset(); }}
                >
                  {ICONS[t]} {t}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '7px', alignItems: 'center', marginBottom: '16px' }}>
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

            <button
              className="prep-btn prep-btn-primary"
              onClick={() => getQuestion(topic)}
              disabled={loadQ}
              style={{ marginBottom: '14px' }}
            >
              {loadQ ? '⠋  Generating...' : '⚡  Generate Question'}
            </button>

            {loadQ && <Loader text="generating question..." />}
            {q && !loadQ && <QuestionCard q={q} />}
            {q && !loadQ && !showA && (
              <button
                className="prep-btn prep-btn-reveal"
                onClick={getAnswer}
                disabled={loadA}
                style={{ marginBottom: '14px' }}
              >
                {loadA ? '⠋  Loading...' : '💡  Reveal Answer'}
              </button>
            )}
            {loadA && <Loader text="crafting answer..." />}
            {showA && a && <AnswerCard a={a} />}
            {q && !loadQ && (
              <button
                className="prep-btn prep-btn-ghost"
                onClick={() => getQuestion(topic)}
                style={{ marginTop: '4px' }}
              >
                → Next Question
              </button>
            )}
          </>
        )}

        {/* ==================== MCQ TAB ==================== */}
        {tab === 'mcq' && (
          <MCQQuiz topics={TOPICS} icons={ICONS} callAPI={callAPI} />
        )}

        {/* Footer */}
        <div className="prep-footer">
          STREAMS · SPRING BOOT · MULTITHREADING · JVM · SQL<br />
          DESIGN PATTERNS · AML DOMAIN · MICROSERVICES<br />
          <Link to="/" style={{ color: 'rgba(34,211,238,0.15)', textDecoration: 'none' }}>
            arshadarif.in
          </Link>
          {' · '}
          <span style={{ color: 'rgba(34,211,238,0.12)' }}>powered by gemini</span>
        </div>
      </div>
    </div>
  );
};

export default PrepApp;
