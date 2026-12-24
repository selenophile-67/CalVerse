import React, { useMemo } from 'react';
import katex from 'katex';

interface MathTextProps {
  latex: string;
  display?: boolean;
  className?: string;
}

export const MathText: React.FC<MathTextProps> = ({ latex, display = false, className = '' }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: display,
        throwOnError: false,
        strict: 'ignore',
        trust: false,
      });
    } catch {
      return '';
    }
  }, [latex, display]);

  if (!html) {
    return <span className={`font-mono ${className}`}>{latex}</span>;
  }

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
