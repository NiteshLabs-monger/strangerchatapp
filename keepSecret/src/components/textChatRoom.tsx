import { useEffect, useRef } from 'react';
import { TypingIndicator } from './typingBox.tsx';
import { Link } from 'react-router-dom';
import { ChatInput } from './chatinput.tsx';
import { MessageBubble } from './messagearr.tsx';
import ReactionWrapper from './reactionwrapper.tsx';
import { useChatStore } from '../store/usechatstore.ts';
import ConnStatusBar from '../mobilecomponents/connstatusbar.tsx';


export default function TextChatRoom() {
  const messages = useChatStore((s) => s.messages);
  const isTyping = useChatStore((s) => s.isTyping);
 

  const replyingTo = useChatStore((s) => s.replyingTo);
  const sendDisable = useChatStore((s) => s.sendDisable);
  const WS_URL = import.meta.env.VITE_BACKEND_URL ;
  console.log("Backend URL:", WS_URL); // Log the backend URL to verify it's being read correctly
  
  const disconnect = useChatStore((s) => s.disconnect);
  const sendMessage = useChatStore((s) => s.sendMessage);
  const sendTyping = useChatStore((s) => s.sendTyping);
  const skip = useChatStore((s) => s.skip);
  const setReplyingTo = useChatStore((s) => s.setReplyingTo);
  const reactToMessage = useChatStore((s) => s.reactToMessage);
  const connect = useChatStore((s) => s.connect);
  
  

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  
  
  useEffect(() => {
    connect(WS_URL);


    return () => disconnect();
  }, []);

  
 
 
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  return (
    <div className=" h-full font-cascadia w-full sm:max-w-6xl bg-[#e59f1e] sm:p-3 rounded-none sm:rounded-lg shadow-md flex flex-col mx-auto overflow-y-auto">
      
      
       
        <ConnStatusBar />
      

      {/* ───── Message feed ───── */}
      <div className="messages flex-1 flex flex-col gap-1 px-2 sm:px-4 py-2  overflow-y-auto scrollbar-none overflow-x-hidden min-h-0">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              id={`msg-${msg.id}`}
              className={`group relative flex mb-0.5 gap-1 animate-slideUp scrollbar-none max-w-[85%] sm:max-w-md lg:max-w-lg ${isUser ? 'self-end' : 'self-start'
                }`}
            >
              <ReactionWrapper
                message={msg}
                onReact={reactToMessage}
                onReply={setReplyingTo}
              >
                <MessageBubble message={msg} />
              </ReactionWrapper>
            </div>
          );
        })}

        {isTyping && (
          <div className="self-start px-2 bg-amber-700 rounded-2xl rounded-bl-none shadow-sm">
            <TypingIndicator />
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* ───── Reply preview ───── */}
      {replyingTo && (
        <div className="flex items-center animate-quote-in gap-2 mx-2 sm:mx-4 mb-1 px-3 py-2 bg-amber-200/70 rounded-md border-l-4 border-amber-700 shrink-0">
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-amber-900">
              {replyingTo.sender === 'user' ? 'You' : 'Stranger'}
            </div>
            <div className="text-sm text-gray-800 truncate">
              {replyingTo.content}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setReplyingTo(null)}
            className="text-amber-900 font-bold text-lg px-2 shrink-0"
            title="Cancel reply"
          >
            ✕
          </button>
        </div>
      )}

      {/* ───── Composer ───── */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 p-2 sm:p-3 border-t border-amber-500/40 shrink-0">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={skip}
            disabled={sendDisable}
            className="flex-1 sm:flex-none h-10 px-4 rounded-md bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors"
          >
            Skip
          </button>
          <Link
            to="/"
            onClick={disconnect}
            className="flex-1 sm:flex-none h-10 px-4 rounded-md bg-[#CBF3F0] hover:bg-[#b8e6e2] text-gray-800 text-sm font-medium transition-colors flex items-center justify-center"
          >
            Leave
          </Link>
        </div>

        <div className="flex-1 min-w-0">
          <ChatInput
            onSend={sendMessage}
            onChange={() => sendTyping()}
            sendDisable={sendDisable}
          />
        </div>
      </div>
    </div>
  );
}