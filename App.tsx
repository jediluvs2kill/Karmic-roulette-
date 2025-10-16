import React, { useState, useRef, useEffect } from 'react';
import Roulette, { RouletteRef } from './components/Roulette';
import BettingControls, { ChipValue, Bets } from './components/BettingControls';
import * as sounds from './utils/sounds';
import { checkWin, getPayoutMultiplier, RED_NUMBERS, BetType } from './utils/rules';


// --- Helper Functions ---
const getNumberStyles = (num: number): string => {
  if (num === 0) return 'bg-green-600 text-white';
  if (RED_NUMBERS.has(num)) return 'bg-red-700 text-white';
  return 'bg-black text-gray-300 border border-gray-600';
};

const App: React.FC = () => {
  const [history, setHistory] = useState<number[]>([]);
  const [balance, setBalance] = useState(500);
  const [bets, setBets] = useState<Bets>({});
  const [selectedChip, setSelectedChip] = useState<ChipValue>(1);
  const [notification, setNotification] = useState<string>('Place your bets!');
  const rouletteRef = useRef<RouletteRef>(null);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(''), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handlePlaceBet = (type: BetType) => {
    if (balance < selectedChip) {
      setNotification("Not enough balance!");
      sounds.playErrorSound();
      return;
    }
    sounds.playBetSound();
    setBalance(prev => prev - selectedChip);
    setBets(prev => ({
      ...prev,
      [type]: (prev[type] || 0) + selectedChip,
    }));
  };

  const handleClearBets = () => {
    const totalBetAmount = Object.values(bets).reduce((sum, amount) => sum + amount, 0);
    setBalance(prev => prev + totalBetAmount);
    setBets({});
  };

  const handleRequestSpin = () => {
    if (Object.keys(bets).length === 0) {
      setNotification("Place a bet to spin!");
      sounds.playErrorSound();
      return;
    }
    setNotification('');
    rouletteRef.current?.spin();
  };

  const handleNewResult = (result: number) => {
    let totalPayout = 0;
    const totalBetAmount = Object.values(bets).reduce((sum, amount) => sum + amount, 0);
    
    for (const [betType, amount] of Object.entries(bets)) {
        if (checkWin(betType as BetType, result)) {
            const multiplier = getPayoutMultiplier(betType as BetType);
            totalPayout += amount * multiplier;
        }
    }

    setBalance(prev => prev + totalPayout);
    
    const net = totalPayout - totalBetAmount;

    if (net > 0) {
      setNotification(`YOU WON $${net}!`);
      sounds.playWinSound();
    } else if (net < 0) {
      setNotification(`You lost $${Math.abs(net)}.`);
      sounds.playLoseSound();
    } else {
      setNotification("Push. No win, no loss.");
    }
    
    setHistory(prev => [result, ...prev].slice(0, 7));
    setBets({});
  };

  return (
    <main className="flex flex-col items-center justify-around min-h-screen bg-black text-white font-sans overflow-hidden p-4">
      <div className="relative w-[350px] h-[350px] md:w-96 md:h-96 flex items-center justify-center">
        <Roulette ref={rouletteRef} onRequestSpin={handleRequestSpin} onNewResult={handleNewResult} />
      </div>
      
      <div className="flex flex-col items-center gap-4 w-full max-w-lg">
        {/* History Display */}
        <div className="h-12 flex items-center justify-center gap-2" aria-label="Recent spin results">
          <span className="text-sm font-semibold text-gray-400 mr-2">RECENT:</span>
          {history.length > 0 ? (
            <div className="flex gap-2">
            {history.map((num, index) => (
              <div
                key={`${num}-${index}`}
                className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shadow-md transition-all duration-300 ${getNumberStyles(num)}`}
                style={{ transform: `scale(${1 - index * 0.05})`, opacity: 1 - index * 0.1 }}
              >
                {num}
              </div>
            ))}
            </div>
          ) : (<span className="text-sm text-gray-500 italic">No spins yet...</span>)}
        </div>

        {/* Notification Area */}
        <div className="h-8 text-center text-lg font-semibold text-yellow-300 transition-opacity duration-300">
          {notification}
        </div>

        {/* Betting Controls */}
        <BettingControls
          balance={balance}
          bets={bets}
          selectedChip={selectedChip}
          onChipSelect={(chip) => setSelectedChip(chip)}
          onPlaceBet={handlePlaceBet}
          onClearBets={handleClearBets}
        />
      </div>
    </main>
  );
};

export default App;
