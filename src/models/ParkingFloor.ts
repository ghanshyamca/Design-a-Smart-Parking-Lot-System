import { ParkingSpot } from "./ParkingSpot";
import { ParkingSpotType } from "./ParkingSpotType";

/**
 * Represents a floor in the parking lot
 */
export class ParkingFloor {
  private readonly id: string;
  private readonly floorNumber: number;
  private readonly spots: Map<string, ParkingSpot> = new Map();
  private operational: boolean = true;

  constructor(id: string, floorNumber: number) {
    this.id = id;
    this.floorNumber = floorNumber;
  }

  getId(): string {
    return this.id;
  }

  getFloorNumber(): number {
    return this.floorNumber;
  }

  isOperational(): boolean {
    return this.operational;
  }

  setOperational(operational: boolean): void {
    this.operational = operational;
  }

  /**
   * Add a parking spot to this floor
   */
  addSpot(spot: ParkingSpot): void {
    if (spot.getFloorId() !== this.id) {
      throw new Error(`Spot ${spot.getId()} does not belong to floor ${this.id}`);
    }
    this.spots.set(spot.getId(), spot);
  }

  /**
   * Get a specific spot by ID
   */
  getSpot(spotId: string): ParkingSpot | undefined {
    return this.spots.get(spotId);
  }

  /**
   * Get all spots on this floor
   */
  getAllSpots(): ParkingSpot[] {
    return Array.from(this.spots.values());
  }

  /**
   * Find available spots of specific types
   * Returns spots ordered by preference (smaller spots first for efficiency)
   */
  findAvailableSpots(spotTypes: ParkingSpotType[]): ParkingSpot[] {
    if (!this.operational) {
      return [];
    }

    const availableSpots: ParkingSpot[] = [];
    
    // Check spots in the order of spot types provided (smallest first)
    for (const spotType of spotTypes) {
      for (const spot of this.spots.values()) {
        if (spot.getSpotType() === spotType && spot.isAvailable()) {
          availableSpots.push(spot);
        }
      }
    }

    return availableSpots;
  }

  /**
   * Get availability count by spot type
   */
  getAvailabilityByType(): Map<ParkingSpotType, { total: number; available: number }> {
    const availability = new Map<ParkingSpotType, { total: number; available: number }>();

    // Initialize counters
    for (const spotType of Object.values(ParkingSpotType)) {
      availability.set(spotType, { total: 0, available: 0 });
    }

    // Count spots
    for (const spot of this.spots.values()) {
      const stats = availability.get(spot.getSpotType())!;
      stats.total++;
      if (spot.isAvailable()) {
        stats.available++;
      }
    }

    return availability;
  }

  /**
   * Get total available spots count
   */
  getAvailableCount(): number {
    let count = 0;
    for (const spot of this.spots.values()) {
      if (spot.isAvailable()) {
        count++;
      }
    }
    return count;
  }

  /**
   * Get total spots count
   */
  getTotalSpots(): number {
    return this.spots.size;
  }

  toString(): string {
    return `Floor ${this.floorNumber} (${this.getAvailableCount()}/${this.getTotalSpots()} available)`;
  }
}

