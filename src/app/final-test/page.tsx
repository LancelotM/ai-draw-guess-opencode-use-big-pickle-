'use client';

import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';

interface Player {
  id: string;
  name: string;
  score: number;
  isDrawing: boolean;
}

interface Room {
  id: string;
  players: Player[];
  currentDrawer: string;
  gameState: 'waiting' | 'playing' | 'roundEnd' | 'gameEnd';
  currentWord: string;
  round: number;
  maxRounds: number;
  timeLeft: number;
}

export default function FinalTest() {
  const [socket, setSocket] = useState<any>(null);
  const [room, setRoom] = useState<Room | null>(null);
  const [playerName, setPlayerName] = useState('');
  const [roomIdInput, setRoomIdInput] = useState('');

  useEffect(() => {
    const newSocket = io('http://localhost:3000');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('✅ Socket连接成功:', newSocket.id);
    });

    newSocket.on('roomCreated', (data: any) => {
      console.log('📋 房间创建成功:', data);
      setRoom(data.room);
    });

    newSocket.on('joinedRoom', (data: any) => {
      console.log('🚪 加入房间成功:', data);
      setRoom(data.room);
    });

    newSocket.on('playerJoined', (data: any) => {
      console.log('👥 玩家加入:', data);
      setRoom(data.room);
    });

    newSocket.on('gameStarted', () => {
      console.log('🎮 游戏开始！');
      setRoom(prev => prev ? { ...prev, gameState: 'playing' } : null);
    });

    newSocket.on('error', (data: any) => {
      console.error('❌ Socket错误:', data);
      alert(data.message);
    });

    return () => {
      newSocket.close();
    };
  }, []);

  const handleCreateRoom = () => {
    if (!playerName.trim() || !socket) {
      alert('请输入玩家名称');
      return;
    }
    console.log('🏗️ 创建房间:', playerName);
    socket.emit('createRoom', { playerName: playerName.trim() });
  };

  const handleJoinRoom = () => {
    if (!playerName.trim() || !roomIdInput.trim() || !socket) {
      alert('请输入玩家名称和房间号');
      return;
    }
    console.log('🚪 加入房间:', { playerName, roomId: roomIdInput });
    socket.emit('joinRoom', { 
      roomId: roomIdInput.trim().toUpperCase(), 
      playerName: playerName.trim() 
    });
  };

  const handleStartGame = () => {
    if (!socket || !room) return;
    console.log('🎮 开始游戏被点击');
    socket.emit('startGame', room.id);
  };

  const handleLeaveRoom = () => {
    setRoom(null);
  };

  const isHost = room && room.players.length > 0 && room.players[0].id === socket?.id;
  const canStartGame = isHost && room && room.players.length >= 2;

  console.log('🔍 当前状态:', { 
    hasSocket: !!socket, 
    hasRoom: !!room, 
    gameState: room?.gameState,
    playerCount: room?.players?.length,
    isHost,
    canStartGame
  });

  // 显示等候大厅
  if (room && room.gameState === 'waiting') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
            <h1 className="text-3xl font-bold text-center text-green-600 mb-2">
              🎉 成功进入等候大厅！
            </h1>
            <p className="text-center text-gray-600">
              房间号: <span className="font-mono font-bold text-blue-600 text-lg">{room.id}</span>
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* 玩家信息 */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">👥 玩家列表 ({room.players.length}/8)</h2>
              <div className="grid grid-cols-2 gap-3 mb-4">
                {room.players.map((player, index) => (
                  <div key={player.id} className="p-3 bg-gray-50 rounded-lg text-center">
                    <div className="w-8 h-8 mx-auto mb-2 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">
                        {player.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="text-sm font-medium">{player.name}</div>
                    <div className="text-xs text-gray-500">
                      {player.id === socket?.id && '你'}
                      {player.id === room.players[0]?.id && '房主'}
                    </div>
                  </div>
                ))}
              </div>

              {/* 开始游戏按钮 - 这是你要求的核心功能 */}
              <div className="p-4 bg-yellow-50 rounded-lg text-center">
                <p className="text-sm font-medium text-yellow-800 mb-3">
                  🎯 开始游戏条件检查:
                </p>
                <div className="space-y-1 text-sm text-left mb-4">
                  <p className={isHost ? 'text-green-600' : 'text-red-600'}>
                    {isHost ? '✅' : '❌'} 你是房主: {isHost ? '是' : '否'}
                  </p>
                  <p className={room.players.length >= 2 ? 'text-green-600' : 'text-red-600'}>
                    {room.players.length >= 2 ? '✅' : '❌'} 玩家数量: {room.players.length}/2
                  </p>
                </div>
                
                {canStartGame ? (
                  <button
                    onClick={handleStartGame}
                    className="w-full px-6 py-4 bg-green-500 text-white rounded-lg hover:bg-green-600 font-bold text-lg animate-pulse shadow-lg"
                  >
                    🎮 开始游戏
                  </button>
                ) : (
                  <button
                    disabled
                    className="w-full px-6 py-4 bg-gray-300 text-gray-500 rounded-lg font-bold text-lg cursor-not-allowed"
                  >
                    {room.players.length < 2 ? '需要至少2名玩家' : '只有房主可以开始游戏'}
                  </button>
                )}
              </div>
            </div>

            {/* 房间信息 */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">📋 房间信息</h2>
              <div className="space-y-3">
                <div>
                  <span className="text-gray-600">房间号:</span>
                  <div className="font-mono text-xl font-bold text-blue-600">{room.id}</div>
                </div>
                <div>
                  <span className="text-gray-600">游戏状态:</span>
                  <div className="font-bold text-green-600">等待中</div>
                </div>
                <div>
                  <span className="text-gray-600">当前轮数:</span>
                  <div className="font-bold">{room.round}/{room.maxRounds}</div>
                </div>
              </div>

              <button
                onClick={handleLeaveRoom}
                className="w-full mt-6 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
              >
                🚪 离开房间
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 显示创建/加入房间界面
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
        <h1 className="text-3xl font-bold text-center mb-6">
          🎨 多人游戏最终测试
        </h1>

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
              className="w-full px-4 py-3 border border-gray-300 rounded-lg text-lg"
            />
          </div>

          <div className="space-y-4">
            <button
              onClick={handleCreateRoom}
              disabled={!playerName.trim() || !socket}
              className="w-full px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium text-lg disabled:opacity-50"
            >
              🏠 创建房间
            </button>

            <div className="text-center text-gray-500">或</div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                房间号
              </label>
              <input
                type="text"
                value={roomIdInput}
                onChange={(e) => setRoomIdInput(e.target.value.toUpperCase())}
                placeholder="输入6位房间号"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-lg font-mono"
                maxLength={6}
              />
            </div>

            <button
              onClick={handleJoinRoom}
              disabled={!playerName.trim() || !roomIdInput.trim() || !socket}
              className="w-full px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 font-medium text-lg disabled:opacity-50"
            >
              🚪 加入房间
            </button>
          </div>
        </div>

        <div className="mt-6 text-center text-sm text-gray-600">
          <p>连接状态: {socket ? '✅ 已连接' : '❌ 未连接'}</p>
          <p>房间状态: {room ? '✅ 在房间中' : '❌ 未加入房间'}</p>
        </div>
      </div>
    </div>
  );
}