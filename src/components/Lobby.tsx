'use client';

import { useState } from 'react';
import { useSocket } from '@/hooks/useSocket';

export default function Lobby() {
  const [playerName, setPlayerName] = useState('');
  const [roomId, setRoomId] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const { createRoom, joinRoom, isConnected } = useSocket();

  const handleCreateRoom = () => {
    console.log('创建房间按钮被点击', { playerName, isConnected });
    if (!playerName.trim()) {
      alert('请输入玩家名称');
      return;
    }
    createRoom(playerName.trim());
  };

  const handleJoinRoom = () => {
    console.log('加入房间按钮被点击', { playerName, roomId, isConnected });
    if (!playerName.trim() || !roomId.trim()) {
      alert('请输入玩家名称和房间号');
      return;
    }
    setIsJoining(true);
    joinRoom(roomId.trim().toUpperCase(), playerName.trim());
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            🎨 你画我猜
          </h1>
          <p className="text-gray-600">和朋友一起在线绘画猜词！</p>
          <div className="mt-2 flex items-center justify-center">
            <div className={`w-2 h-2 rounded-full mr-2 ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <span className="text-sm text-gray-500">
              {isConnected ? '已连接' : '连接中...'}
            </span>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              玩家名称
            </label>
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="输入你的名字"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              maxLength={20}
            />
          </div>

          <div className="space-y-4">
            <button
              onClick={handleCreateRoom}
              disabled={!playerName.trim() || !isConnected}
              className="w-full px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg font-medium hover:from-purple-600 hover:to-blue-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              🏠 创建房间
            </button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">或</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                房间号
              </label>
              <input
                type="text"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                placeholder="输入6位房间号"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                maxLength={6}
              />
            </div>

            <button
              onClick={handleJoinRoom}
              disabled={!playerName.trim() || !roomId.trim() || !isConnected}
              className="w-full px-6 py-3 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-lg font-medium hover:from-green-600 hover:to-teal-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              🚪 加入房间
            </button>
          </div>
        </div>

        <div className="mt-8 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-medium text-gray-700 mb-2">🎮 游戏规则</h3>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>• 2-8名玩家同时游戏</li>
            <li>• 轮流绘画，其他人猜测</li>
            <li>• 猜对得分，最多3轮</li>
            <li>• 最高分者获胜</li>
          </ul>
        </div>
      </div>
    </div>
  );
}