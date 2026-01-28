'use client';

import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';

export default function MultiplayerTest() {
  const [socket, setSocket] = useState<any>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [playerName, setPlayerName] = useState('');
  const [roomId, setRoomId] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    const newSocket = io('http://localhost:3000');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('连接成功:', newSocket.id);
      setIsConnected(true);
      setStatus('已连接到服务器');
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
      setStatus('与服务器断开连接');
    });

    newSocket.on('roomCreated', (data: any) => {
      console.log('房间创建成功:', data);
      setStatus(`房间创建成功: ${data.roomId}`);
    });

    newSocket.on('joinedRoom', (data: any) => {
      console.log('加入房间成功:', data);
      setStatus(`加入房间成功: ${data.roomId}`);
    });

    newSocket.on('error', (data: any) => {
      console.error('错误:', data);
      setStatus(`错误: ${data.message}`);
    });

    return () => {
      newSocket.close();
    };
  }, []);

  const handleCreateRoom = () => {
    if (!playerName.trim() || !socket) {
      setStatus('请输入玩家名称');
      return;
    }
    setStatus('正在创建房间...');
    socket.emit('createRoom', { playerName: playerName.trim() });
  };

  const handleJoinRoom = () => {
    if (!playerName.trim() || !roomId.trim() || !socket) {
      setStatus('请输入玩家名称和房间号');
      return;
    }
    setStatus('正在加入房间...');
    socket.emit('joinRoom', { 
      roomId: roomId.trim().toUpperCase(), 
      playerName: playerName.trim() 
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            🎨 多人游戏测试
          </h1>
          <div className="flex items-center justify-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <span className="text-sm text-gray-600">
              {isConnected ? '已连接' : '未连接'}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              玩家名称
            </label>
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="输入你的名字"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              房间号 (可选)
            </label>
            <input
              type="text"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value.toUpperCase())}
              placeholder="输入6位房间号"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              maxLength={6}
            />
          </div>

          <div className="space-y-3">
            <button
              onClick={handleCreateRoom}
              disabled={!playerName.trim() || !isConnected}
              className="w-full px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:opacity-50"
            >
              创建房间
            </button>

            <button
              onClick={handleJoinRoom}
              disabled={!playerName.trim() || !roomId.trim() || !isConnected}
              className="w-full px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50"
            >
              加入房间
            </button>
          </div>

          {status && (
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-700">{status}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}