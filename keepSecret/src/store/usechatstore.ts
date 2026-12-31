import { create } from 'zustand';
import type { Message ,MatchPreferences} from '../../types/type.ts';
import {
    getCountryFromNavigator,
} from '../../utils/mycountry.ts';

// Safe ID generator for both HTTPS/localhost and local Wi-Fi HTTP on mobile
const generateId = () =>
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;

interface ChatState {
    ws: WebSocket | null;
    messages: Message[];
    connStatus: string;
    partnerCountry: string;
    activeUsers: number;
    commonInterests: string[];
    matchPrefs: MatchPreferences;
    setMatchPrefs: (matchPrefs: MatchPreferences) => void;
    setCommonInterests: (commonInterests: string[]) => void;
    sendDisable: boolean;
    isTyping: boolean;
    replyingTo: Message | null;
    reactingToMessageId: string | null;
    setReactingToMessageId: (id: string | null) => void;
    showPicker :boolean;
    toggleshowPicker : () => void;
    inputemoji:string;
    setinputemoji: (emoji:string) => void;
    setreactionpicker: (message:any) => void;
    


    // Actions
    connect: (url: string) => void;
    disconnect: () => void;
    sendMessage: (textToSend: string) => void;
    sendTyping: () => void;
    skip: () => void;
    setReplyingTo: (msg: Message | null) => void;
    reactToMessage: (messageId: string, emoji: string) => void;
    removeReaction: (messageId: string) => void;
    handleStartSession: () => void;
    
}

let typingTimeout: ReturnType<typeof setTimeout> | null = null;

