import React from 'react';
import { BetType, RED_NUMBERS } from '../utils/rules';

// --- Type Definitions ---
export type ChipValue = 1 | 5 | 10 | 25;
export type Bets = Record<string, number>;

interface BettingControlsProps {
  balance: number;
  bets: Bets;
  selectedChip: ChipValue;
  onChipSelect: (chip: ChipValue) => void;
  onPlaceBet: (type: BetType) => void;
  onClearBets: () => void;
}

const CHIP_VALUES: ChipValue[] = [1, 5, 10, 25];
const NUMBERS_LAYOUT = Array.from({ length: 36 }, (_, i) => i + 1);

const OutsideBetButton: React.FC<{
  label: string;
  betType: BetType;
  bets: Bets;
  onClick: (type: BetType) => void;
  className?: string;
}> = ({ label, betType, bets, onClick, className = '' }) => (
  <button onClick={() => onClick(betType)} className={`h-12 rounded-lg flex flex-col items-center justify-center font-bold text-sm hover:opacity-80 active:scale-95 transition-all shadow-lg ${className}`}>
    {label}
    {bets[betType] > 0 && <span className="text-yellow-300 text-xs mt-1">${bets[betType]}</span>}
  </button>
);

const BettingControls: React.FC<BettingControlsProps> = ({
  balance,
  bets,
  selectedChip,
  onChipSelect,
  onPlaceBet,
  onClearBets,
}) => {
  const totalBet = Object.values(bets).reduce((sum, amount) => sum + amount, 0);

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col items-center gap-3 text-white">
      <div className="flex justify-between items-center w-full px-2">
        <div className="text-xl font-bold tracking-wider">
          BALANCE: <span className="text-yellow-400">${balance}</span>
        </div>
        <div className="text-xl font-bold tracking-wider">
          BET: <span className="text-cyan-400">${totalBet}</span>
        </div>
      </div>
      
      {/* Outside Bets */}
      <div className="grid grid-cols-6 gap-1 w-full text-xs">
          <OutsideBetButton label="1-18" betType="low" bets={bets} onClick={onPlaceBet} className="bg-gray-700 col-span-2" />
          <OutsideBetButton label="EVEN" betType="even" bets={bets} onClick={onPlaceBet} className="bg-gray-700" />
          <OutsideBetButton label="RED" betType="red" bets={bets} onClick={onPlaceBet} className="bg-red-700" />
          <OutsideBetButton label="BLACK" betType="black" bets={bets} onClick={onPlaceBet} className="bg-black border border-gray-600" />
          <OutsideBetButton label="ODD" betType="odd" bets={bets} onClick={onPlaceBet} className="bg-gray-700" />
          <OutsideBetButton label="19-36" betType="high" bets={bets} onClick={onPlaceBet} className="bg-gray-700 col-span-2" />
          
          <OutsideBetButton label="1st 12" betType="dozen1" bets={bets} onClick={onPlaceBet} className="bg-gray-700 col-span-2" />
          <OutsideBetButton label="2nd 12" betType="dozen2" bets={bets} onClick={onPlaceBet} className="bg-gray-700 col-span-2" />
          <OutsideBetButton label="3rd 12" betType="dozen3" bets={bets} onClick={onPlaceBet} className="bg-gray-700 col-span-2" />
      </div>

      {/* Inside Bets (Numbers Grid) */}
      <div className="w-full">
        <button 
          onClick={() => onPlaceBet(`straight_0`)} 
          className="bg-green-600 w-full mb-1 h-8 flex items-center justify-center font-bold text-sm cursor-pointer hover:opacity-80 rounded relative"
        >
          0 
          {bets['straight_0'] > 0 && <span className="absolute top-1/2 -translate-y-1/2 right-4 text-yellow-300 text-xs ml-2">${bets['straight_0']}</span>}
        </button>
        <div className="grid grid-cols-12 gap-1">
          {NUMBERS_LAYOUT.map(num => {
            const betType = `straight_${num}` as BetType;
            return (
                <button
                    key={num}
                    onClick={() => onPlaceBet(betType)}
                    className={`h-8 rounded flex items-center justify-center font-bold text-xs relative transition-transform active:scale-95 ${
                        RED_NUMBERS.has(num) ? 'bg-red-700 hover:bg-red-600' : 'bg-black border border-gray-600 hover:bg-gray-800'
                    }`}
                >
                    {num}
                    {bets[betType] > 0 && 
                        <div className="absolute -top-1 -right-1 bg-yellow-400 text-black text-[9px] font-bold rounded-full px-1 py-0.5 flex items-center justify-center shadow-md">
                          ${bets[betType]}
                        </div>
                    }
                </button>
            );
          })}
        </div>
        <div className="grid grid-cols-3 gap-1 mt-1 text-xs">
           <OutsideBetButton label="COL 1" betType="col1" bets={bets} onClick={onPlaceBet} className="bg-gray-700" />
           <OutsideBetButton label="COL 2" betType="col2" bets={bets} onClick={onPlaceBet} className="bg-gray-700" />
           <OutsideBetButton label="COL 3" betType="col3" bets={bets} onClick={onPlaceBet} className="bg-gray-700" />
        </div>
      </div>

      {/* Chip Selection & Clear Bet */}
      <div className="flex items-center justify-between w-full mt-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-400 mr-1">CHIP:</span>
          {CHIP_VALUES.map(chip => (
            <button
              key={chip}
              onClick={() => onChipSelect(chip)}
              className={`w-10 h-10 rounded-full font-bold flex items-center justify-center border-2 transition-all ${
                selectedChip === chip ? 'bg-yellow-400 text-black border-yellow-200 scale-110 shadow-lg' : 'bg-gray-700 text-white border-gray-600'
              }`}
            >
              {chip}
            </button>
          ))}
        </div>
        <button onClick={onClearBets} className="px-4 py-2 bg-gray-600 rounded-md text-sm font-semibold hover:bg-gray-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed" disabled={totalBet === 0}>
          CLEAR BETS
        </button>
      </div>
    </div>
  );
};
export default BettingControls;
