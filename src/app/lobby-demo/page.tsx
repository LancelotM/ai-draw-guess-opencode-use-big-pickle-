'use client';

import { useState } from 'react';
import { useSocket } from '@/hooks/useSocket';
import WaitingLobby from '@/components/WaitingLobby';

export default function LobbyDemo() {
  const { socket, room, setRoom } = useSocket();

  // 模拟房间数据用于演示
  const mockRoom = {
    id: 'DEMO01',
    players: [
      { id: '1', name: '你', score: 0, isDrawing: false },
      { id: '2', name: '玩家2', score: 0, isDrawing: false }
    ],
    currentDrawer: '1',
    gameState: 'waiting' as const,
    currentWord: '',
    round: 1,
    maxRounds: 3,
    timeLeft: 60,
    chatMessages: []
  };

  if (room) {
    return <WaitingLobby room={room} socket={socket} onLeaveRoom={() => setRoom(null)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          🎨 等候大厅演示
        </h1>
        <p className="text-gray-600 mb-6">
          这是一个等候大厅的演示页面
        </p>
        
        <div className="space-y-4">
          <button
            onClick={() => setRoom(mockRoom)}
            className="w-full px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            查看等候大厅演示
          </button>
          
          <a
            href="/multiplayer-test"
            className="block w-full px-6 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
          >
            进入多人游戏测试
          </a>
        </div>
      </div>
    </div>
  );
}