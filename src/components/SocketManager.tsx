'use client';

import { useEffect } from 'react';
import { useSocket } from '@/hooks/useSocket';

export default function SocketManager() {
  const { socket, room, setRoom } = useSocket();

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

    socket.on('gameStarted', () => {
      setRoom(prev => prev ? { ...prev, gameState: 'playing' } : null);
    });

    socket.on('yourTurnToDraw', (data) => {
      console.log('轮到你绘画:', data.word);
    });

    socket.on('correctGuess', (data) => {
      console.log('猜对了:', data.player.name, data.word);
      setRoom(prev => {
        if (!prev) return null;
        const updatedPlayers = prev.players.map(p => 
          p.id === data.player.id 
            ? { ...p, score: p.score + 100 }
            : p
        );
        return { ...prev, players: updatedPlayers };
      });
    });

    socket.on('roundEnd', (data) => {
      console.log('本轮结束:', data.word);
      setRoom(prev => prev ? { ...prev, gameState: 'roundEnd', currentWord: data.word } : null);
    });

    socket.on('nextRound', (data) => {
      setRoom(prev => prev ? { 
        ...prev, 
        gameState: 'playing',
        round: data.round,
        timeLeft: data.timeLeft,
        currentDrawer: data.drawer.id
      } : null);
    });

    socket.on('gameEnd', (data) => {
      console.log('游戏结束:', data.winner.name);
      setRoom(prev => prev ? { ...prev, gameState: 'gameEnd' } : null);
    });

    socket.on('newChatMessage', (message) => {
      setRoom(prev => prev ? {
        ...prev,
        chatMessages: [...prev.chatMessages, message]
      } : null);
    });

    socket.on('timeUpdate', (data) => {
      setRoom(prev => prev ? { ...prev, timeLeft: data.timeLeft } : null);
    });

    socket.on('gameStateUpdate', (updatedRoom) => {
      setRoom(updatedRoom);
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
      socket.off('nextRound');
      socket.off('gameEnd');
      socket.off('newChatMessage');
      socket.off('timeUpdate');
      socket.off('gameStateUpdate');
    };
  }, [socket, setRoom]);

  return null;
}