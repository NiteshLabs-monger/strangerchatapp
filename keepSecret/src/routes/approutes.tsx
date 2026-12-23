// router.tsx
import { createBrowserRouter} from "react-router-dom";

import StrangerChatHero from "../components/hero";
import Navbar from "../components/navbar";
import RulesSection from "../components/communityrules";
import { VideoCallOverlay } from "../components/videocall";
import Chatroom from "../components/chatroom";


export const router = createBrowserRouter([
  {
    path: "/text",
    element: <Chatroom/>,
   
  },
  {
    path : "/",
    element : <><Navbar/><StrangerChatHero/><RulesSection/></>
  },
  {
    path: "/video",
    element: <VideoCallOverlay ws={new WebSocket(import.meta.env.VITE_WS_URL || 'ws://localhost:8080')} isCaller={true} onEndCall={() => {}} />,
  }
],);


