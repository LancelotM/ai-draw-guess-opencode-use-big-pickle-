'use client';

import { useState } from 'react';
import { useSocket } from '@/hooks/useSocket';
import Chat from '@/components/Chat';

interface WaitingLobbyProps {
  room: any;
  socket: any;
  onLeaveRoom: () => void;
}

export default function WaitingLobby({ room, socket, onLeaveRoom }: WaitingLobbyProps) {
  const [copied, setCopied] = useState(false);
  const isHost = room.players[0]?.id === socket?.id;
  console.log('房主判断', { 
    firstPlayerId: room.players[0]?.id, 
    mySocketId: socket?.id, 
    isHost,
    playerCount: room.players.length 
  });

  const copyRoomId = async () => {
    try {
      await navigator.clipboard.writeText(room.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('复制失败:', err);
    }
  };

  const shareRoom = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: '你画我猜 - 加入房间',
          text: `加入我的你画我猜房间！房间号：${room.id}`,
          url: window.location.href
        });
      } catch (err) {
        console.log('分享失败或被取消');
      }
    } else {
      copyRoomId();
    }
  };

  const handleStartGame = () => {
    console.log('开始游戏被点击', { isHost, playerCount: room.players.length, roomId: room.id });
    if (isHost && room.players.length >= 2) {
      socket.emit('startGame', room.id);
    } else {
      console.log('开始游戏条件不满足', { isHost, playerCount: room.players.length });
    }
  };

  const handleLeaveRoom = () => {
    if (socket && room) {
      socket.emit('leaveRoom', { roomId: room.id });
      onLeaveRoom();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* 头部信息 */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                🎨 等候大厅
              </h1>
              <p className="text-gray-600">
                房间号: <span className="font-mono font-bold text-blue-600 text-lg">{room.id}</span>
              </p>
            </div>
            <button
              onClick={handleLeaveRoom}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
            >
              🚪 离开房间
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* 左侧：房间信息 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 房间号分享 */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4 text-gray-800 flex items-center">
                <span className="mr-2">📋</span>
                邀请朋友
              </h2>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="flex-1 p-3 bg-gray-50 rounded-lg text-center">
                    <span className="text-2xl font-mono font-bold text-blue-600">{room.id}</span>
                  </div>
                  <button
                    onClick={copyRoomId}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    {copied ? '✅ 已复制' : '📋 复制'}
                  </button>
                  {typeof window !== 'undefined' && 'share' in navigator && (
                    <button
                      onClick={shareRoom}
                      className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                    >
                      🔗 分享
                    </button>
                  )}
                </div>
                <p className="text-sm text-gray-600 text-center">
                  分享房间号给朋友，邀请他们加入游戏
                </p>
              </div>
            </div>

            {/* 玩家列表 */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-800 flex items-center">
                  <span className="mr-2">👥</span>
                  玩家列表 ({room.players.length}/8)
                </h2>
                {isHost && room.players.length >= 2 && (
                  <button
                    onClick={handleStartGame}
                    className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium animate-pulse"
                  >
                    🎮 开始游戏
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {room.players.map((player: any, index: number) => (
                  <div
                    key={player.id}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      player.id === socket?.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 bg-gray-50'
                    }`}
                  >
                    <div className="text-center">
                      <div className="w-12 h-12 mx-auto mb-2 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold text-lg">
                          {player.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="font-medium text-gray-800">{player.name}</div>
                      <div className="text-xs text-gray-500 mt-1">
                        {player.id === socket?.id && '你'}
                        {player.id === room.players[0]?.id && player.id !== socket?.id && '房主'}
                        {player.id === room.players[0]?.id && player.id === socket?.id && '你 (房主)'}
                      </div>
                    </div>
                  </div>
                ))}

                {/* 空位占位符 */}
                {[...Array(Math.max(0, 8 - room.players.length))].map((_, index) => (
                  <div
                    key={`empty-${index}`}
                    className="p-4 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 opacity-50"
                  >
                    <div className="text-center text-gray-400">
                      <div className="w-12 h-12 mx-auto mb-2 bg-gray-300 rounded-full flex items-center justify-center">
                        <span className="text-2xl">+</span>
                      </div>
                      <div className="text-sm">等待加入</div>
                    </div>
                  </div>
                ))}
              </div>

              {room.players.length < 2 && (
                <div className="mt-6 p-4 bg-yellow-50 rounded-lg text-center">
                  <p className="text-yellow-700">
                    ⚠️ 至少需要 2 名玩家才能开始游戏
                  </p>
                </div>
              )}
            </div>

            {/* 游戏说明 */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4 text-gray-800 flex items-center">
                <span className="mr-2">📖</span>
                游戏规则
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium text-gray-700 mb-2">🎮 基本规则</h3>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• 轮流绘画，其他人猜测</li>
                    <li>• 每轮 60 秒时间</li>
                    <li>• 猜对得 100 分</li>
                    <li>• 最多 3 轮游戏</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-medium text-gray-700 mb-2">💡 游戏技巧</h3>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• 画简单清晰的图案</li>
                    <li>• 使用常见物品或动物</li>
                    <li>• 可以在聊天中互动</li>
                    <li>• 第一时间猜对得分</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* 右侧：聊天区域 */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4 text-gray-800 flex items-center">
                <span className="mr-2">💬</span>
                游戏聊天
              </h2>
              <Chat />
            </div>

            {/* 房主信息 */}
            {isHost && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <h3 className="font-medium text-blue-800 mb-2">👑 你是房主</h3>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• 控制游戏开始</li>
                  <li>• 移除不合适的玩家</li>
                  <li>• 设置游戏规则</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}