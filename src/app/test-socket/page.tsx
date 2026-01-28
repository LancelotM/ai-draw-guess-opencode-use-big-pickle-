'use client';

import { useEffect } from 'react';
import { io } from 'socket.io-client';

export default function TestSocket() {
  useEffect(() => {
    const socket = io('http://localhost:3000');
    
    socket.on('connect', () => {
      console.log('测试页面连接成功:', socket.id);
    });
    
    socket.on('connect_error', (error) => {
      console.error('测试页面连接失败:', error);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-lg">
        <h1 className="text-2xl font-bold mb-4">Socket连接测试</h1>
        <p>请查看浏览器控制台</p>
      </div>
    </div>
  );
}