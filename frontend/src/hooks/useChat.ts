import { useEffect, useState } from 'react';
import Pusher, { Channel } from 'pusher-js';
import { MyConstants } from '../MyConstants.ts';
import { MessageReturn } from '../interfaces/MessageReturn.ts';

export interface FetchMessages {
  messages: MessageReturn[];
  error: string | null;
}

export const useChat: (userId: string) => FetchMessages = (userId: string): FetchMessages => {
  const [messages, setMessages] = useState<MessageReturn[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect((): (() => void) => {
    Pusher.logToConsole = true;

    // Init pusher
    const pusher = new Pusher(MyConstants.PUSHER_ID, {
      cluster: MyConstants.PUSHER_CLUSTER,
      authEndpoint: MyConstants.PUSHER_AUTH,
      forceTLS: true,
      auth: {
        headers: {
          Authorization: `${localStorage.getItem('access_token')}`,
        },
      },
    });

    // Subscribe to channel
    const channel: Channel = pusher.subscribe(`private-${userId}`);
    channel.bind('pusher:subscription_error', (): void => {
      setError('You are not allowed to see this channel');
    });

    // Retrieve messages
    channel.bind('message', function (data: MessageReturn): void {
      setMessages((prevMessages: MessageReturn[]): MessageReturn[] => [...prevMessages, data]);
    });

    // Clean
    return (): void => {
      pusher.unsubscribe(`private-${userId}`);
    };
  }, [userId]);

  return { messages, error };
};
