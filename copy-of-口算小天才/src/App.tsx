/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Star, Trophy, RefreshCcw } from 'lucide-react';

interface Question {
  num1: number;
  num2: number;
  operator: '+' | '-';
  answer: number;
  options: number[];
}

export default function App() {
  const [question, setQuestion] = useState<Question | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [score, setScore] = useState(0);
  const [isShaking, setIsShaking] = useState(false);
  const [timeLeft, setTimeLeft] = useState(6);

  // 生成新题目
  const generateQuestion = useCallback(() => {
    const isAddition = Math.random() > 0.5;
    let n1, n2, ans;

    if (isAddition) {
      ans = Math.floor(Math.random() * 19) + 2; // 2-20
      n1 = Math.floor(Math.random() * (ans - 1)) + 1;
      n2 = ans - n1;
    } else {
      n1 = Math.floor(Math.random() * 19) + 2; // 2-20
      n2 = Math.floor(Math.random() * n1) + 1;
      ans = n1 - n2;
    }

    // 生成干扰项
    const optionsSet = new Set<number>([ans]);
    while (optionsSet.size < 4) {
      const offset = Math.floor(Math.random() * 5) - 2; // -2 to 2
      const fakeAns = ans + offset;
      if (fakeAns >= 0 && fakeAns <= 20 && fakeAns !== ans) {
        optionsSet.add(fakeAns);
      } else {
        const randomFake = Math.floor(Math.random() * 21);
        if (randomFake !== ans) optionsSet.add(randomFake);
      }
    }

    setQuestion({
      num1: n1,
      num2: n2,
      operator: isAddition ? '+' : '-',
      answer: ans,
      options: Array.from(optionsSet).sort(() => Math.random() - 0.5),
    });
    setFeedback(null);
    setTimeLeft(6); // 重置倒计时
  }, []);

  // 倒计时逻辑
  useEffect(() => {
    if (feedback === 'correct') return; // 答对了停止计时

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0.1) {
          clearInterval(timer);
          handleTimeout();
          return 0;
        }
        return prev - 0.1;
      });
    }, 100);

    return () => clearInterval(timer);
  }, [question, feedback]);

  const handleTimeout = () => {
    setFeedback('wrong');
    setIsShaking(true);
    setTimeout(() => {
      setIsShaking(false);
      generateQuestion();
    }, 1000);
  };

  const handleAnswer = (selected: number) => {
    if (!question || feedback === 'correct') return;

    if (selected === question.answer) {
      setFeedback('correct');
      setScore(s => s + 1);
      setTimeout(() => {
        generateQuestion();
      }, 1000);
    } else {
      setFeedback('wrong');
      setIsShaking(true);
      setTimeout(() => {
        setFeedback(null);
        setIsShaking(false);
      }, 500);
    }
  };

  if (!question) return null;

  return (
    <div className="min-h-screen bg-[#FDFCF0] flex flex-col items-center justify-center p-4 font-sans selection:bg-pink-200">
      {/* 顶部装饰 */}
      <div className="absolute top-8 flex items-center gap-4">
        <div className="bg-white px-6 py-2 rounded-full shadow-sm flex items-center gap-2 border-2 border-[#FFD1DC]">
          <Trophy className="text-yellow-400 w-5 h-5" />
          <span className="text-[#FF9AA2] font-bold text-xl">得分: {score}</span>
        </div>
      </div>

      {/* 主答题卡片 */}
      <motion.div
        animate={isShaking ? { x: [-10, 10, -10, 10, 0] } : {}}
        transition={{ duration: 0.4 }}
        className="bg-white w-full max-w-md rounded-[40px] shadow-[0_20px_50px_rgba(0,0,0,0.05)] p-10 border-8 border-[#E0F2F1] relative overflow-hidden"
      >
        {/* 倒计时条 */}
        <div className="absolute top-0 left-0 w-full h-2 bg-gray-100">
          <motion.div 
            initial={{ width: '100%' }}
            animate={{ 
              width: `${(timeLeft / 6) * 100}%`,
              backgroundColor: timeLeft < 2 ? '#FF9AA2' : '#B2EBF2'
            }}
            transition={{ duration: 0.1, ease: 'linear' }}
            className="h-full"
          />
        </div>

        {/* 背景装饰圆圈 */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#FFD1DC] opacity-20 rounded-full" />
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-[#B2EBF2] opacity-20 rounded-full" />

        {/* 题目显示 */}
        <div className="text-center mb-12 mt-4">
          <motion.div 
            key={`${question.num1}${question.operator}${question.num2}`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-7xl font-black text-[#607D8B] tracking-tighter flex items-center justify-center gap-4"
          >
            <span>{question.num1}</span>
            <span className="text-[#FF9AA2]">{question.operator}</span>
            <span>{question.num2}</span>
            <span className="text-[#B2EBF2]">=</span>
            <span className="w-20 h-20 border-b-8 border-dashed border-[#FFD1DC] inline-block">?</span>
          </motion.div>
        </div>

        {/* 选项按钮 */}
        <div className="grid grid-cols-2 gap-6">
          {question.options.map((opt, idx) => (
            <motion.button
              key={idx}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleAnswer(opt)}
              className={`
                h-20 rounded-3xl text-3xl font-bold transition-colors shadow-lg
                ${idx === 0 ? 'bg-[#FFD1DC] text-[#D81B60]' : ''}
                ${idx === 1 ? 'bg-[#B2EBF2] text-[#00838F]' : ''}
                ${idx === 2 ? 'bg-[#DCEDC8] text-[#33691E]' : ''}
                ${idx === 3 ? 'bg-[#FFF9C4] text-[#F57F17]' : ''}
              `}
            >
              {opt}
            </motion.button>
          ))}
        </div>

        {/* 反馈提示 */}
        <AnimatePresence>
          {feedback === 'correct' && (
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -50, opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm pointer-events-none"
            >
              <div className="flex flex-col items-center">
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 0.5 }}
                >
                  <Star className="w-20 h-20 text-yellow-400 fill-yellow-400" />
                </motion.div>
                <span className="text-4xl font-black text-[#FF9AA2] mt-4">太棒了！</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* 底部重置按钮 */}
      <button 
        onClick={() => {setScore(0); generateQuestion();}}
        className="mt-12 flex items-center gap-2 text-[#90A4AE] hover:text-[#607D8B] transition-colors font-medium"
      >
        <RefreshCcw className="w-4 h-4" />
        重新开始
      </button>
    </div>
  );
}
