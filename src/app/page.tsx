'use client';

import { useState } from 'react';
import Game from '@/components/Game';
import MultiplayerGame from '@/components/MultiplayerGame';

export default function Home() {
  const [showMultiplayer, setShowMultiplayer] = useState(false);

  if (showMultiplayer) {
    return <MultiplayerGame />;
  }

  return (
    <div>
      <div className="fixed top-4 right-4 z-50">
        <div className="bg-white rounded-lg shadow-lg p-2 flex flex-wrap gap-2">
          <button
            onClick={() => setShowMultiplayer(false)}
            className="px-4 py-2 rounded-lg font-medium bg-blue-500 text-white"
          >
            🎨 单人模式
          </button>
          <a
            href="/final-test"
            className="px-4 py-2 rounded-lg font-medium bg-red-600 text-white hover:bg-red-700"
          >
            🎯 最终测试
          </a>
          <a
            href="/simple-test"
            className="px-4 py-2 rounded-lg font-medium bg-red-500 text-white hover:bg-red-600"
          >
            🧪 简单测试
          </a>
          <a
            href="/multiplayer-test"
            className="px-4 py-2 rounded-lg font-medium bg-purple-500 text-white hover:bg-purple-600"
          >
            👥 多人测试
          </a>
          <a
            href="/lobby-demo"
            className="px-4 py-2 rounded-lg font-medium bg-green-500 text-white hover:bg-green-600"
          >
            🏛️ 等候大厅
          </a>
        </div>
      </div>
      <Game />
    </div>
  );
}