import React from 'react';
import CodeBlock from './CodeBlock';

interface QuestionData {
  question: string;
  hint?: string;
  followup?: string;
}

interface QuestionCardProps {
  q: QuestionData;
}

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

const QuestionCard: React.FC<QuestionCardProps> = ({ q }) => {
  const segments = parseTextWithCode(q.question || '');

  return (
    <div className="prep-card prep-card-blue prep-fade-up">
      <div className="prep-tag" style={{ color: 'rgba(56, 189, 248, 0.55)' }}>❓ QUESTION</div>
      <div style={{
        fontSize: '14px',
        lineHeight: '1.8',
        color: '#e2e8f0',
        fontFamily: "'Inter', 'Space Grotesk', sans-serif"
      }}>
        {segments.map((seg, i) => (
          seg.type === 'code' ? (
            <CodeBlock key={i} code={seg.content} language={seg.language} />
          ) : (
            <span key={i} style={{ whiteSpace: 'pre-wrap' }}>{seg.content}</span>
          )
        ))}
      </div>

      {q.hint && (
        <div className="prep-hint-block" style={{
          background: 'rgba(251, 191, 36, 0.06)',
          borderLeft: '2px solid rgba(251, 191, 36, 0.45)'
        }}>
          <span className="prep-hint-block-label" style={{ color: '#fbbf24' }}>HINT</span>
          <span className="prep-hint-block-text" style={{ color: 'rgba(251, 191, 36, 0.6)' }}>{q.hint}</span>
        </div>
      )}

      {q.followup && (
        <div className="prep-hint-block" style={{
          background: 'rgba(34, 211, 238, 0.04)',
          borderLeft: '2px solid rgba(34, 211, 238, 0.25)'
        }}>
          <span className="prep-hint-block-label" style={{ color: 'rgba(34, 211, 238, 0.5)' }}>FOLLOW-UP</span>
          <span className="prep-hint-block-text" style={{ color: 'rgba(34, 211, 238, 0.5)' }}>{q.followup}</span>
        </div>
      )}
    </div>
  );
};

export default QuestionCard;