export const useChatStore = create<ChatState>((set, get) => ({
    ws: null,
    messages: [],
    connStatus: 'Disconnected',
    commonInterests: [],
    partnerCountry: '🌐',
    matchPrefs: {
        MyGender: 'other',
        MyAge: 21,
        MyCountry: getCountryFromNavigator(), // Use the user's country code
        PreferredGender: 'any',
        MinAge: 18,
        MaxAge: 35,
        PreferredCountry: 'ANY',
        Interests: [],
    },
    setMatchPrefs: (matchPrefs: MatchPreferences) => set({ matchPrefs }),
    setCommonInterests: (commonInterests: string[]) => set({ commonInterests }),
    activeUsers: 0,
    sendDisable: true,
    isTyping: false,
    replyingTo: null,
    reactingToMessageId: null,
    setReactingToMessageId: (id: string | null) => set({ reactingToMessageId: id }),
    showPicker: false,
    toggleshowPicker: () => set((state) => ({ showPicker: !state.showPicker })),
    inputemoji: "",
    setinputemoji: (emoji: string) => set({ inputemoji: emoji }),
    setreactionpicker: (message: Message) => {
        const { showPicker, reactingToMessageId, setReactingToMessageId } = get();
        console.log("entered setreactionpicker", message.id);

        if (showPicker && reactingToMessageId === message.id) {
            setReactingToMessageId(null);
            set({ showPicker: false });
        } else {
            setReactingToMessageId(message.id);
            set({ showPicker: true });
            console.log("new id", message.id);
        }
    },

    connect: (url: string) => {
        // Prevent duplicate connections in React StrictMode
        const ws = new WebSocket(url);
        const existingWs = get().ws;
        if (existingWs && existingWs.readyState === WebSocket.OPEN) {
            return;
        }

        

        ws.onopen = () => {
            set({ connStatus: 'Disconnected ' });
            
        };

        ws.onmessage = (event) => {
            if (typeof event.data === 'string') {
                // 1. Typing indicator ping
                if (event.data === 'typing') {
                    set({ isTyping: true });
                    if (typingTimeout) clearTimeout(typingTimeout);
                    typingTimeout = setTimeout(() => set({ isTyping: false }), 2000);
                    return;
                }

                // 2. Disconnected / Searching states
                if (
                    event.data.includes('disconnected') ||
                    event.data.includes('left') ||
                    event.data.includes('Searching')
                ) {
                    set({
                        connStatus: event.data,
                        sendDisable: true,
                        isTyping: false,
                        replyingTo: null,
                    });
                    return;
                }

                // 3. Connected to stranger
                if (event.data.includes('Connected to a random stranger')) {
                    set({
                        connStatus: event.data,
                        sendDisable: false,
                    });
                    return;
                }
            }

            // 4. JSON events
            let data: any = null;
            try {
                data = JSON.parse(event.data);
            } catch {
                // Fallback if plain text message is ever sent
                set((state) => ({
                    messages: [
                        ...state.messages,
                        {
                            id: generateId(),
                            content: event.data,
                            sender: 'stranger',
                            reactions: {},
                        },
                    ],
                }));
                return;
            }

            if (!data) return;

            switch (data.type) {
                case 'typing':
                    set({ isTyping: true });
                    if (typingTimeout) clearTimeout(typingTimeout);
                    typingTimeout = setTimeout(() => set({ isTyping: false }), 2000);
                    break;
                    
                case "match_found":
                     // Log the received data for debugging
                    set({
                        connStatus: "Connected",
                        commonInterests: Array.isArray(data.commonInterests) ? data.commonInterests : [],
                        partnerCountry: data.Country ?? "",
                        sendDisable: false,
                    });
                    break;

                case 'active_users':
                    set({ activeUsers: data.count });
                    break;

                case "searching":
                    set({
                        connStatus: "Searching",
                        sendDisable: true,
                    });
                    break;

                    

                case 'message':
                    set((state) => ({
                        isTyping: false,
                        messages: [
                            ...state.messages,
                            {
                                id: data.id || generateId(),
                                content: data.content,
                                sender: 'stranger',
                                reactions: {},
                                replyTo: data.replyTo,
                            },
                        ],
                    }));
                    break;

                case 'reaction':
                    set((state) => ({
                        messages: state.messages.map((msg) =>
                            msg.id === data.messageId
                                ? {
                                    ...msg,
                                    reactions: { ...(msg.reactions ?? {}), stranger: data.emoji },
                                }
                                : msg
                        ),
                    }));
                    break;

                case 'remove-reaction':
                    set((state) => ({
                        messages: state.messages.map((msg) =>
                            msg.id === data.messageId
                                ? {
                                    ...msg,
                                    reactions: { ...(msg.reactions ?? {}), stranger: undefined },
                                }
                                : msg
                        ),
                    }));
                    break;

                case "Stranger has disconnected":
                    set(() => ({
                        messages: [],
                        isTyping: false,
                        replyingTo: null,
                        sendDisable: true,
                        connStatus: 'Searching',
                        partnerCountry: '🌐'
                    }));
                    break;

                case "System: You are still alone in the room":
                    window.alert("System: You are still alone in the room. Please wait for a stranger to connect.");
                    break;

                default:
                    console.log('Unknown JSON event:', data);
            }
        };

        ws.onclose = () => {
            // ONLY clear state if THIS closing socket is still the active one in the store
            if (get().ws !== ws) return;

            set({
                ws: null,
                sendDisable: true,
                connStatus: 'Disconnected',

            });
        };

        set({ ws });
    },

    disconnect: () => {
        const { ws } = get();
        if (typingTimeout) clearTimeout(typingTimeout);

        // Set ws: null FIRST so ws.onclose ignores this intentional close
        set({
            ws: null,
            messages: [],
            isTyping: false,
            replyingTo: null,
            sendDisable: true,
            connStatus: 'Disconnected',
            partnerCountry: '🌐'
        });

        if (ws && ws.readyState !== WebSocket.CLOSED) {
            ws.close();
        }
    },

    sendMessage: (textToSend: string) => {
        const { ws, replyingTo } = get();
        if (!textToSend.trim()) return;
        if (!ws || ws.readyState !== WebSocket.OPEN) return;

        const id = generateId();
        const replyTo = replyingTo
            ? {
                id: replyingTo.id,
                content: replyingTo.content,
                sender: replyingTo.sender,
            }
            : undefined;

        ws.send(
            JSON.stringify({
                type: 'message',
                id,
                content: textToSend,
                replyTo,
            })
        );

        set((state) => ({
            messages: [
                ...state.messages,
                {
                    id,
                    content: textToSend,
                    sender: 'user',
                    reactions: {},
                    replyTo,
                },
            ],
            replyingTo: null,
        }));
    },

    sendTyping: () => {
        const { ws } = get();
        if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'typing' }));
        }
    },

    skip: () => {
        const { ws } = get();
        if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'skip' }));
            set({
                messages: [],
                isTyping: false,
                replyingTo: null,
                sendDisable: true,
                connStatus: 'Searching for a stranger...',
            });
        }
    },

    setReplyingTo: (msg) => set({ replyingTo: msg }),

    reactToMessage: (messageId, emoji) => {
        const { ws } = get();
        if (!ws || ws.readyState !== WebSocket.OPEN) return;

        set((state) => ({
            messages: state.messages.map((m) =>
                m.id === messageId
                    ? { ...m, reactions: { ...(m.reactions ?? {}), user: emoji } }
                    : m
            ),
        }));

        ws.send(JSON.stringify({ type: 'reaction', messageId, emoji }));
    },

    removeReaction: (messageId) => {
        const { ws } = get();
        if (!ws || ws.readyState !== WebSocket.OPEN) return;

        set((state) => ({
            messages: state.messages.map((m) =>
                m.id === messageId
                    ? { ...m, reactions: { ...(m.reactions ?? {}), user: undefined } }
                    : m
            ),
        }));

        ws.send(JSON.stringify({ type: 'remove-reaction', messageId }));

    },

    handleStartSession: () => {
        const { ws, matchPrefs } = get();
        if (!ws || ws.readyState !== WebSocket.OPEN) return;
        ws.send(JSON.stringify({ type: "find_match", Payload: matchPrefs }));
    }

}));

export const useTouchDeviceStore = create<{ isTouchDevice: boolean; setIsTouchDevice: (value: boolean) => void }>((set) => ({
    isTouchDevice: false,
    setIsTouchDevice: (value) => set({ isTouchDevice: value }),
}));
