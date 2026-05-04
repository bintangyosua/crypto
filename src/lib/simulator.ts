// ── Types ────────────────────────────────────────────

export interface SimulationParams {
  initialCapital: number;
  winrate: number; // 0-100
  totalTrades: number;
  riskPerTrade: number; // percentage of current equity
  rewardRatio: number; // e.g. 2 means 1:2 RR
}

export interface TradeResult {
  tradeNumber: number;
  isWin: boolean;
  pnl: number;
  equityBefore: number;
  equityAfter: number;
  drawdownPct: number;
}

export interface SimulationResult {
  trades: TradeResult[];
  finalEquity: number;
  totalPnl: number;
  totalPnlPct: number;
  maxDrawdown: number;
  maxDrawdownPct: number;
  winCount: number;
  lossCount: number;
  actualWinrate: number;
  maxWinStreak: number;
  maxLoseStreak: number;
  growthPct: number;
  isProfitable: boolean;
  avgWin: number;
  avgLoss: number;
  profitFactor: number;
  peakEquity: number;
}

// ── Simulation Engine ────────────────────────────────

export function runSimulation(params: SimulationParams): SimulationResult {
  const { initialCapital, winrate, totalTrades, riskPerTrade, rewardRatio } = params;

  const trades: TradeResult[] = [];
  let equity = initialCapital;
  let peakEquity = initialCapital;
  let maxDrawdown = 0;
  let maxDrawdownPct = 0;

  let winCount = 0;
  let lossCount = 0;
  let currentWinStreak = 0;
  let currentLoseStreak = 0;
  let maxWinStreak = 0;
  let maxLoseStreak = 0;

  let totalWinAmount = 0;
  let totalLossAmount = 0;

  const winProbability = winrate / 100;

  for (let i = 0; i < totalTrades; i++) {
    const equityBefore = equity;
    const riskAmount = equity * (riskPerTrade / 100);
    const isWin = Math.random() < winProbability;

    let pnl: number;
    if (isWin) {
      pnl = riskAmount * rewardRatio;
      winCount++;
      totalWinAmount += pnl;
      currentWinStreak++;
      currentLoseStreak = 0;
      maxWinStreak = Math.max(maxWinStreak, currentWinStreak);
    } else {
      pnl = -riskAmount;
      lossCount++;
      totalLossAmount += Math.abs(pnl);
      currentLoseStreak++;
      currentWinStreak = 0;
      maxLoseStreak = Math.max(maxLoseStreak, currentLoseStreak);
    }

    equity += pnl;

    // Prevent equity from going below 0
    if (equity < 0) equity = 0;

    // Track peak and drawdown
    if (equity > peakEquity) {
      peakEquity = equity;
    }
    const currentDrawdown = peakEquity - equity;
    const currentDrawdownPct = peakEquity > 0 ? (currentDrawdown / peakEquity) * 100 : 0;

    if (currentDrawdown > maxDrawdown) {
      maxDrawdown = currentDrawdown;
    }
    if (currentDrawdownPct > maxDrawdownPct) {
      maxDrawdownPct = currentDrawdownPct;
    }

    trades.push({
      tradeNumber: i + 1,
      isWin,
      pnl,
      equityBefore,
      equityAfter: equity,
      drawdownPct: currentDrawdownPct,
    });

    // Stop if equity is wiped out
    if (equity <= 0) break;
  }

  const totalPnl = equity - initialCapital;
  const totalPnlPct = (totalPnl / initialCapital) * 100;
  const growthPct = totalPnlPct;
  const actualWinrate = trades.length > 0 ? (winCount / trades.length) * 100 : 0;
  const avgWin = winCount > 0 ? totalWinAmount / winCount : 0;
  const avgLoss = lossCount > 0 ? totalLossAmount / lossCount : 0;
  const profitFactor = totalLossAmount > 0 ? totalWinAmount / totalLossAmount : totalWinAmount > 0 ? Infinity : 0;

  return {
    trades,
    finalEquity: equity,
    totalPnl,
    totalPnlPct,
    maxDrawdown,
    maxDrawdownPct,
    winCount,
    lossCount,
    actualWinrate,
    maxWinStreak,
    maxLoseStreak,
    growthPct,
    isProfitable: totalPnl > 0,
    avgWin,
    avgLoss,
    profitFactor,
    peakEquity,
  };
}

// ── Formatters ───────────────────────────────────────

export function formatUSD(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPct(value: number): string {
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
}

export function formatNum(value: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}
