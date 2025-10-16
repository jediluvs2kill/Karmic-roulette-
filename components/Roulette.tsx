import React, { useState, useImperativeHandle, forwardRef } from 'react';
import { useCurrentTime } from '../hooks/useCurrentTime';
import * as sounds from '../utils/sounds';

// --- Props & Ref Types ---
interface RouletteProps {
  onRequestSpin: () => void;
  onNewResult: (result: number) => void;
}
export interface RouletteRef {
  spin: () => void;
}

// --- Constants ---
const ROULETTE_NUMBERS = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const RED_NUMBERS = new Set([32, 19, 21, 25, 34, 27, 36, 30, 23, 5, 16, 1, 14, 9, 18, 7, 12, 3]);
const NUMBER_OF_SLOTS = ROULETTE_NUMBERS.length;
const ANGLE_PER_SLOT = 360 / NUMBER_OF_SLOTS;

const getNumberStyles = (num: number): string => {
  if (num === 0) return 'bg-green-600 text-white';
  if (RED_NUMBERS.has(num)) return 'bg-red-700 text-white';
  return 'bg-black text-gray-300';
};

const Roulette = forwardRef<RouletteRef, RouletteProps>(({ onRequestSpin, onNewResult }, ref) => {
  const time = useCurrentTime();
  const [isSpinning, setIsSpinning] = useState(false);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [ballRotation, setBallRotation] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [resultNumber, setResultNumber] = useState<number | null>(null);
  const [wheelDuration, setWheelDuration] = useState(5000);
  const [ballDuration, setBallDuration] = useState(4500);

  const hours = time.getHours();
  const minutes = time.getMinutes();
  const hourRotation = (hours % 12 + minutes / 60) * 30;
  const minuteRotation = minutes * 6;

  useImperativeHandle(ref, () => ({
    spin() {
      handleSpin();
    }
  }));

  const handleSpin = () => {
    if (isSpinning) return;

    sounds.playSpinSound();
    setIsSpinning(true);
    setShowResult(false);

    const newWheelDuration = 4800 + Math.random() * 400;
    const newBallDuration = newWheelDuration - (500 + Math.random() * 200);
    setWheelDuration(newWheelDuration);
    setBallDuration(newBallDuration);

    const winningIndex = Math.floor(Math.random() * NUMBER_OF_SLOTS);
    const winningNumber = ROULETTE_NUMBERS[winningIndex];
    setResultNumber(winningNumber);
    
    const targetAngle = 360 - (winningIndex * ANGLE_PER_SLOT);
    const fullSpinsWheel = 5;
    const newWheelRotation = wheelRotation - (wheelRotation % 360) + (fullSpinsWheel * 360) + targetAngle;
    
    const fullSpinsBall = 8;
    const randomOffset = (Math.random() - 0.5) * ANGLE_PER_SLOT * 0.4;
    const newBallRotation = ballRotation - (ballRotation % 360) - (fullSpinsBall * 360) + randomOffset;
    
    setTimeout(() => {
        setWheelRotation(newWheelRotation);
        setBallRotation(newBallRotation);
    }, 10);

    setTimeout(() => {
      sounds.stopSpinSound();
      sounds.playLandSound();
    }, newBallDuration);

    setTimeout(() => {
      setShowResult(true);
      onNewResult(winningNumber);
    }, newWheelDuration + 500);

    setTimeout(() => {
      setIsSpinning(false);
    }, newWheelDuration + 1500);
  };

  return (
    <div
      onClick={onRequestSpin}
      className="relative w-full h-full cursor-pointer group"
      aria-label="Roulette Clock, click to spin"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onRequestSpin()}
    >
      <div className="absolute inset-0 rounded-full bg-gray-900 border-[12px] border-gray-800 shadow-[inset_0_0_20px_rgba(0,0,0,0.8),_0_0_40px_rgba(255,255,255,0.1)] transition-transform duration-300 group-hover:scale-105"></div>
      <div className="absolute inset-[10px] rounded-full border-4 border-gray-700"></div>

      <div 
        className="absolute inset-[25px] rounded-full"
        style={{ 
            transition: `transform ${wheelDuration}ms cubic-bezier(0.2, 0.8, 0.2, 1)`,
            transform: `rotate(${wheelRotation}deg)`
        }}
      >
        {ROULETTE_NUMBERS.map((num, index) => (
          <div key={index} className="absolute w-full h-full" style={{ transform: `rotate(${index * ANGLE_PER_SLOT}deg)` }}>
            <div className={`absolute top-[2px] left-1/2 -translate-x-1/2 w-8 h-6 flex items-center justify-center rounded-sm ${getNumberStyles(num)}`}>
                <span className="font-bold text-xs" style={{ transform: `rotate(${-index * ANGLE_PER_SLOT - wheelRotation}deg)` }}>
                    {num}
                </span>
            </div>
          </div>
        ))}
      </div>
        
      <div className="absolute inset-[65px] rounded-full border-t-2 border-b-2 border-gray-600">
        <div 
          className="absolute w-full h-full"
          style={{
            transition: `transform ${ballDuration}ms cubic-bezier(0.17, 0.89, 0.32, 1.28)`,
            transform: `rotate(${ballRotation}deg)`
          }}
        >
          <div className="absolute -top-1.5 left-1/2 w-3 h-3 bg-white rounded-full -translate-x-1/2 shadow-[0_0_8px_white]"></div>
        </div>
      </div>
      
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[160px] h-[160px] rounded-full bg-[radial-gradient(ellipse_at_center,_rgba(0,0,0,0.8)_0%,_rgba(30,30,30,1)_100%)] shadow-[inset_0_0_15px_rgba(0,0,0,0.9)]"></div>

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-36 h-36">
        {/* Hour Hand: corrected positioning */}
        <div className="absolute bottom-1/2 left-1/2 -translate-x-1/2 w-1 h-10 bg-white origin-bottom rounded-full shadow-lg" style={{ transform: `rotate(${hourRotation}deg)` }}>
            <div className="absolute top-0 w-full h-2 bg-red-500 rounded-t-full"></div>
        </div>
        {/* Minute Hand: corrected positioning */}
        <div className="absolute bottom-1/2 left-1/2 -translate-x-1/2 w-1 h-14 bg-white origin-bottom rounded-full shadow-lg" style={{ transform: `rotate(${minuteRotation}deg)` }}>
            <div className="absolute top-0 w-full h-3 bg-red-500 rounded-t-full"></div>
        </div>
        <div className="absolute top-1/2 left-1/2 w-3 h-3 bg-gray-200 rounded-full border-2 border-gray-800 -translate-x-1/2 -translate-y-1/2 z-10"></div>
      </div>
      
      <div className="absolute top-[52px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-t-8 border-t-gray-400 z-10"></div>

      {showResult && resultNumber !== null && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-full backdrop-blur-sm z-20">
            <div className={`flex flex-col items-center justify-center text-white p-4 rounded-lg shadow-2xl animate-fade-in ${getNumberStyles(resultNumber)}`}>
                <span className="text-5xl font-black" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>{resultNumber}</span>
                <span className="text-sm uppercase tracking-widest mt-1">{RED_NUMBERS.has(resultNumber) ? 'Red' : (resultNumber === 0 ? 'Green' : 'Black')}</span>
            </div>
        </div>
      )}
    </div>
  );
});

export default Roulette;
