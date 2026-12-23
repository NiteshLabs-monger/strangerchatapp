import { useState } from 'react';
import { Reply, FaceSlightlySmiling } from "lucide-react";
import { EmojiPickerPopover } from './emojipicker';
import { type reactionProps } from '../../types/type';

const Reaction = ({ children, message, onReact, onReply }: reactionProps) => {
    const [showPicker, setShowPicker] = useState(false);
    const isUser = message.sender === "user";

    const actionButtons = (
        <div
            className={`relative flex items-center gap-1 transition-opacity ${showPicker ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                }`}
        >
            <button
                onClick={() => onReply(message)}
                title="Reply"
                className="p-1 rounded-full"
            >
                <Reply size={20} className="text-amber-800" />
            </button>
            <button
                onClick={() => setShowPicker((v) => !v)}
                title="React"
                className="p-1 rounded-full"
            >
                <FaceSlightlySmiling size={24} className="text-amber-800" />
            </button>

            {showPicker && (
                <EmojiPickerPopover
                    onSelect={(emoji) => onReact(message.id, emoji)}
                    onClose={() => setShowPicker(false)}
                    positionClass={`top-1/2 -translate-y-1/2 ${isUser ? "right-full mr-2" : "left-full ml-2"
                        }`}
                />
            )}
        </div>
    );

    return (
        <>
            {isUser && actionButtons}
            {children}
            {!isUser && actionButtons}
        </>
    );
    
};

export default Reaction;