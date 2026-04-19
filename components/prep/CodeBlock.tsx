import React, { useState } from 'react';

interface CodeBlockProps {
  code: string;
  language?: string;
}

// Lightweight Java/SQL syntax highlighter
function highlightSyntax(code: string, language: string): string {
  let html = code
    // Escape HTML first
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  if (language === 'sql') {
    // SQL keywords
    html = html.replace(
      /\b(SELECT|FROM|WHERE|INSERT|UPDATE|DELETE|JOIN|LEFT|RIGHT|INNER|OUTER|ON|AND|OR|NOT|IN|IS|NULL|ORDER|BY|GROUP|HAVING|LIMIT|AS|CREATE|TABLE|ALTER|DROP|INDEX|DISTINCT|UNION|COUNT|SUM|AVG|MAX|MIN|CASE|WHEN|THEN|ELSE|END|EXISTS|BETWEEN|LIKE|INTO|VALUES|SET)\b/gi,
      '<span class="kw">$1</span>'
    );
    // Strings
    html = html.replace(/('(?:[^'\\]|\\.)*')/g, '<span class="str">$1</span>');
    // Comments
    html = html.replace(/(--.*$)/gm, '<span class="comment">$1</span>');
  } else {
    // Java/general highlighting
    // Comments (single line)
    html = html.replace(/(\/\/.*$)/gm, '<span class="comment">$1</span>');
    // Multi-line comments
    html = html.replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="comment">$1</span>');
    // Annotations
    html = html.replace(/(@\w+)/g, '<span class="annotation">$1</span>');
    // Strings
    html = html.replace(/("(?:[^"\\]|\\.)*")/g, '<span class="str">$1</span>');
    // Numbers
    html = html.replace(/\b(\d+\.?\d*[fFdDlL]?)\b/g, '<span class="num">$1</span>');
    // Keywords
    html = html.replace(
      /\b(abstract|assert|boolean|break|byte|case|catch|char|class|const|continue|default|do|double|else|enum|extends|final|finally|float|for|goto|if|implements|import|instanceof|int|interface|long|native|new|package|private|protected|public|return|short|static|strictfp|super|switch|synchronized|this|throw|throws|transient|try|var|void|volatile|while|true|false|null)\b/g,
      '<span class="kw">$1</span>'
    );
    // Common types
    html = html.replace(
      /\b(String|Integer|Long|Double|Float|Boolean|List|Map|Set|Optional|Stream|CompletableFuture|HashMap|ArrayList|LinkedList|TreeMap|Queue|Deque|Object|Collection|Iterable|Iterator|Comparable|Comparator|Runnable|Callable|Thread|Exception|RuntimeException)\b/g,
      '<span class="type">$1</span>'
    );
  }

  return html;
}

function detectLanguage(code: string): string {
  const lower = code.toLowerCase();
  if (/\b(select|insert|update|delete|create table|alter table|from\s+\w+)\b/i.test(code)) return 'sql';
  if (/\b(public\s+class|private\s|import\s+java|system\.out|@override|@autowired|@service|@controller|@repository|@requestmapping|spring)/i.test(code)) return 'java';
  if (/\b(function|const|let|var|=>|console\.log)\b/.test(code)) return 'javascript';
  if (/\b(def\s|import\s|print\(|class\s.*:)\b/.test(code)) return 'python';
  return 'java'; // default for Java prep
}

const CodeBlock: React.FC<CodeBlockProps> = ({ code, language }) => {
  const [copied, setCopied] = useState(false);
  const lang = language || detectLanguage(code);
  const highlighted = highlightSyntax(code.trim(), lang);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code.trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = code.trim();
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="code-block-wrapper">
      <div className="code-block-header">
        <span className="code-block-lang">{lang}</span>
        <button
          className={`code-block-copy ${copied ? 'copied' : ''}`}
          onClick={handleCopy}
          title="Copy to clipboard"
        >
          {copied ? (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              Copied!
            </>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
              Copy
            </>
          )}
        </button>
      </div>
      <pre className="code-block-pre">
        <code dangerouslySetInnerHTML={{ __html: highlighted }} />
      </pre>
    </div>
  );
};

export default CodeBlock;
