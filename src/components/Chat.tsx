'use client';

import { useState, useRef, useEffect } from 'react';
import { useSocket } from '@/hooks/useSocket';

interface ChatMessage {
  id: number;
  playerId: string;
  playerName: string;
  message: string;
  timestamp: Date;
}

export default function Chat() {
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { room, sendChatMessage } = useSocket();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [room?.chatMessages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !room) return;
    
    sendChatMessage(message.trim());
    setMessage('');
  };

  const isSystemMessage = (message: string) => {
    return message.includes('猜对了') || message.includes('开始绘画');
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-4 h-96 flex flex-col">
      <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
        <span className="mr-2">💬</span>
        聊天
      </h3>
      
      <div className="flex-1 overflow-y-auto space-y-2 mb-3">
        {room?.chatMessages.map((msg) => (
          <div key={msg.id} className="text-sm">
            {isSystemMessage(msg.message) ? (
              <div className="text-center py-2">
                <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-medium">
                  {msg.message}
                </span>
              </div>
            ) : (
              <div className="flex items-start space-x-2">
                <span className="font-medium text-blue-600 min-w-0">
                  {msg.playerName}:
                </span>
                <span className="text-gray-700 break-words">
                  {msg.message}
                </span>
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="flex space-x-2">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="输入猜测或聊天..."
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          maxLength={50}
        />
        <button
          type="submit"
          disabled={!message.trim()}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
        >
          发送
        </button>
      </form>
    </div>
  );
}