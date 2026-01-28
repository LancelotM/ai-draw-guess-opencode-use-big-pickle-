'use client';

import { useState } from 'react';
import DrawingCanvas from '@/components/DrawingCanvas';
import GuessResult from '@/components/GuessResult';

interface Guess {
  text: string;
  confidence: number;
}

export default function Game() {
  const [isGuessing, setIsGuessing] = useState(false);
  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [gameHistory, setGameHistory] = useState<Array<{drawing: string, guesses: Guess[]}>>([]);
  const [showResult, setShowResult] = useState(false);

  const handleGuess = async (imageData: string) => {
    setIsGuessing(true);
    setShowResult(false);
    setGuesses([]);

    try {
      const response = await fetch('/api/guess', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ imageData }),
      });

      const data = await response.json();

      if (data.success) {
        setGuesses(data.guesses);
        setGameHistory(prev => [...prev, { drawing: imageData, guesses: data.guesses }]);
        setShowResult(true);
      } else {
        console.error('猜测失败:', data.error);
      }
    } catch (error) {
      console.error('请求失败:', error);
    } finally {
      setIsGuessing(false);
    }
  };

  const resetGame = () => {
    setGuesses([]);
    setShowResult(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-8 fade-in">
          <h1 className="text-5xl font-bold text-gray-800 mb-3 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            🎨 AI 你画我猜
          </h1>
          <p className="text-gray-600 text-lg">画出你的创意，让AI来猜猜看！</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <DrawingCanvas onGuess={handleGuess} isGuessing={isGuessing} />
          </div>

          <div className="space-y-6">
            {showResult && guesses.length > 0 && (
              <GuessResult 
                guesses={guesses} 
                onPlayAgain={resetGame}
              />
            )}

            {gameHistory.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-6 fade-in">
                <h2 className="text-xl font-semibold mb-4 text-gray-800 flex items-center">
                  <span className="mr-2">📝</span>
                  游戏历史
                </h2>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {gameHistory.map((game, index) => (
                    <div key={index} className="border-b pb-3 last:border-b-0 hover:bg-gray-50 p-2 rounded transition-colors">
                      <div className="flex items-center space-x-3">
                        <img 
                          src={game.drawing} 
                          alt={`Drawing ${index + 1}`}
                          className="w-20 h-16 object-cover rounded-lg border shadow-sm"
                        />
                        <div className="flex-1">
                          <div className="font-medium text-gray-800">
                            {game.guesses[0]?.text}
                          </div>
                          <div className="text-sm text-gray-500">
                            置信度: {game.guesses[0]?.confidence}%
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4 text-gray-800 flex items-center">
                <span className="mr-2">💡</span>
                游戏提示
              </h2>
              <ul className="space-y-3 text-sm text-gray-600">
                <li className="flex items-start">
                  <span className="mr-2">✏️</span>
                  <span>尽量画得清晰一些，使用简单线条</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">🎯</span>
                  <span>画常见的物品、动物或食物</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">🤖</span>
                  <span>AI会根据图像特征进行智能猜测</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">📊</span>
                  <span>置信度越高，猜测越准确</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}