'use client';

import { useRef, useEffect, useState, MouseEvent, TouchEvent } from 'react';
import { useSocket } from '@/hooks/useSocket';

interface MultiplayerCanvasProps {
  isDrawing: boolean;
  timeLeft: number;
}

export default function MultiplayerCanvas({ isDrawing, timeLeft }: MultiplayerCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawingLocal, setIsDrawingLocal] = useState(false);
  const [currentColor, setCurrentColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(3);
  const { room, sendDrawing, clearCanvas } = useSocket();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  useEffect(() => {
    const { socket } = useSocket();
    if (!socket) return;

    socket.on('drawing', (drawingData) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (drawingData.type === 'start') {
        ctx.beginPath();
        ctx.moveTo(drawingData.x, drawingData.y);
      } else if (drawingData.type === 'draw') {
        ctx.strokeStyle = drawingData.color;
        ctx.lineWidth = drawingData.brushSize;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineTo(drawingData.x, drawingData.y);
        ctx.stroke();
      }
    });

    socket.on('canvasCleared', () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    });

    return () => {
      socket.off('drawing');
      socket.off('canvasCleared');
    };
  }, []);

  const startDrawing = (e: MouseEvent<HTMLCanvasElement> | TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    
    setIsDrawingLocal(true);
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    let x, y;

    if ('touches' in e) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }

    const drawingData = { type: 'start', x, y };
    sendDrawing(drawingData);
  };

  const draw = (e: MouseEvent<HTMLCanvasElement> | TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawingLocal || !isDrawing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    let x, y;

    if ('touches' in e) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }

    const drawingData = { 
      type: 'draw', 
      x, 
      y, 
      color: currentColor, 
      brushSize 
    };
    sendDrawing(drawingData);
  };

  const stopDrawing = () => {
    setIsDrawingLocal(false);
  };

  const handleClearCanvas = () => {
    if (!isDrawing) return;
    clearCanvas();
  };

  const colors = [
    '#000000', '#FF0000', '#00FF00', '#0000FF', 
    '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500',
    '#800080', '#FFC0CB', '#A52A2A', '#808080'
  ];

  return (
    <div className="flex flex-col items-center space-y-4 p-4">
      <div className="bg-white rounded-lg shadow-lg p-4 relative">
        <div className="absolute top-2 right-2 bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-medium">
          ⏱️ {timeLeft}s
        </div>
        <canvas
          ref={canvasRef}
          width={600}
          height={400}
          className={`border-2 rounded ${isDrawing ? 'border-blue-500 cursor-crosshair' : 'border-gray-300 cursor-not-allowed'}`}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
        />
      </div>

      {isDrawing && (
        <>
          <div className="flex flex-wrap gap-2 justify-center max-w-md">
            {colors.map((color) => (
              <button
                key={color}
                onClick={() => setCurrentColor(color)}
                className={`w-10 h-10 rounded-full border-2 color-picker ${
                  currentColor === color ? 'active border-blue-500' : 'border-gray-300'
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>

          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2">
              <span>画笔大小:</span>
              <input
                type="range"
                min="1"
                max="20"
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="w-24"
              />
              <span className="w-8">{brushSize}</span>
            </label>
          </div>

          <button
            onClick={handleClearCanvas}
            className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-all btn-hover font-medium"
          >
            🗑️ 清空画布
          </button>
        </>
      )}

      {!isDrawing && room && (
        <div className="text-center p-4 bg-blue-50 rounded-lg">
          <p className="text-blue-700 font-medium">
            🎨 {room.players.find(p => p.id === room.currentDrawer)?.name} 正在绘画...
          </p>
        </div>
      )}
    </div>
  );
}