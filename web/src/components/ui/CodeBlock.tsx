import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export interface CodeBlockProps {
  code: string;
  language?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ code, language = 'bash' }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="ds-codeblock">
      <div className="ds-codeblock-header">
        <span className="ds-codeblock-lang">{language}</span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? 'Kopyalandı' : 'Kodu panoya kopyala'}
          className="ds-copy-btn"
        >
          {copied ? (
            <>
              <Check size={14} strokeWidth={2} aria-hidden="true" />
              <span>Kopyalandı</span>
            </>
          ) : (
            <>
              <Copy size={14} strokeWidth={1.75} aria-hidden="true" />
              <span>Kopyala</span>
            </>
          )}
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
};
