import { useEffect, useRef, useState } from 'react';
import { TypingIndicator } from './typingBox.tsx';
import { Link } from 'react-router-dom';
import { ChatInput } from './chatinput.tsx';
import { MessageBubble } from './messagearr.tsx';
import ReactionWrapper from './reactionwrapper.tsx';
import { useChatStore } from '../store/usechatstore.ts';
import { MatchFilters } from './filters.tsx';
import { EmojiPickerPopover } from './emojipicker.tsx';
import Header from './header.tsx';



export default function TextChatRoom() {
  const messages = useChatStore((s) => s.messages);
  const isTyping = useChatStore((s) => s.isTyping);
  const reactToMessage = useChatStore((s) => s.reactToMessage);
  const reacttomessageID = useChatStore((s) => s.reactingToMessageId)
  const setReacttoMessageID = useChatStore((s) => s.setReactingToMessageId)
  const showPicker = useChatStore((s) => s.showPicker)
  
  const setemoji = useChatStore( (s) => s.setinputemoji)
  const [showFilters, setShowFilters] = useState(true);
  
  
 const matchPrefs = useChatStore((s) => s.matchPrefs);
 const setMatchPrefs = useChatStore((s) => s.setMatchPrefs);

  const replyingTo = useChatStore((s) => s.replyingTo);
  const sendDisable = useChatStore((s) => s.sendDisable);
  const WS_URL = import.meta.env.VITE_BACKEND_URL  ;
  const togglePicker =useChatStore(s => s.toggleshowPicker)

  
  const disconnect = useChatStore((s) => s.disconnect);
  const sendMessage = useChatStore((s) => s.sendMessage);
  const sendTyping = useChatStore((s) => s.sendTyping);
  const skip = useChatStore((s) => s.skip);
  const setReplyingTo = useChatStore((s) => s.setReplyingTo);
 
  const connect = useChatStore((s) => s.connect);

  
  
  

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  
  const inputORReact = (emoji:string) => {
    console.log("entersd input or react")
    if(reacttomessageID){
      console.log( reacttomessageID, emoji );
      reactToMessage(reacttomessageID,emoji)
      return
    }
     setemoji(emoji)
  }
  
  useEffect(() => {
    connect(WS_URL);


    return () => disconnect();
  }, []);

  
 
 
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  return (
    <div className=" h-full font-cascadia w-full sm:max-w-6xl bg-[#e59f1e] sm:p-3 rounded-none  shadow-md flex flex-col mx-auto overflow-y-auto">
      
      
      <Header toggleFilters={() => setShowFilters((prev) => !prev)} />
    <div className='xl:hidden'>
        <div
          className={`expand-box absolute top-[7%] inset-x-0 z-30  ${showFilters ? 'open pointer-events-auto' : 'pointer-events-none'
            }`}
        >
          <div className="expand-box-inner">
            <div className="expand-box-content max-h-[85dvh] overflow-y-auto">
              <MatchFilters
                prefs={matchPrefs}
                onChange={setMatchPrefs}
                setShowFilters={setShowFilters}
              />
            </div>
          </div>
        </div>
    </div>
        
    
        
      

      {/* ───── Message feed ───── */}
      <div className="messages w-full relative z-10 flex-1  flex flex-col gap-1 px-2 sm:px-4 py-2  overflow-y-auto scrollbar-none overflow-x-hidden min-h-0">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              id={`msg-${msg.id}`}
              className={`group relative  w-full flex mb-0.5 gap-1 animate-slideUp scrollbar-none  ${isUser ? 'justify-end' : 'justify-start'
                }`}
            >
              <ReactionWrapper
                message={msg}
              >
                <MessageBubble message={msg} />
              </ReactionWrapper>
            </div>
          );
        })}

        {isTyping && (
          <TypingIndicator />
         )}

        <div ref={messagesEndRef} />
      </div>
      
      
      
        <div
          className={`expand-box relative z-50 scrollbar-none ${showPicker ? 'open pointer-events-auto' : 'pointer-events-none'
            }`}
        >
          <div className="expand-box-inner">
            <div className="expand-box-content">
              <EmojiPickerPopover
                onSelect={(emoji) => {inputORReact(emoji)
                  console.log("recived emoji",emoji)}
                }
                onClose={() => {
                  setReacttoMessageID(null),
                  togglePicker()
                }
                }
              />
            </div>
          </div>
        </div>
    
      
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
      <div className="relative bottom-0.5 flex flex-col sm:flex-row sm:items-center gap-2 p-2 sm:p-3 border-t border-amber-500/40 shrink-0">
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