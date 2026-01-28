const { Server } = require('socket.io');
const http = require('http');

let io;

export function initializeSocket(server) {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  // 房间管理
  const rooms = new Map();

  io.on('connection', (socket) => {
    console.log('用户连接:', socket.id);

    // 创建房间
    socket.on('createRoom', (data) => {
      const roomId = generateRoomId();
      const room = {
        id: roomId,
        players: [{
          id: socket.id,
          name: data.playerName || `玩家${Math.floor(Math.random() * 1000)}`,
          score: 0,
          isDrawing: false
        }],
        currentDrawer: socket.id,
        gameState: 'waiting', // waiting, playing, roundEnd
        currentWord: '',
        round: 1,
        maxRounds: 3,
        roundTime: 60,
        timeLeft: 60,
        drawingData: [],
        chatMessages: []
      };

      rooms.set(roomId, room);
      socket.join(roomId);
      socket.emit('roomCreated', { roomId, room });
      console.log('房间创建:', roomId);
    });

    // 加入房间
    socket.on('joinRoom', (data) => {
      const { roomId, playerName } = data;
      const room = rooms.get(roomId);

      if (!room) {
        socket.emit('error', { message: '房间不存在' });
        return;
      }

      if (room.players.length >= 8) {
        socket.emit('error', { message: '房间已满' });
        return;
      }

      const newPlayer = {
        id: socket.id,
        name: playerName || `玩家${Math.floor(Math.random() * 1000)}`,
        score: 0,
        isDrawing: false
      };

      room.players.push(newPlayer);
      socket.join(roomId);

      io.to(roomId).emit('playerJoined', { player: newPlayer, room });
      socket.emit('joinedRoom', { roomId, room });
      console.log('玩家加入房间:', roomId, playerName);
    });

    // 开始游戏
    socket.on('startGame', (roomId) => {
      const room = rooms.get(roomId);
      if (!room || room.players.length < 2) {
        socket.emit('error', { message: '至少需要2名玩家才能开始游戏' });
        return;
      }

      room.gameState = 'playing';
      room.currentDrawer = room.players[0].id;
      room.currentWord = getRandomWord();
      room.timeLeft = room.roundTime;

      // 通知绘画者
      io.to(room.currentDrawer).emit('yourTurnToDraw', { word: room.currentWord });
      
      // 通知其他玩家
      room.players.forEach(player => {
        if (player.id !== room.currentDrawer) {
          io.to(player.id).emit('gameStarted', { 
            drawer: room.players.find(p => p.id === room.currentDrawer),
            wordLength: room.currentWord.length,
            timeLeft: room.timeLeft
          });
        }
      });

      io.to(roomId).emit('gameStateUpdate', room);
      startRoundTimer(roomId);
    });

    // 绘画数据同步
    socket.on('drawing', (data) => {
      const room = rooms.get(data.roomId);
      if (!room) return;

      // 只有当前绘画者可以发送绘画数据
      if (socket.id !== room.currentDrawer) return;

      room.drawingData.push(data.drawingData);
      socket.to(data.roomId).emit('drawing', data.drawingData);
    });

    // 清空画布
    socket.on('clearCanvas', (roomId) => {
      const room = rooms.get(roomId);
      if (!room || socket.id !== room.currentDrawer) return;

      room.drawingData = [];
      io.to(roomId).emit('canvasCleared');
    });

    // 聊天消息
    socket.on('chatMessage', (data) => {
      const room = rooms.get(data.roomId);
      if (!room) return;

      const message = {
        id: Date.now(),
        playerId: socket.id,
        playerName: room.players.find(p => p.id === socket.id)?.name,
        message: data.message,
        timestamp: new Date()
      };

      room.chatMessages.push(message);

      // 检查是否猜对了
      if (socket.id !== room.currentDrawer && data.message.toLowerCase() === room.currentWord.toLowerCase()) {
        const guesser = room.players.find(p => p.id === socket.id);
        guesser.score += 100;
        
        io.to(roomId).emit('correctGuess', { 
          player: guesser, 
          word: room.currentWord 
        });
        
        // 结束本轮
        endRound(roomId);
      } else {
        io.to(roomId).emit('newChatMessage', message);
      }
    });

    // 断开连接
    socket.on('disconnect', () => {
      console.log('用户断开连接:', socket.id);
      
      // 从所有房间中移除该玩家
      rooms.forEach((room, roomId) => {
        const playerIndex = room.players.findIndex(p => p.id === socket.id);
        if (playerIndex !== -1) {
          room.players.splice(playerIndex, 1);
          
          // 如果绘画者离开，选择新的绘画者
          if (room.currentDrawer === socket.id && room.players.length > 0) {
            room.currentDrawer = room.players[0].id;
          }
          
          io.to(roomId).emit('playerLeft', { 
            playerId: socket.id, 
            room 
          });
          
          // 如果房间为空，删除房间
          if (room.players.length === 0) {
            rooms.delete(roomId);
          }
        }
      });
    });
  });

  return io;
}

