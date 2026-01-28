'use client';

interface GuessResultProps {
  guesses: Array<{text: string, confidence: number}>;
  onPlayAgain: () => void;
}

export default function GuessResult({ guesses, onPlayAgain }: GuessResultProps) {
  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'text-green-600 bg-green-50';
    if (confidence >= 60) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const getEmoji = (confidence: number) => {
    if (confidence >= 80) return '🎯';
    if (confidence >= 60) return '🤔';
    return '❓';
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 fade-in">
      <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center">
        <span className="mr-2">🤖</span>
        AI的猜测结果
      </h2>
      
      <div className="space-y-3">
        {guesses.map((guess, index) => (
          <div 
            key={index} 
            className={`flex items-center justify-between p-4 rounded-lg border ${getConfidenceColor(guess.confidence)} fade-in`}
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="flex items-center space-x-3">
              <span className="text-2xl">{getEmoji(guess.confidence)}</span>
              <div>
                <span className="font-semibold text-lg">{guess.text}</span>
                <div className="text-sm opacity-75">
                  置信度: {guess.confidence}%
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full transition-all duration-500"
                  style={{ width: `${guess.confidence}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 text-center">
        <button
          onClick={onPlayAgain}
          className="px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg font-semibold btn-hover"
        >
          🎨 再画一次
        </button>
      </div>
    </div>
  );
}