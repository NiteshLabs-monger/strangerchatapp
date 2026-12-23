 export interface Message {
  id: string;
  content: string;
  sender: "user" | "stranger";
  reactions?: {user?:string,stranger?:string}
  replyTo?: { id: string; content: string; sender: "user" | "stranger" };
}

export interface reactionProps {
  children: React.ReactNode;
  message:Message;
   onReact: (messageId: string, emoji: string) => void;
  onReply: (msg: Message) => void; 
}


export interface MatchPreferences {
  MyGender: 'male' | 'female' | 'other';
  MyAge: number;
  MyCountry: string; // e.g., "IN", "US", "UK"
  PreferredGender: 'any' | 'male' | 'female';
  MinAge: number;
  MaxAge: number;
  PreferredCountry: string; // "ANY" or country code like "IN", "US"
  Interests: string[];
}
