// router.tsx
import { createBrowserRouter} from "react-router-dom";

import StrangerChatHero from "../components/hero";
import Navbar from "../components/navbar";
import RulesSection from "../components/communityrules";
import Chatroom from "../components/chatroom";


export const router = createBrowserRouter([
  {
    path: "/text",
    element: <Chatroom/>,
   
  },
  {
    path : "/",
    element : <><Navbar/><StrangerChatHero/><RulesSection/></>
  }
],);


