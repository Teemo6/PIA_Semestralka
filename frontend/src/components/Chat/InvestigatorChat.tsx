import { FetchMessages, useChat } from '../../hooks/useChat.ts';
import { useTranslation } from 'react-i18next';
import { UserReturn } from '../../interfaces/UserReturn.ts';
import { RefObject, useEffect, useRef } from 'react';
import { MessageReturn } from '../../interfaces/MessageReturn.ts';

function UserChat() {
  const { t } = useTranslation();

  const user: UserReturn = JSON.parse(localStorage.getItem('user') as string);
  const fetch: FetchMessages = useChat('investigator-chat');

  // Smooth scroll down
  const messagesEndRef: RefObject<HTMLDivElement> = useRef<HTMLDivElement>(null);
  useEffect((): void => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [fetch]);

  return (
    <div className="container mx-auto mt-10 max-w-xl">
      <div className="bg-white rounded-lg shadow-lg">
        <div className="bg-green-500 text-white text-center py-3 rounded-t-lg">
          <h2 className="text-xl font-semibold">{t('chat.watchingRoom')}</h2>
        </div>
        {fetch.error ? (
          <p>Error: {fetch.error}</p>
        ) : (
          <div className="p-4">
            <div className="h-96 overflow-y-auto mb-4">
              {fetch.messages.map((message: MessageReturn) => (
                <>
                  <div className={`mb-2 p-2 border rounded ${message.id === user.id ? 'bg-blue-100 text-right' : 'bg-gray-100'}`}>
                    <div className="flex items-center justify-between">
                      <span className="font-bold">{message.username}</span>
                      <button
                        onClick={() => (window.location.href = `/chat?userId=${message.id}`)}
                        className="btn bg-blue-500 hover:bg-blue-700 text-white font-bold py-1 px-2 rounded text-sm ml-4"
                      >
                        {t('chat.viewChat')}
                      </button>
                    </div>
                    <div>{message.message}</div>
                  </div>
                </>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default UserChat;
