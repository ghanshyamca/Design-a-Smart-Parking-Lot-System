import { Vehicle } from "./Vehicle";
import { ParkingSpot } from "./ParkingSpot";

/**
 * Payment status enum
 */
export enum PaymentStatus {
  UNPAID = "UNPAID",
  PAID = "PAID",
}

/**
 * Represents a parking ticket issued to a vehicle
 */
export class ParkingTicket {
  private readonly id: string;
  private readonly vehicle: Vehicle;
  private readonly spot: ParkingSpot;
  private readonly entryTime: Date;
  
  private exitTime: Date | null = null;
  private feeAmount: number = 0;
  private paymentStatus: PaymentStatus = PaymentStatus.UNPAID;
  private paymentMethod: string | null = null;

  constructor(id: string, vehicle: Vehicle, spot: ParkingSpot, entryTime: Date = new Date()) {
    this.id = id;
    this.vehicle = vehicle;
    this.spot = spot;
    this.entryTime = entryTime;
  }

  getId(): string {
    return this.id;
  }

  getVehicle(): Vehicle {
    return this.vehicle;
  }

  getSpot(): ParkingSpot {
    return this.spot;
  }

  getEntryTime(): Date {
    return this.entryTime;
  }

  getExitTime(): Date | null {
    return this.exitTime;
  }

  setExitTime(exitTime: Date): void {
    this.exitTime = exitTime;
  }

  getFeeAmount(): number {
    return this.feeAmount;
  }

  setFeeAmount(amount: number): void {
    if (amount < 0) {
      throw new Error("Fee amount cannot be negative");
    }
    this.feeAmount = amount;
  }

  getPaymentStatus(): PaymentStatus {
    return this.paymentStatus;
  }

  markAsPaid(paymentMethod: string): void {
    this.paymentStatus = PaymentStatus.PAID;
    this.paymentMethod = paymentMethod;
  }

  getPaymentMethod(): string | null {
    return this.paymentMethod;
  }

  /**
   * Get parking duration in hours (with fractional hours)
   */
  getParkingDurationInHours(): number {
    const endTime = this.exitTime || new Date();
    const durationMs = endTime.getTime() - this.entryTime.getTime();
    return durationMs / (1000 * 60 * 60); // Convert milliseconds to hours
  }

  /**
   * Get parking duration in minutes
   */
  getParkingDurationInMinutes(): number {
    const endTime = this.exitTime || new Date();
    const durationMs = endTime.getTime() - this.entryTime.getTime();
    return Math.floor(durationMs / (1000 * 60));
  }

  /**
   * Check if parking is still active
   */
  isActive(): boolean {
    return this.exitTime === null && this.paymentStatus === PaymentStatus.UNPAID;
  }

  toString(): string {
    const duration = this.getParkingDurationInMinutes();
    return `Ticket(${this.id}, ${this.vehicle.getLicensePlate()}, ${duration} mins, $${this.feeAmount.toFixed(2)})`;
  }
}

