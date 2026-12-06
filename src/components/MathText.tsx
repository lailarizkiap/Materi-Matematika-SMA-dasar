import React, { useMemo } from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
  className?: string;
}

interface TextSegment {
  type: 'text' | 'inline' | 'block';
  content: string;
}

function parseMathSegments(input: string): TextSegment[] {
  const segments: TextSegment[] = [];
  let i = 0;
  let buffer = '';

  const flushText = () => {
    if (buffer.length > 0) {
      segments.push({ type: 'text', content: buffer });
      buffer = '';
    }
  };

  while (i < input.length) {
    if (input[i] === '$' && input[i + 1] === '$') {
      const end = input.indexOf('$$', i + 2);
      if (end !== -1) {
        flushText();
        segments.push({ type: 'block', content: input.slice(i + 2, end) });
        i = end + 2;
        continue;
      }
    }

    if (input[i] === '$') {
      let end = i + 1;
      while (end < input.length) {
        if (input[end] === '\\') {
          end += 2;
          continue;
        }
        if (input[end] === '$') {
          break;
        }
        end += 1;
      }
      if (end < input.length && input[end] === '$') {
        flushText();
        segments.push({ type: 'inline', content: input.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }

    buffer += input[i];
    i += 1;
  }

  flushText();
  return segments;
}

function renderInlineParagraph(line: string, keyPrefix: string) {
  const segments = parseMathSegments(line);
  return (
    <React.Fragment key={keyPrefix}>
      {segments.map((seg, idx) => {
        if (seg.type === 'text') {
          return <React.Fragment key={idx}>{seg.content}</React.Fragment>;
        }
        try {
          const html = katex.renderToString(seg.content, {
            displayMode: seg.type === 'block',
            throwOnError: false,
            strict: false,
          });
          if (seg.type === 'block') {
            return (
              <span
                key={idx}
                className="block my-2 overflow-x-auto"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            );
          }
          return <span key={idx} dangerouslySetInnerHTML={{ __html: html }} />;
        } catch {
          return <span key={idx}>{seg.content}</span>;
        }
      })}
    </React.Fragment>
  );
}

export const MathText: React.FC<MathTextProps> = ({ text, className = '' }) => {
  const lines = useMemo(() => text.split('\n').filter((l) => l.trim().length > 0), [text]);

  if (lines.length <= 1) {
    return <span className={className}>{renderInlineParagraph(text, 'single')}</span>;
  }

  return (
    <div className={`space-y-2 ${className}`}>
      {lines.map((line, idx) => (
        <p key={idx} className="leading-relaxed">
          {renderInlineParagraph(line, `line-${idx}`)}
        </p>
      ))}
    </div>
  );
};
