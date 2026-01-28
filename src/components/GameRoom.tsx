'use client';

import { useEffect } from 'react';
import { useSocket } from '@/hooks/useSocket';

export default function GameRoom() {
  const { socket, room, playerName, setRoom } = useSocket();

  useEffect(() => {
    if (!socket) return;

    socket.on('roomCreated', (data) => {
      setRoom(data.room);
    });

    socket.on('joinedRoom', (data) => {
      setRoom(data.room);
    });

    socket.on('playerJoined', (data) => {
      setRoom(data.room);
    });

    socket.on('playerLeft', (data) => {
      setRoom(data.room);
    });

    socket.on('gameStarted', (data) => {
      setRoom(prev => prev ? { ...prev, gameState: 'playing' } : null);
    });

    socket.on('yourTurnToDraw', (data) => {
      console.log('轮到你绘画:', data.word);
    });

    socket.on('correctGuess', (data) => {
      console.log('猜对了:', data.player.name, data.word);
    });

    socket.on('roundEnd', (data) => {
      console.log('本轮结束:', data.word);
    });

    socket.on('gameEnd', (data) => {
      console.log('游戏结束:', data.winner.name);
    });

    socket.on('newChatMessage', (message) => {
      setRoom(prev => prev ? {
        ...prev,
        chatMessages: [...prev.chatMessages, message]
      } : null);
    });

    return () => {
      socket.off('roomCreated');
      socket.off('joinedRoom');
      socket.off('playerJoined');
      socket.off('playerLeft');
      socket.off('gameStarted');
      socket.off('yourTurnToDraw');
      socket.off('correctGuess');
      socket.off('roundEnd');
      socket.off('gameEnd');
      socket.off('newChatMessage');
    };
  }, [socket, setRoom]);

  if (!room) {
    return <div>加载中...</div>;
  }

  const isCurrentPlayerDrawing = room.currentDrawer === socket?.id;
  const currentDrawer = room.players.find(p => p.id === room.currentDrawer);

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
                状态: {room.gameState === 'waiting' ? '等待中' : 
                       room.gameState === 'playing' ? '游戏中' : 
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
            {room.gameState === 'waiting' && (
              <div className="bg-white rounded-xl shadow-lg p-8 text-center">
                <h2 className="text-xl font-semibold mb-4">等待玩家加入...</h2>
                <div className="space-y-2">
                  {room.players.map((player) => (
                    <div key={player.id} className="text-gray-700">
                      {player.name} {player.id === socket?.id && '(你)'}
                    </div>
                  ))}
                </div>
                {room.players.length >= 2 && (
                  <button className="mt-6 px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors">
                    开始游戏
                  </button>
                )}
              </div>
            )}

            {(room.gameState === 'playing' || room.gameState === 'roundEnd') && (
              <div className="space-y-4">
                {isCurrentPlayerDrawing && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                    <p className="text-green-700 font-medium">
                      🎨 轮到你绘画了！
                    </p>
                    <p className="text-green-600 text-sm mt-1">
                      请画出: <span className="font-bold text-lg">{room.currentWord}</span>
                    </p>
                  </div>
                )}

                {!isCurrentPlayerDrawing && room.gameState === 'playing' && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                    <p className="text-blue-700 font-medium">
                      🤔 {currentDrawer?.name} 正在绘画...
                    </p>
                    <p className="text-blue-600 text-sm mt-1">
                      猜猜看是什么？({room.currentWord?.length}个字)
                    </p>
                  </div>
                )}

                <div className="bg-white rounded-xl shadow-lg p-4">
                  <p className="text-center text-gray-500 mb-4">
                    这里应该显示画布组件
                  </p>
                </div>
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
                          {player.id === socket?.id && <span className="text-blue-600">(你)</span>}
                        </div>
                        <span className="font-bold text-blue-600">{player.score}分</span>
                      </div>
                    ))}
                </div>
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
                      {player.id === room.currentDrawer && (
                        <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">绘画中</span>
                      )}
                      {player.id === socket?.id && (
                        <span className="text-xs bg-green-100 text-green-600 px-2 py-1 rounded">你</span>
                      )}
                    </div>
                    <span className="text-sm font-bold text-blue-600">{player.score}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-4">
              <p className="text-center text-gray-500">
                聊天组件应该在这里
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}