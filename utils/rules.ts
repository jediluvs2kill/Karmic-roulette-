// --- Constants ---
export const ROULETTE_NUMBERS = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
export const RED_NUMBERS = new Set([32, 19, 21, 25, 34, 27, 36, 30, 23, 5, 16, 1, 14, 9, 18, 7, 12, 3]);
export const BLACK_NUMBERS = new Set(ROULETTE_NUMBERS.filter(n => n !== 0 && !RED_NUMBERS.has(n)));
export const COLUMN_1 = new Set([1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34]);
export const COLUMN_2 = new Set([2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35]);
export const COLUMN_3 = new Set([3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36]);

// --- Type Definitions ---
export type BetType = 
  | 'red' | 'black' 
  | 'even' | 'odd'
  | 'low' | 'high'
  | 'dozen1' | 'dozen2' | 'dozen3'
  | 'col1' | 'col2' | 'col3'
  | `straight_${number}`;

// --- Payout Logic ---
// Returns the multiplier for the payout, which includes the original bet.
export const getPayoutMultiplier = (betType: BetType): number => {
  if (betType.startsWith('straight_')) return 36;
  if (betType.startsWith('dozen') || betType.startsWith('col')) return 3;
  return 2; // All 1:1 bets
};

// --- Win Condition Logic ---
export const checkWin = (betType: BetType, winningNumber: number): boolean => {
  if (winningNumber === 0) {
    return betType === 'straight_0';
  }

  switch (betType) {
    case 'red': return RED_NUMBERS.has(winningNumber);
    case 'black': return BLACK_NUMBERS.has(winningNumber);
    case 'even': return winningNumber % 2 === 0;
    case 'odd': return winningNumber % 2 !== 0;
    case 'low': return winningNumber >= 1 && winningNumber <= 18;
    case 'high': return winningNumber >= 19 && winningNumber <= 36;
    case 'dozen1': return winningNumber >= 1 && winningNumber <= 12;
    case 'dozen2': return winningNumber >= 13 && winningNumber <= 24;
    case 'dozen3': return winningNumber >= 25 && winningNumber <= 36;
    case 'col1': return COLUMN_1.has(winningNumber);
    case 'col2': return COLUMN_2.has(winningNumber);
    case 'col3': return COLUMN_3.has(winningNumber);
    default:
      if (betType.startsWith('straight_')) {
        const num = parseInt(betType.split('_')[1], 10);
        return winningNumber === num;
      }
      return false;
  }
};
