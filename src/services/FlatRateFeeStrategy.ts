import { ParkingTicket } from "../models/ParkingTicket";
import { VehicleType } from "../models/VehicleType";
import { FeeCalculationStrategy } from "./FeeCalculationStrategy";

/**
 * Flat rate fee calculation strategy
 * Simple fixed pricing regardless of duration (good for events, airports, etc.)
 */
export class FlatRateFeeStrategy implements FeeCalculationStrategy {
  private readonly FLAT_RATES: Record<VehicleType, number> = {
    [VehicleType.MOTORCYCLE]: 5,
    [VehicleType.CAR]: 10,
    [VehicleType.SUV]: 15,
    [VehicleType.BUS]: 25,
    [VehicleType.TRUCK]: 25,
  };

  getStrategyName(): string {
    return "FlatRateFeeStrategy";
  }

  calculateFee(ticket: ParkingTicket): number {
    const vehicleType = ticket.getVehicle().getVehicleType();
    return this.FLAT_RATES[vehicleType];
  }
}