function generateRoomId() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

function getRandomWord() {
  const words = [
    '猫', '狗', '房子', '树', '太阳', '花朵', '汽车', '人', '鸟', '鱼',
    '苹果', '香蕉', '山', '河流', '云朵', '月亮', '星星', '心形', '笑脸', '气球',
    '蛋糕', '礼物', '书本', '手机', '电脑', '椅子', '桌子', '门', '窗户', '钟表',
    '大象', '老虎', '熊猫', '蝴蝶', '蜜蜂', '飞机', '火车', '自行车', '船', '火箭',
    '足球', '篮球', '网球', '钢琴', '吉他', '麦克风', '相机', '眼镜', '帽子', '鞋子'
  ];
  return words[Math.floor(Math.random() * words.length)];
}

function startRoundTimer(roomId) {
  const room = rooms.get(roomId);
  if (!room) return;

  const timer = setInterval(() => {
    room.timeLeft--;
    io.to(roomId).emit('timeUpdate', { timeLeft: room.timeLeft });

    if (room.timeLeft <= 0) {
      clearInterval(timer);
      endRound(roomId);
    }
  }, 1000);
}

function endRound(roomId) {
  const room = rooms.get(roomId);
  if (!room) return;

  room.gameState = 'roundEnd';
  io.to(roomId).emit('roundEnd', { 
    word: room.currentWord, 
    players: room.players 
  });

  // 3秒后开始下一轮
  setTimeout(() => {
    if (room.players.length >= 2) {
      startNextRound(roomId);
    }
  }, 3000);
}

function startNextRound(roomId) {
  const room = rooms.get(roomId);
  if (!room) return;

  // 选择下一个绘画者
  const currentDrawerIndex = room.players.findIndex(p => p.id === room.currentDrawer);
  const nextDrawerIndex = (currentDrawerIndex + 1) % room.players.length;
  
  room.currentDrawer = room.players[nextDrawerIndex].id;
  room.currentWord = getRandomWord();
  room.timeLeft = room.roundTime;
  room.drawingData = [];
  room.round++;

  if (room.round > room.maxRounds) {
    // 游戏结束
    room.gameState = 'gameEnd';
    io.to(roomId).emit('gameEnd', { 
      winner: room.players.reduce((prev, current) => 
        prev.score > current.score ? prev : current
      ),
      players: room.players
    });
  } else {
    // 开始新一轮
    room.gameState = 'playing';
    
    io.to(room.currentDrawer).emit('yourTurnToDraw', { word: room.currentWord });
    
    room.players.forEach(player => {
      if (player.id !== room.currentDrawer) {
        io.to(player.id).emit('nextRound', { 
          drawer: room.players.find(p => p.id === room.currentDrawer),
          round: room.round,
          wordLength: room.currentWord.length,
          timeLeft: room.timeLeft
        });
      }
    });

    io.to(roomId).emit('gameStateUpdate', room);
    startRoundTimer(roomId);
  }
}