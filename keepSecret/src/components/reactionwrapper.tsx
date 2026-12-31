import type { Message } from '../../types/type';
import Reaction from './reaction';
import SwipeToReply from '../mobilecomponents/swipetoreply.tsx';
import { useTouchDeviceStore} from '../store/usechatstore.ts';

interface ReactionWrapperProps {
  message: Message;
  children: React.ReactNode;
  
}

const ReactionWrapper = ({ message,children }: ReactionWrapperProps) => {
   const isTouch = useTouchDeviceStore((s) => {return s.isTouchDevice})
   

  if (isTouch) {
    return (
      <SwipeToReply message={message} >
        {children}
      </SwipeToReply>
    );
  }

  return (
    <Reaction message={message} >
      {children}
    </Reaction>
  );
};

export default ReactionWrapper;

  