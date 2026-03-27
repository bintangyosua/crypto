import { z } from "zod";
import type { PositionType } from "$lib/calculator";

// Re-export so consumers don't need a second import
export type { PositionType } from "$lib/calculator";
export { formatCurrency, formatNumber } from "$lib/calculator";

// ── Types ──────────────────────────────────────────────
export type RiskType = "percentage" | "currency";

export interface PositionCalculatorInputs {
  accountBalance: number;
  riskValue: number;
  riskType: RiskType;
  entryPrice: number;
  takeProfit?: number;
  stopLoss: number;
  leverage: number;
  positionType: PositionType;
}

export interface PositionCalculatorResults {
  positionSize: number;
  riskAmount: number;
  requiredMargin: number;
  potentialLoss: number;
  potentialProfit: number | null;
  rewardRatio: number | null;
  liquidationPrice: number | null;
}

// ── Zod Schema ─────────────────────────────────────────
export const positionCalculatorSchema = z.object({
  accountBalance: z.number().positive("Account Balance must be greater than 0"),
  riskValue: z.number().positive("Risk must be greater than 0"),
  leverage: z.number().min(1, "Leverage min 1x").max(125, "Leverage max 125x"),
  entryPrice: z.number().positive("Entry Price must be greater than 0"),
  stopLoss: z.number().positive("Stop Loss must be greater than 0"),
  takeProfit: z
    .number()
    .positive("Take Profit must be greater than 0")
    .optional()
    .or(z.nan()),
});

// ── Core Calculation ───────────────────────────────────
export function calculatePosition(inputs: PositionCalculatorInputs): PositionCalculatorResults {
  const { accountBalance, riskValue, riskType, entryPrice, takeProfit, stopLoss, leverage, positionType } = inputs;

  // Risk amount: either a fixed dollar value or derived from account balance
  let riskAmount = 0;
  if (riskType === "percentage") {
    if (accountBalance > 0 && riskValue > 0) {
      riskAmount = accountBalance * (riskValue / 100);
    }
  } else {
    // currency mode — riskValue is already in dollars
    if (riskValue > 0) {
      riskAmount = riskValue;
    }
  }

  let stopLossPercentage = 0;
  if (entryPrice > 0 && stopLoss > 0) {
    stopLossPercentage = Math.abs(entryPrice - stopLoss) / entryPrice;
  }

  let positionSize = 0;
  if (stopLossPercentage > 0 && riskAmount > 0) {
    positionSize = riskAmount / stopLossPercentage;
  }

  let requiredMargin = 0;
  if (positionSize > 0 && leverage > 0) {
    requiredMargin = positionSize / leverage;
  }

  const potentialLoss = riskAmount;

  let potentialProfit: number | null = null;
  if (entryPrice > 0 && takeProfit !== undefined && takeProfit > 0 && !isNaN(takeProfit)) {
    if (positionType === "long") {
      potentialProfit = positionSize * ((takeProfit - entryPrice) / entryPrice);
    } else {
      potentialProfit = positionSize * ((entryPrice - takeProfit) / entryPrice);
    }
  }

  let rewardRatio: number | null = null;
  if (potentialProfit !== null && potentialProfit > 0 && potentialLoss > 0) {
    rewardRatio = potentialProfit / potentialLoss;
  } else if (potentialProfit !== null && potentialProfit <= 0) {
    rewardRatio = 0;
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

  return { positionSize, riskAmount, requiredMargin, potentialLoss, potentialProfit, rewardRatio, liquidationPrice };
}

