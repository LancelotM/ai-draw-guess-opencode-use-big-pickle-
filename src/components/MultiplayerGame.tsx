'use client';

import { useState, useEffect } from 'react';
import { useSocket } from '@/hooks/useSocket';
import Lobby from '@/components/Lobby';
import MultiplayerCanvas from '@/components/MultiplayerCanvas';
import Chat from '@/components/Chat';
import WaitingLobby from '@/components/WaitingLobby';

export default function MultiplayerGame() {
  const { socket, room, setRoom } = useSocket();

  useEffect(() => {
    if (!socket) return;

    socket.on('roomCreated', (data) => {
      console.log('房间创建成功:', data);
      setRoom(data.room);
    });

    socket.on('joinedRoom', (data) => {
      console.log('加入房间成功:', data);
      setRoom(data.room);
    });

    socket.on('playerJoined', (data) => {
      console.log('玩家加入:', data);
      setRoom(data.room);
    });

    socket.on('playerLeft', (data) => {
      console.log('玩家离开:', data);
      setRoom(data.room);
    });

    socket.on('gameStarted', () => {
      console.log('游戏开始');
      setRoom(prev => prev ? { ...prev, gameState: 'playing' } : null);
    });

    socket.on('gameStateUpdate', (updatedRoom) => {
      console.log('游戏状态更新:', updatedRoom);
      setRoom(updatedRoom);
    });

    socket.on('error', (data) => {
      console.error('Socket错误:', data);
      alert(data.message);
    });

    return () => {
      socket.off('roomCreated');
      socket.off('joinedRoom');
      socket.off('playerJoined');
      socket.off('playerLeft');
      socket.off('gameStarted');
      socket.off('gameStateUpdate');
      socket.off('error');
    };
  }, [socket, setRoom]);

  // 如果没有房间信息，显示大厅
  if (!room) {
    return <Lobby />;
  }

  // 如果是等待状态，显示等候大厅
  if (room.gameState === 'waiting') {
    return (
      <WaitingLobby
        room={room}
        socket={socket}
        onLeaveRoom={() => setRoom(null)}
      />
    );
  }

  // 游戏进行中或结束状态
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                🎨 房间 {room.id}
              </h1>
              <p className="text-gray-600">
                状态: {room.gameState === 'playing' ? '游戏中' : 
                       room.gameState === 'roundEnd' ? '本轮结束' : '游戏结束'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">第 {room.round} / {room.maxRounds} 轮</p>
              <p className="text-lg font-semibold text-blue-600">
                {room.timeLeft}s
              </p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-4">
          <div className="lg:col-span-3">
            {room.gameState === 'playing' && (
              <div className="space-y-4">
                <MultiplayerCanvas 
                  isDrawing={room.currentDrawer === socket?.id}
                  timeLeft={room.timeLeft}
                />
              </div>
            )}

            {room.gameState === 'roundEnd' && (
              <div className="bg-white rounded-xl shadow-lg p-8 text-center">
                <h2 className="text-2xl font-bold mb-4">⏰ 时间到！</h2>
                <p className="text-gray-600 mb-4">
                  正确答案是: <span className="font-bold text-blue-600">{room.currentWord}</span>
                </p>
                <p className="text-sm text-gray-500">准备下一轮...</p>
              </div>
            )}

            {room.gameState === 'gameEnd' && (
              <div className="bg-white rounded-xl shadow-lg p-8 text-center">
                <h2 className="text-2xl font-bold mb-4">🎉 游戏结束！</h2>
                <div className="space-y-2">
                  {room.players
                    .sort((a, b) => b.score - a.score)
                    .map((player, index) => (
                      <div key={player.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <span className="text-lg font-bold">
                            {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '🏅'}
                          </span>
                          <span className="font-medium">{player.name}</span>
                        </div>
                        <span className="font-bold text-blue-600">{player.score}分</span>
                      </div>
                    ))}
                </div>
                <button
                  onClick={() => setRoom(null)}
                  className="mt-6 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  返回大厅
                </button>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="bg-white rounded-xl shadow-lg p-4">
              <h3 className="font-semibold text-gray-800 mb-3">👥 玩家列表</h3>
              <div className="space-y-2">
                {room.players.map((player) => (
                  <div key={player.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium">{player.name}</span>
                      {player.id === room.currentDrawer && room.gameState === 'playing' && (
                        <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">绘画中</span>
                      )}
                    </div>
                    <span className="text-sm font-bold text-blue-600">{player.score}</span>
                  </div>
                ))}
              </div>
            </div>

            <Chat />
          </div>
        </div>
      </div>
    </div>
  );
}