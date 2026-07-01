import { FetchMessages, useChat } from '../../hooks/useChat.ts';
import { ApiConnection } from '../../api/ApiConnection.ts';
import { RefObject, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { UserReturn } from '../../interfaces/UserReturn.ts';
import { MessageReturn } from '../../interfaces/MessageReturn.ts';

function UserChat() {
  const { t } = useTranslation();

  const user: UserReturn = JSON.parse(localStorage.getItem('user') as string);
  const token: string = localStorage.getItem('access_token') as string;

  // Get user id from storage or redirect
  let userId: string = user.id;
  const urlParams = new URLSearchParams(window.location.search);
  const redirected: string | null = urlParams.get('userId');
  if (redirected) {
    userId = redirected;
  }

  const fetch: FetchMessages = useChat(userId);

  const [message, setMessage] = useState('');
  const submit = async (e): Promise<void> => {
    e.preventDefault();

    ApiConnection.defaults.headers.common['Authorization'] = token;
    await ApiConnection.post(`/pusher/channel/${userId}`, { message });
    setMessage('');
  };

  // Smooth scroll down
  const messagesEndRef: RefObject<HTMLDivElement> = useRef<HTMLDivElement>(null);
  useEffect((): void => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [fetch, message]);

  return (
    <div className="container mx-auto mt-10 max-w-xl">
      <div className="bg-white rounded-lg shadow-lg">
        <div className="bg-blue-500 text-white text-center py-3 rounded-t-lg">
          <h2 className="text-xl font-semibold">{t('chat.support')}</h2>
        </div>
        {fetch.error ? (
          <p>Error: {fetch.error}</p>
        ) : (
          <div className="p-4">
            <div className="h-96 overflow-y-auto mb-4">
              {fetch.messages.map((message: MessageReturn) => (
                <div className={`mb-2 p-2 border rounded ${message.id === user.id ? 'bg-blue-100 text-right' : 'bg-gray-100'}`}>
                  <div className="font-bold">{message.username}</div>
                  <div>{message.message}</div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            <form onSubmit={(e) => submit(e)} className="flex">
              <input
                className="flex-grow p-2 border rounded-l"
                placeholder={t('chat.messagePlaceholder')}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <button className="bg-blue-500 text-white p-2 rounded-r">{t('chat.send')}</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default UserChat;
