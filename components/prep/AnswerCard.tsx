import React from 'react';
import CodeBlock from './CodeBlock';

interface AnswerData {
  answer: string;
  keyPoints?: string[];
  tip?: string;
}

interface AnswerCardProps {
  a: AnswerData;
  streak?: number;
}

/**
 * Parse answer text and extract code blocks marked with triple backticks.
 * Returns an array of segments: { type: 'text' | 'code', content: string, language?: string }
 */
function parseAnswerText(text: string): Array<{ type: 'text' | 'code'; content: string; language?: string }> {
  const segments: Array<{ type: 'text' | 'code'; content: string; language?: string }> = [];
  const codeBlockRegex = /```(\w*)\n?([\s\S]*?)```/g;

  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(text)) !== null) {
    // Text before code block
    if (match.index > lastIndex) {
      const beforeText = text.substring(lastIndex, match.index).trim();
      if (beforeText) {
        segments.push({ type: 'text', content: beforeText });
      }
    }

    // Code block
    segments.push({
      type: 'code',
      content: match[2].trim(),
      language: match[1] || undefined
    });

    lastIndex = match.index + match[0].length;
  }

  // Remaining text after last code block
  if (lastIndex < text.length) {
    const remaining = text.substring(lastIndex).trim();
    if (remaining) {
      segments.push({ type: 'text', content: remaining });
    }
  }

  // If no code blocks found, return the whole text
  if (segments.length === 0) {
    segments.push({ type: 'text', content: text });
  }

  return segments;
}

const AnswerCard: React.FC<AnswerCardProps> = ({ a, streak }) => {
  const segments = parseAnswerText(a.answer || '');

  return (
    <div className="prep-card prep-card-glow prep-fade-up">
      <div className="prep-tag" style={{ color: 'rgba(34, 211, 238, 0.55)' }}>✅ ANSWER</div>

      <div className="prep-answer-text">
        {segments.map((seg, i) => (
          seg.type === 'code' ? (
            <CodeBlock key={i} code={seg.content} language={seg.language} />
          ) : (
            <span key={i}>{seg.content}</span>
          )
        ))}
      </div>

      {a.keyPoints && a.keyPoints.length > 0 && (
        <div style={{ marginTop: '18px' }}>
          <div className="prep-tag" style={{ color: 'rgba(34, 211, 238, 0.4)' }}>KEY POINTS</div>
          {a.keyPoints.map((p, i) => (
            <div key={i} className="prep-key-point">
              <span className="prep-key-point-bullet">▸</span>
              <span>{p}</span>
            </div>
          ))}
        </div>
      )}

      {a.tip && (
        <div className="prep-hint-block" style={{
          marginTop: '16px',
          background: 'rgba(248, 113, 113, 0.04)',
          borderLeft: '2px solid rgba(248, 113, 113, 0.4)'
        }}>
          <span className="prep-hint-block-label" style={{ color: '#f87171' }}>🎯 INTERVIEW TIP</span>
          <span className="prep-hint-block-text" style={{ color: 'rgba(248, 113, 113, 0.65)' }}>{a.tip}</span>
        </div>
      )}

      {streak !== undefined && streak > 0 && (
        <div style={{
          marginTop: '16px',
          textAlign: 'center',
          fontSize: '13px',
          color: '#fbbf24',
          fontFamily: "'JetBrains Mono', monospace"
        }}>
          🔥 {streak} day streak — keep it going!
        </div>
      )}
    </div>
  );
};

export default AnswerCard;
