'use client';

import { useState } from 'react';
import { useSocket } from '@/hooks/useSocket';
import Lobby from '@/components/Lobby';
import WaitingLobby from '@/components/WaitingLobby';

export default function TestFlow() {
  const { socket, room, setRoom } = useSocket();

  console.log('TestFlow - 当前房间状态:', room);

  if (!room) {
    return (
      <div className="min-h-screen bg-gray-100 p-8">
        <div className="max-w-md mx-auto">
          <h1 className="text-2xl font-bold mb-4">多人游戏流程测试</h1>
          <Lobby />
        </div>
      </div>
    );
  }

  if (room.gameState === 'waiting') {
    return (
      <WaitingLobby
        room={room}
        socket={socket}
        onLeaveRoom={() => setRoom(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">游戏中</h1>
        <div className="bg-white p-4 rounded-lg">
          <p>房间ID: {room.id}</p>
          <p>游戏状态: {room.gameState}</p>
          <p>玩家数: {room.players.length}</p>
          <button
            onClick={() => setRoom(null)}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded"
          >
            返回大厅
          </button>
        </div>
      </div>
    </div>
  );
}