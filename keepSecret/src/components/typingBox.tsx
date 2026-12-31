import React from 'react';


export const TypingIndicator: React.FC = () => {
  return (
    <div className="inline-flex items-center gap-2 my-2" aria-label="Typing indicator">
      <div className="relative inline-flex items-center gap-1.5 px-3 py-3 bg-amber-800 shadow-sm rounded-xl rounded-tl-none w-fit shrink-0 animate-[slideUp_0.25s_ease-out] before:content-[''] before:absolute before:top-0 before:-left-2 before:border-t-8 before:border-t-amber-800 before:border-l-8 before:border-l-transparent">
        <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce [animation-delay:-0.32s]" />
        <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce [animation-delay:-0.16s]" />
        <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" />
      </div>
    </div>
  );
};