import { useChatStore } from '../store/usechatstore'
import { MatchFilters } from './filters'
import TextChatRoom from './textChatRoom';

const Chatroom = () => {
    const matchPrefs = useChatStore((state) => state.matchPrefs);
    const setMatchPrefs = useChatStore((state) => state.setMatchPrefs);
  return (
    <div className='flex h-dvh p-2 font-custom bg-amber-300 w-full gap-3 justify-center items-stretch'>
        <TextChatRoom  />
        <MatchFilters prefs={matchPrefs} onChange={setMatchPrefs} />
    </div>
  )
}

export default Chatroom