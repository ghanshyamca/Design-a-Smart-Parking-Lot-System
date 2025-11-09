import { ParkingTicket } from "../models/ParkingTicket";

/**
 * Interface for fee calculation strategies
 */
export interface FeeCalculationStrategy {
  calculateFee(ticket: ParkingTicket): number;
  getStrategyName(): string;
}

