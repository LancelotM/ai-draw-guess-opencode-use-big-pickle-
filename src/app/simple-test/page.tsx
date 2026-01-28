'use client';

import { useState } from 'react';
import { useSocket } from '@/hooks/useSocket';

export default function SimpleTest() {
  const { socket, room, setRoom, createRoom } = useSocket();
  const [playerName, setPlayerName] = useState('');

  console.log('SimpleTest - 当前状态:', { 
    hasSocket: !!socket, 
    hasRoom: !!room, 
    roomState: room?.gameState,
    playerCount: room?.players?.length 
  });

  const handleCreateRoom = () => {
    console.log('创建房间被调用', playerName);
    if (playerName.trim()) {
      createRoom(playerName.trim());
    }
  };

  const handleLeaveRoom = () => {
    console.log('离开房间被调用');
    setRoom(null);
  };

  if (room && room.gameState === 'waiting') {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg">
          <h1 className="text-2xl font-bold mb-4">✅ 等候大厅测试成功！</h1>
          <div className="space-y-2 mb-4">
            <p>房间号: <strong>{room.id}</strong></p>
            <p>游戏状态: <strong>{room.gameState}</strong></p>
            <p>玩家数量: <strong>{room.players.length}</strong></p>
            <p>玩家列表: {room.players.map(p => p.name).join(', ')}</p>
          </div>
          
          <div className="p-4 bg-green-50 rounded-lg mb-4">
            <p className="text-green-700">
              🎉 恭喜！你已经成功创建房间并进入等候大厅！
            </p>
          </div>

          {room.players[0]?.id === socket?.id && room.players.length >= 2 && (
            <button
              onClick={() => socket.emit('startGame', room.id)}
              className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600"
            >
              🎮 开始游戏 (测试)
            </button>
          )}

          {room.players.length < 2 && (
            <div className="p-3 bg-yellow-50 rounded-lg">
              <p className="text-yellow-700">
                ⚠️ 需要至少2名玩家才能开始游戏
              </p>
            </div>
          )}

          <button
            onClick={handleLeaveRoom}
            className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
          >
            离开房间
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-8">
      <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-lg">
        <h1 className="text-2xl font-bold mb-6 text-center">🧪 简单测试</h1>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">玩家名称</label>
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="输入你的名字"
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>
          
          <button
            onClick={handleCreateRoom}
            disabled={!playerName.trim() || !socket}
            className="w-full px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
          >
            创建房间
          </button>
        </div>

        <div className="mt-6 p-4 bg-gray-50 rounded-lg text-sm">
          <p><strong>连接状态:</strong> {socket ? '已连接' : '未连接'}</p>
          <p><strong>房间状态:</strong> {room ? '在房间中' : '未加入房间'}</p>
          <p><strong>测试目的:</strong> 验证创建房间→进入等候大厅的流程</p>
        </div>
      </div>
    </div>
  );
}