import { ParkingTicket } from "../models/ParkingTicket";
import { VehicleType } from "../models/VehicleType";
import { FeeCalculationStrategy } from "./FeeCalculationStrategy";

/**
 * Hourly fee calculation strategy
 * 
 * Pricing Structure:
 * - First 15 minutes: FREE
 * - Motorcycle: $2 base + $1/hour
 * - Car: $5 base + $2/hour
 * - SUV: $5 base + $3/hour
 * - Bus/Truck: $10 base + $5/hour
 * - Maximum daily cap: $50
 * - Weekend discount: 10%
 */
export class HourlyFeeStrategy implements FeeCalculationStrategy {
  private readonly FREE_MINUTES = 15;
  private readonly MAX_DAILY_FEE = 50;
  private readonly WEEKEND_DISCOUNT = 0.10;

  private readonly BASE_FEES: Record<VehicleType, number> = {
    [VehicleType.MOTORCYCLE]: 2,
    [VehicleType.CAR]: 5,
    [VehicleType.SUV]: 5,
    [VehicleType.BUS]: 10,
    [VehicleType.TRUCK]: 10,
  };

  private readonly HOURLY_RATES: Record<VehicleType, number> = {
    [VehicleType.MOTORCYCLE]: 1,
    [VehicleType.CAR]: 2,
    [VehicleType.SUV]: 3,
    [VehicleType.BUS]: 5,
    [VehicleType.TRUCK]: 5,
  };

  getStrategyName(): string {
    return "HourlyFeeStrategy";
  }

  calculateFee(ticket: ParkingTicket): number {
    const durationMinutes = ticket.getParkingDurationInMinutes();

    // First 15 minutes are free
    if (durationMinutes <= this.FREE_MINUTES) {
      return 0;
    }

    const vehicleType = ticket.getVehicle().getVehicleType();
    const baseFee = this.BASE_FEES[vehicleType];
    const hourlyRate = this.HOURLY_RATES[vehicleType];

    // Calculate hours (rounded up for partial hours)
    const billableMinutes = durationMinutes - this.FREE_MINUTES;
    const hours = Math.ceil(billableMinutes / 60);

    let fee = baseFee + (hourlyRate * hours);

    // Apply weekend discount
    if (this.isWeekend(ticket.getEntryTime())) {
      fee = fee * (1 - this.WEEKEND_DISCOUNT);
    }

    // Apply maximum daily cap
    fee = Math.min(fee, this.MAX_DAILY_FEE);

    // Round to 2 decimal places
    return Math.round(fee * 100) / 100;
  }

  private isWeekend(date: Date): boolean {
    const day = date.getDay();
    return day === 0 || day === 6; // Sunday = 0, Saturday = 6
  }
}

