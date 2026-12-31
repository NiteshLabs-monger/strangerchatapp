import { useState } from "react";
import { Reply, FaceSlightlySmiling } from "lucide-react";
import {  type reactionProps } from '../../types/type';
import { useChatStore } from '../store/usechatstore';

const Reaction = ({ children, message}: reactionProps) => {
   
    const isUser = message.sender === "user";
    const onReply = useChatStore((s) => { return s.setReplyingTo})
    const reactionPicker = useChatStore((s) => s.setreactionpicker)

    const actionButtons = (
        <div
            className={`relative  flex items-center gap-1 transition-opacity opacity-0 hover:opacity-100`}
        >
            <button
                onClick={()=> onReply(message)}
                title="Reply"
                className="p-1 rounded-full"
            >
                <Reply size={20} className="text-amber-800" />
            </button>
            <button
                onClick={() => {
                    reactionPicker(message.id),
                console.log(message)}}
                title="React"
                className="p-1 rounded-full"
            >
                <FaceSlightlySmiling size={24} className="text-amber-800" />
            </button>

           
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