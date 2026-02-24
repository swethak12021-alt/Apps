/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Circle, RotateCcw, Trophy, User, Cpu, Hash, Zap, Sparkles } from 'lucide-react';

type Player = 'X' | 'O' | null;
type GameStatus = 'playing' | 'won' | 'draw';
type GridSize = 3 | 4;
type GameMode = 'pvp' | 'pve';

export default function App() {
  const [gridSize, setGridSize] = useState<GridSize>(3);
  const [gameMode, setGameMode] = useState<GameMode>('pvp');
  const [board, setBoard] = useState<Player[]>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState<boolean>(true);
  const [winner, setWinner] = useState<Player>(null);
  const [winningLine, setWinningLine] = useState<number[] | null>(null);
  const [status, setStatus] = useState<GameStatus>('playing');
  const [scores, setScores] = useState({ X: 0, O: 0 });
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [lastMove, setLastMove] = useState<number | null>(null);
  
  const boardRef = useRef<HTMLDivElement>(null);

  const getWinningLines = useCallback((size: GridSize) => {
    const lines: number[][] = [];
    for (let i = 0; i < size; i++) {
      const row = [];
      for (let j = 0; j < size; j++) row.push(i * size + j);
      lines.push(row);
    }
    for (let i = 0; i < size; i++) {
      const col = [];
      for (let j = 0; j < size; j++) col.push(i + j * size);
      lines.push(col);
    }
    const diag1 = [];
    const diag2 = [];
    for (let i = 0; i < size; i++) {
      diag1.push(i * size + i);
      diag2.push(i * size + (size - 1 - i));
    }
    lines.push(diag1, diag2);
    return lines;
  }, []);

  const calculateWinner = useCallback((squares: Player[], size: GridSize) => {
    const lines = getWinningLines(size);
    for (const line of lines) {
      const first = squares[line[0]];
      if (first && line.every(index => squares[index] === first)) {
        return { winner: first, line };
      }
    }
    return null;
  }, [getWinningLines]);

  const resetGame = useCallback((newSize?: GridSize, newMode?: GameMode) => {
    const size = newSize ?? gridSize;
    const mode = newMode ?? gameMode;
    setBoard(Array(size * size).fill(null));
    setIsXNext(true);
    setWinner(null);
    setWinningLine(null);
    setStatus('playing');
    setLastMove(null);
    if (newSize) setGridSize(newSize);
    if (newMode) setGameMode(mode);
  }, [gridSize, gameMode]);

  const handleClick = (i: number) => {
    if (board[i] || winner || status === 'draw' || isAiThinking) return;

    const newBoard = [...board];
    newBoard[i] = isXNext ? 'X' : 'O';
    setBoard(newBoard);
    setLastMove(i);
    setIsXNext(!isXNext);
  };

  // AI Logic
  useEffect(() => {
    if (gameMode === 'pve' && !isXNext && status === 'playing') {
      setIsAiThinking(true);
      const timer = setTimeout(() => {
        const availableMoves = board.map((val, idx) => val === null ? idx : null).filter(val => val !== null) as number[];
        if (availableMoves.length > 0) {
          const size = gridSize;
          const lines = getWinningLines(size);
          let move = -1;
          
          for (const line of lines) {
            const oCount = line.filter(idx => board[idx] === 'O').length;
            const nullCount = line.filter(idx => board[idx] === null).length;
            if (oCount === size - 1 && nullCount === 1) {
              move = line.find(idx => board[idx] === null)!;
              break;
            }
          }
          
          if (move === -1) {
            for (const line of lines) {
              const xCount = line.filter(idx => board[idx] === 'X').length;
              const nullCount = line.filter(idx => board[idx] === null).length;
              if (xCount === size - 1 && nullCount === 1) {
                move = line.find(idx => board[idx] === null)!;
                break;
              }
            }
          }
          
          if (move === -1) {
            const center = size === 3 ? 4 : -1;
            if (center !== -1 && board[center] === null) {
              move = center;
            } else {
              move = availableMoves[Math.floor(Math.random() * availableMoves.length)];
            }
          }

          const newBoard = [...board];
          newBoard[move] = 'O';
          setBoard(newBoard);
          setLastMove(move);
          setIsXNext(true);
        }
        setIsAiThinking(false);
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [board, gameMode, isXNext, status, gridSize, getWinningLines]);

  useEffect(() => {
    const result = calculateWinner(board, gridSize);
    if (result) {
      setWinner(result.winner);
      setWinningLine(result.line);
      setStatus('won');
      setScores((prev) => ({
        ...prev,
        [result.winner as string]: prev[result.winner as 'X' | 'O'] + 1,
      }));
    } else if (!board.includes(null)) {
      setStatus('draw');
    }
  }, [board, gridSize, calculateWinner]);

  return (
    <div className="min-h-screen bg-[#050510] text-white font-sans flex flex-col items-center justify-center p-4 overflow-hidden">
      {/* Animated Colorful Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-600/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-600/20 rounded-full blur-[120px] animate-pulse [animation-delay:1s]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] bg-pink-600/10 rounded-full blur-[150px] animate-pulse [animation-delay:2s]" />
        
        {/* Grid Overlay */}
        <div className="absolute inset-0 opacity-20" 
             style={{ backgroundImage: 'radial-gradient(circle, #ffffff10 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md z-10"
      >
        {/* Header */}
        <div className="mb-8 text-center">
          <motion.div
            animate={{ scale: [1, 1.02, 1] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="inline-block"
          >
            <h1 className="text-6xl font-black tracking-tighter uppercase italic leading-none bg-gradient-to-br from-cyan-400 via-purple-400 to-pink-500 bg-clip-text text-transparent drop-shadow-[0_0_15px_rgba(168,85,247,0.4)]">
              NEON<br/>STRIKE
            </h1>
          </motion.div>
          <div className="flex items-center justify-center gap-2 mt-4">
            <span className="h-[2px] w-8 bg-cyan-500 rounded-full shadow-[0_0_10px_#06b6d4]" />
            <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-cyan-400">Tactical Grid V2</p>
            <span className="h-[2px] w-8 bg-pink-500 rounded-full shadow-[0_0_10px_#ec4899]" />
          </div>
        </div>

        {/* Controls */}
        <div className="flex gap-3 mb-6">
          <button 
            onClick={() => resetGame(gridSize === 3 ? 4 : 3)}
            className="flex-1 bg-white/5 backdrop-blur-md border border-white/10 py-3 px-4 rounded-xl flex items-center justify-center gap-2 hover:bg-white/10 hover:border-cyan-500/50 transition-all group"
          >
            <Hash size={18} className="text-cyan-400 group-hover:rotate-12 transition-transform" />
            <span className="text-xs font-black uppercase tracking-widest">{gridSize}x{gridSize}</span>
          </button>
          <button 
            onClick={() => resetGame(gridSize, gameMode === 'pvp' ? 'pve' : 'pvp')}
            className="flex-1 bg-white/5 backdrop-blur-md border border-white/10 py-3 px-4 rounded-xl flex items-center justify-center gap-2 hover:bg-white/10 hover:border-purple-500/50 transition-all group"
          >
            {gameMode === 'pvp' ? <User size={18} className="text-purple-400" /> : <Cpu size={18} className="text-purple-400" />}
            <span className="text-xs font-black uppercase tracking-widest">{gameMode}</span>
          </button>
          <button 
            onClick={() => resetGame()}
            className="bg-white/5 backdrop-blur-md border border-white/10 p-3 rounded-xl hover:bg-red-500/20 hover:border-red-500/50 transition-all text-red-400"
          >
            <RotateCcw size={20} />
          </button>
        </div>

        {/* Score Board */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <motion.div 
            animate={isXNext && status === 'playing' ? { scale: 1.02 } : { scale: 1 }}
            className={`relative p-4 rounded-2xl border-2 transition-all duration-500 overflow-hidden ${isXNext && status === 'playing' ? 'border-cyan-500 bg-cyan-500/10 shadow-[0_0_20px_rgba(6,182,212,0.2)]' : 'border-white/5 bg-white/5 opacity-40'}`}
          >
            <div className="flex items-center justify-between mb-1 relative z-10">
              <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400">Striker_X</span>
              <X size={16} className="text-cyan-400" />
            </div>
            <div className="text-4xl font-black relative z-10">{scores.X.toString().padStart(2, '0')}</div>
            {isXNext && status === 'playing' && (
              <motion.div 
                layoutId="active-glow" 
                className="absolute inset-0 bg-gradient-to-t from-cyan-500/20 to-transparent"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              />
            )}
          </motion.div>
          <motion.div 
            animate={!isXNext && status === 'playing' ? { scale: 1.02 } : { scale: 1 }}
            className={`relative p-4 rounded-2xl border-2 transition-all duration-500 overflow-hidden ${!isXNext && status === 'playing' ? 'border-pink-500 bg-pink-500/10 shadow-[0_0_20px_rgba(236,72,153,0.2)]' : 'border-white/5 bg-white/5 opacity-40'}`}
          >
            <div className="flex items-center justify-between mb-1 relative z-10">
              <span className="text-[10px] font-black uppercase tracking-widest text-pink-400">{gameMode === 'pve' ? 'Neural_O' : 'Striker_O'}</span>
              <Circle size={14} className="text-pink-400" />
            </div>
            <div className="text-4xl font-black relative z-10">{scores.O.toString().padStart(2, '0')}</div>
            {!isXNext && status === 'playing' && (
              <motion.div 
                layoutId="active-glow" 
                className="absolute inset-0 bg-gradient-to-t from-pink-500/20 to-transparent"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              />
            )}
          </motion.div>
        </div>

        {/* Game Board */}
        <motion.div 
          ref={boardRef}
          animate={lastMove !== null ? { x: [0, -2, 2, -2, 2, 0], y: [0, 2, -2, 2, -2, 0] } : {}}
          transition={{ duration: 0.2 }}
          className="relative aspect-square bg-white/5 backdrop-blur-xl rounded-[2rem] border-2 border-white/10 p-4 mb-8 shadow-2xl overflow-hidden"
        >
          {/* Internal Glow */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
          
          <div className={`grid gap-3 h-full relative z-10 ${gridSize === 3 ? 'grid-cols-3 grid-rows-3' : 'grid-cols-4 grid-rows-4'}`}>
            {board.map((cell, i) => (
              <motion.button
                key={i}
                whileHover={!cell && status === 'playing' ? { scale: 1.02, backgroundColor: 'rgba(255, 255, 255, 0.05)' } : {}}
                whileTap={!cell && status === 'playing' ? { scale: 0.95 } : {}}
                onClick={() => handleClick(i)}
                disabled={isAiThinking}
                className={`relative flex items-center justify-center rounded-2xl border transition-all duration-300
                  ${cell ? 'cursor-default' : 'cursor-pointer border-white/5 hover:border-white/20'}
                  ${winningLine?.includes(i) 
                    ? (cell === 'X' ? 'bg-cyan-500 border-cyan-400 shadow-[0_0_30px_#06b6d4]' : 'bg-pink-500 border-pink-400 shadow-[0_0_30px_#ec4899]') 
                    : 'bg-white/5'}
                  ${lastMove === i ? 'ring-2 ring-white/20 ring-offset-4 ring-offset-transparent' : ''}
                `}
              >
                <AnimatePresence mode="wait">
                  {cell === 'X' && (
                    <motion.div
                      key="X"
                      initial={{ scale: 0, rotate: -90, opacity: 0 }}
                      animate={{ scale: 1, rotate: 0, opacity: 1 }}
                      className={winningLine?.includes(i) ? 'text-white' : 'text-cyan-400'}
                    >
                      <X size={gridSize === 3 ? 56 : 38} strokeWidth={4} />
                    </motion.div>
                  )}
                  {cell === 'O' && (
                    <motion.div
                      key="O"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className={winningLine?.includes(i) ? 'text-white' : 'text-pink-400'}
                    >
                      <Circle size={gridSize === 3 ? 48 : 32} strokeWidth={4} />
                    </motion.div>
                  )}
                </AnimatePresence>
                
                {/* Move Feedback Ripple */}
                {lastMove === i && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0.5 }}
                    animate={{ scale: 2, opacity: 0 }}
                    className="absolute inset-0 rounded-2xl border-2 border-white pointer-events-none"
                  />
                )}
              </motion.button>
            ))}
          </div>

          {/* Status Overlay */}
          <AnimatePresence>
            {status !== 'playing' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#050510]/90 backdrop-blur-md p-8"
              >
                <motion.div 
                  initial={{ y: 40, opacity: 0, scale: 0.9 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  className="w-full text-center"
                >
                  {status === 'won' ? (
                    <>
                      <div className="relative inline-block mb-6">
                        <Trophy className="text-yellow-400 drop-shadow-[0_0_20px_rgba(250,204,21,0.6)]" size={80} />
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                          className="absolute -inset-4 border-2 border-dashed border-yellow-400/30 rounded-full"
                        />
                      </div>
                      <h2 className="text-5xl font-black mb-2 italic tracking-tighter">DOMINATION</h2>
                      <p className={`text-xl font-bold uppercase tracking-[0.2em] mb-10 ${winner === 'X' ? 'text-cyan-400' : 'text-pink-400'}`}>
                        STRIKER_{winner}_WINS
                      </p>
                    </>
                  ) : (
                    <>
                      <Sparkles className="mx-auto mb-6 text-purple-400" size={80} />
                      <h2 className="text-5xl font-black mb-2 italic tracking-tighter">EQUILIBRIUM</h2>
                      <p className="text-purple-400 text-xl font-bold uppercase tracking-[0.2em] mb-10">GRID_LOCKED</p>
                    </>
                  )}
                  <button
                    onClick={() => resetGame()}
                    className="group relative w-full py-5 bg-white text-black font-black text-2xl rounded-2xl overflow-hidden transition-transform hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <span className="relative z-10 uppercase italic">Re-Initialize</span>
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Footer */}
        <div className="flex items-center justify-between px-4 py-3 bg-white/5 rounded-2xl border border-white/5 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-[0_0_10px_#22c55e]" />
              <div className="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-40" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Network: Stable</span>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-white/40">
            <Zap size={12} className="text-yellow-400" />
            <span>Power: 100%</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
