import type { Message } from '../../types/type';
import { useChatStore } from '../store/usechatstore';

interface MessageProps {
  message: Message;
}

export const MessageBubble = ({ message }: MessageProps) => {
  const removeReaction = useChatStore((s) => s.removeReaction);

  return (
    <div
      className={`relative rounded-xl flex flex-col p-2.5  w-fit max-w-[40%] wrap-break-word shadow-sm ${message.sender === 'user'
          ? 'bg-amber-700 text-amber-300 rounded-tr-none before:content-[""] before:absolute before:top-0 before:-right-2 before:border-t-8 before:border-t-amber-700 before:border-r-8 before:border-r-transparent'
          : 'bg-white text-amber-700 rounded-tl-none before:content-[""] before:absolute before:top-0 before:-left-2 before:border-t-8 before:border-t-white before:border-l-8 before:border-l-transparent'
        }`}
    >
      {message.replyTo && (
        <div
          className="mb-1 pl-2 border-l-4 border-amber-600 bg-black/10 rounded-sm py-1 pr-2 cursor-pointer min-w-0 max-w-full overflow-hidden"
          onClick={() => {
            document
              .getElementById(`msg-${message.replyTo!.id}`)
              ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }}
        >
          <div className="text-xs font-bold opacity-80">
            {message.replyTo.sender === 'user' ? 'You' : 'Stranger'}
          </div>
          <div className="text-sm opacity-90 h-5 w-full text-ellipsis overflow-hidden">
            {message.replyTo.content}
          </div>
        </div>
      )}

      
        <p className="text-sm w-full ">
          {message.content}
        </p>
    

      {(message.reactions?.user || message.reactions?.stranger) && (
        <div className="relative animate-emoji-pop h-7 w-7 bg-amber-400 rounded-full flex -bottom-3 items-center">
          {message.reactions?.user && (
            <button
              type="button"
              onClick={() => removeReaction(message.id)}
              className="inline-flex items-center bg-amber-800 border-amber-400 border-2 justify-center h-8 min-w-8 px-1.5 gap-1 rounded-full"
            >
              <span className="leading-none text-sm">
                {message.reactions.user}
              </span>
            </button>
          )}
          {message.reactions?.stranger && (
            <button
              type="button"
              className="inline-flex items-center bg-white border-amber-400 border-2 justify-center h-8 min-w-8 px-1.5 gap-1 rounded-full"
            >
              <span className="leading-none text-sm">
                {message.reactions.stranger}
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};