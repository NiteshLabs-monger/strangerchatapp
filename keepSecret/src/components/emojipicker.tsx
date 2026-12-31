
import { useChatStore } from "../store/usechatstore";



const QUICK_EMOJIS = [
  // Top Reactions & Laughing
  '😂', '🤣', '😭', '😅', '😊', '😁', '😄', '😃', '😀', '🙂',
  '😉', '😎', '😍', '🥰', '😘', '🤩', '😇', '🤗', '😋', '😜',

  // Emotions & Expressions
  '🤔', '🙄', '😏', '😔', '😢', '😡', '😱', '😳', '🤯', '😴',
  '😌', '😒', '🤭', '🫣', '😬', '😮‍💨', '🫠', '💀', '👀', '🙈',

  // Hearts & Love
  '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '💕', '💞',
  '💓', '💗', '💖', '❣️', '💔', '❤️‍🔥', '🫶',

  // Hands & Gestures
  '👍', '👎', '🙏', '👏', '🙌', '👌', '✌️', '🤝', '💪', '👋',
  '🤷', '🤦', '👉', '👇', '☝️',

  // Hype, Celebration & Symbols
  '🔥', '✨', '🎉', '💯', '✅', '🚀', '💡', '🎶', '🌟', '💥',
  '‼️', '🌹', '🌸', '☀️', '🌙',
] 

interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
  onClose: () => void;
  
}


export const EmojiPickerPopover = ({ onSelect, onClose}: EmojiPickerProps) => {

    return (
    <>
      

      <div className={` rounded-xl  bg-amber-900 grid grid-cols-[repeat(auto-fill,minmax(40px,1fr))] gap-1.5 max-h-60 overflow-y-auto p-2`}>
        {QUICK_EMOJIS.map((emoji) => (
          <button
            key={emoji}
            type="button"
            onClick={() => {
              onSelect(emoji);
              onClose();
              console.log("recieved emoji")

            }}
            className="p-1.5 rounded-md text-xl transition-transform hover:scale-125 active:scale-95 text-center"
          >
            {emoji}
          </button>
        ))}
      </div>
    </>
  );
};