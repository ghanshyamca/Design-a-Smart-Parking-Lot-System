import { ParkingSpotType } from "./ParkingSpotType";
import { Vehicle } from "./Vehicle";

/**
 * Represents a single parking spot
 */
export class ParkingSpot {
  private readonly id: string;
  private readonly spotNumber: string;
  private readonly spotType: ParkingSpotType;
  private readonly floorId: string;
  
  private occupied: boolean = false;
  private available: boolean = true; // Can be disabled for maintenance
  private parkedVehicle: Vehicle | null = null;
  private occupiedSince: Date | null = null;

  constructor(id: string, spotNumber: string, spotType: ParkingSpotType, floorId: string) {
    this.id = id;
    this.spotNumber = spotNumber;
    this.spotType = spotType;
    this.floorId = floorId;
  }

  getId(): string {
    return this.id;
  }

  getSpotNumber(): string {
    return this.spotNumber;
  }

  getSpotType(): ParkingSpotType {
    return this.spotType;
  }

  getFloorId(): string {
    return this.floorId;
  }

  isOccupied(): boolean {
    return this.occupied;
  }

  isAvailable(): boolean {
    return this.available && !this.occupied;
  }

  getParkedVehicle(): Vehicle | null {
    return this.parkedVehicle;
  }

  getOccupiedSince(): Date | null {
    return this.occupiedSince;
  }

  /**
   * Park a vehicle in this spot
   */
  parkVehicle(vehicle: Vehicle): boolean {
    if (this.occupied) {
      console.error(`Spot ${this.id} is already occupied`);
      return false;
    }

    if (!this.available) {
      console.error(`Spot ${this.id} is not available (maintenance/disabled)`);
      return false;
    }

    this.parkedVehicle = vehicle;
    this.occupied = true;
    this.occupiedSince = new Date();
    return true;
  }

  /**
   * Remove vehicle from this spot
   */
  removeVehicle(): Vehicle | null {
    if (!this.occupied || !this.parkedVehicle) {
      console.error(`Spot ${this.id} is already empty`);
      return null;
    }

    const vehicle = this.parkedVehicle;
    this.parkedVehicle = null;
    this.occupied = false;
    this.occupiedSince = null;
    return vehicle;
  }

  /**
   * Set spot availability (for maintenance, etc.)
   */
  setAvailability(available: boolean): void {
    if (!available && this.occupied) {
      throw new Error(`Cannot disable spot ${this.id} while occupied`);
    }
    this.available = available;
  }

  /**
   * Get parking duration in milliseconds
   */
  getParkingDuration(): number {
    if (!this.occupiedSince) {
      return 0;
    }
    return Date.now() - this.occupiedSince.getTime();
  }

  toString(): string {
    return `ParkingSpot(${this.spotNumber}, ${this.spotType}, occupied: ${this.occupied})`;
  }
}

