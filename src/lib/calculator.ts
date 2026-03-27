import { z } from "zod";

// ── Types ──────────────────────────────────────────────
export type PositionType = "long" | "short";

export interface CalculatorInputs {
  entryPrice: number;
  takeProfit: number;
  stopLoss: number;
  margin: number;
  leverage: number;
  positionType: PositionType;
}

export interface CalculatorResults {
  profit: number;
  roi: number;
  positionSize: number;
  risk: number | null;
  reward: number;
  rewardRatio: number | null;
  liquidationPrice: number | null;
}

// ── Zod Schema ─────────────────────────────────────────
export const calculatorSchema = z.object({
  margin: z.number().positive("Margin must be greater than 0"),
  leverage: z.number().min(1, "Leverage min 1x").max(125, "Leverage max 125x"),
  entryPrice: z.number().positive("Entry Price must be greater than 0"),
  takeProfit: z.number().positive("Take Profit must be greater than 0"),
  stopLoss: z
    .number()
    .positive("Stop Loss must be greater than 0")
    .optional()
    .or(z.nan()),
});

// ── Core Calculation ───────────────────────────────────
export function calculate(inputs: CalculatorInputs): CalculatorResults {
  const { entryPrice, takeProfit, stopLoss, margin, leverage, positionType } =
    inputs;

  const positionSize = margin * leverage;

  // Profit / Loss
  let profit = 0;
  if (entryPrice > 0 && takeProfit > 0) {
    if (positionType === "long") {
      profit = positionSize * ((takeProfit - entryPrice) / entryPrice);
    } else {
      profit = positionSize * ((entryPrice - takeProfit) / entryPrice);
    }
  }

  // ROI
  const roi = margin > 0 ? (profit / margin) * 100 : 0;

  // Risk (if SL is set)
  let risk: number | null = null;
  if (entryPrice > 0 && stopLoss > 0 && !isNaN(stopLoss)) {
    if (positionType === "long") {
      risk = positionSize * ((entryPrice - stopLoss) / entryPrice);
    } else {
      risk = positionSize * ((stopLoss - entryPrice) / entryPrice);
    }
  }

  // Reward
  const reward = Math.abs(profit);

  // Risk / Reward Ratio
  let rewardRatio: number | null = null;
  if (risk !== null && risk !== 0 && reward !== 0) {
    rewardRatio = reward / Math.abs(risk);
  }

  // Liquidation Price (approximate)
  let liquidationPrice: number | null = null;
  if (entryPrice > 0 && leverage > 0) {
    if (positionType === "long") {
      liquidationPrice = entryPrice * (1 - 1 / leverage);
    } else {
      liquidationPrice = entryPrice * (1 + 1 / leverage);
    }
  }

  return {
    profit,
    roi,
    positionSize,
    risk,
    reward,
    rewardRatio,
    liquidationPrice,
  };
}

// ── Formatters ─────────────────────────────────────────
export function formatCurrency(val: number): string {
  if (isNaN(val)) return "$0.00";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(val);
}

export function formatNumber(val: number): string {
  if (isNaN(val)) return "0";
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(val);
}
