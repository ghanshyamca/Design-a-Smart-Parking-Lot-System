import { VehicleType } from "./VehicleType";

/**
 * Represents a vehicle in the parking lot system
 */
export class Vehicle {
  private readonly licensePlate: string;
  private readonly vehicleType: VehicleType;
  private readonly ownerName?: string;
  private readonly ownerPhone?: string;

  constructor(
    licensePlate: string,
    vehicleType: VehicleType,
    ownerName?: string,
    ownerPhone?: string
  ) {
    if (!licensePlate || licensePlate.trim().length === 0) {
      throw new Error("License plate cannot be empty");
    }
    this.licensePlate = licensePlate.toUpperCase().trim();
    this.vehicleType = vehicleType;
    this.ownerName = ownerName;
    this.ownerPhone = ownerPhone;
  }

  getLicensePlate(): string {
    return this.licensePlate;
  }

  getVehicleType(): VehicleType {
    return this.vehicleType;
  }

  getOwnerName(): string | undefined {
    return this.ownerName;
  }

  getOwnerPhone(): string | undefined {
    return this.ownerPhone;
  }

  toString(): string {
    return `Vehicle(${this.licensePlate}, ${this.vehicleType})`;
  }
}

