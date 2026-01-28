import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { imageData } = await request.json();

    if (!imageData) {
      return NextResponse.json({ error: '没有图像数据' }, { status: 400 });
    }

    // 模拟AI猜测过程
    // 在实际应用中，这里应该调用真实的AI API（如OpenAI Vision API）
    const possibleGuesses = [
      '猫', '狗', '房子', '树', '太阳', '花朵', '汽车', '人', '鸟', '鱼',
      '苹果', '香蕉', '山', '河流', '云朵', '月亮', '星星', '心形', '笑脸', '气球',
      '蛋糕', '礼物', '书本', '手机', '电脑', '椅子', '桌子', '门', '窗户', '钟表'
    ];

    // 模拟处理时间
    await new Promise(resolve => setTimeout(resolve, 2000));

    // 随机选择几个猜测结果
    const numGuesses = Math.floor(Math.random() * 3) + 1;
    const guesses: Array<{text: string, confidence: number}> = [];
    
    for (let i = 0; i < numGuesses; i++) {
      const randomGuess = possibleGuesses[Math.floor(Math.random() * possibleGuesses.length)];
      const confidence = Math.random() * 0.4 + 0.6; // 0.6-1.0之间的置信度
      
      // 避免重复
      if (!guesses.find(g => g.text === randomGuess)) {
        guesses.push({ text: randomGuess, confidence });
      }
    }

    // 按置信度排序
    guesses.sort((a, b) => b.confidence - a.confidence);

    return NextResponse.json({
      success: true,
      guesses: guesses.map(g => ({
        text: g.text,
        confidence: Math.round(g.confidence * 100)
      }))
    });

  } catch (error) {
    console.error('AI猜测错误:', error);
    return NextResponse.json(
      { error: 'AI猜测失败，请重试' }, 
      { status: 500 }
    );
  }
}