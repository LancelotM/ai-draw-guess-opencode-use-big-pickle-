'use client';

import { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';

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
  chatMessages: Array<{
    id: number;
    playerId: string;
    playerName: string;
    message: string;
    timestamp: Date;
  }>;
}

export function useSocket() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [room, setRoom] = useState<Room | null>(null);
  const [playerName, setPlayerName] = useState('');
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const newSocket = io('http://localhost:3000', {
      transports: ['websocket', 'polling']
    });
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('连接到服务器，Socket ID:', newSocket.id);
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('与服务器断开连接');
      setIsConnected(false);
    });

    newSocket.on('connect_error', (error) => {
      console.error('连接错误:', error);
      setIsConnected(false);
    });

    return () => {
      newSocket.close();
      newSocket.off('connect');
      newSocket.off('disconnect');
      newSocket.off('connect_error');
    };
  }, []);

  const createRoom = (name: string) => {
    if (!socket || !name) return;
    setPlayerName(name);
    socket.emit('createRoom', { playerName: name });
  };

  const joinRoom = (roomId: string, name: string) => {
    if (!socket || !name) return;
    setPlayerName(name);
    socket.emit('joinRoom', { roomId, playerName: name });
  };

  const startGame = () => {
    if (!socket || !room) return;
    socket.emit('startGame', room.id);
  };

  const sendDrawing = (drawingData: any) => {
    if (!socket || !room) return;
    socket.emit('drawing', { roomId: room.id, drawingData });
  };

  const clearCanvas = () => {
    if (!socket || !room) return;
    socket.emit('clearCanvas', room.id);
  };

  const sendChatMessage = (message: string) => {
    if (!socket || !room) return;
    socket.emit('chatMessage', { roomId: room.id, message });
  };

  return {
    socket,
    room,
    playerName,
    isConnected,
    createRoom,
    joinRoom,
    startGame,
    sendDrawing,
    clearCanvas,
    sendChatMessage,
    setRoom
  };
}