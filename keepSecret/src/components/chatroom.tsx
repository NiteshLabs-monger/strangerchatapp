import { useChatStore} from '../store/usechatstore'
import { MatchFilters } from './filters'
import TextChatRoom from './textChatRoom';


const Chatroom = () => {
    const matchPrefs = useChatStore((state) => state.matchPrefs);
    const setMatchPrefs = useChatStore((state) => state.setMatchPrefs);
    const handleStartSessionFromStore = useChatStore((state) => state.handleStartSession);
   

  return (
    <div className="flex flex-row h-dvh w-full items-stretch justify-center gap-0 bg-amber-300 p-0 font-custom xl:gap-3 xl:p-2">
      <div className="min-w-0 flex-1">
        <TextChatRoom />
      </div>

      <div className="hidden shrink-0 xl:block">
        <MatchFilters
          handleStartSession={handleStartSessionFromStore}
          prefs={matchPrefs}
          onChange={setMatchPrefs}
        />
      </div>
    </div>
  )
}

export default Chatroom