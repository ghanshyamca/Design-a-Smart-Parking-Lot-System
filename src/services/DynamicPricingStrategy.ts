import { ParkingTicket } from "../models/ParkingTicket";
import { VehicleType } from "../models/VehicleType";
import { FeeCalculationStrategy } from "./FeeCalculationStrategy";

/**
 * Dynamic pricing strategy
 * Adjusts pricing based on peak hours and demand
 */
export class DynamicPricingStrategy implements FeeCalculationStrategy {
  private readonly PEAK_HOURS_START = 8; // 8 AM
  private readonly PEAK_HOURS_END = 18;   // 6 PM
  private readonly PEAK_MULTIPLIER = 1.5;
  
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
    return "DynamicPricingStrategy";
  }

  calculateFee(ticket: ParkingTicket): number {
    const vehicleType = ticket.getVehicle().getVehicleType();
    const baseFee = this.BASE_FEES[vehicleType];
    const hourlyRate = this.HOURLY_RATES[vehicleType];
    const hours = Math.ceil(ticket.getParkingDurationInHours());

    let fee = baseFee + (hourlyRate * hours);

    // Apply peak hour multiplier
    if (this.isPeakHour(ticket.getEntryTime())) {
      fee = fee * this.PEAK_MULTIPLIER;
    }

    return Math.round(fee * 100) / 100;
  }

  private isPeakHour(date: Date): boolean {
    const hour = date.getHours();
    return hour >= this.PEAK_HOURS_START && hour < this.PEAK_HOURS_END;
  }
}

