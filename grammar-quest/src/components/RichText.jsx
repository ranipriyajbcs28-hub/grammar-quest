import React from 'react';

/**
 * Safely highlights *word* markers inside question prompts as bold, underlined yellow spans.
 */
export default function RichText({ text = '', className = '' }) {
  const parts = String(text).split(/(\*[^*]+\*)/g);
  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
          return (
            <span
              key={idx}
              className="underline decoration-yellow-300 decoration-2 underline-offset-4 font-extrabold text-yellow-200 bg-yellow-400/15 px-1.5 py-0.5 rounded-md mx-0.5"
            >
              {part.slice(1, -1)}
            </span>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </span>
  );
}
