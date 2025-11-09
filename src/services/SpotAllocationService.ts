import { ParkingFloor } from "../models/ParkingFloor";
import { ParkingSpot } from "../models/ParkingSpot";
import { ParkingSpotType, getCompatibleSpotTypes } from "../models/ParkingSpotType";
import { Vehicle } from "../models/Vehicle";
import { getVehicleSize } from "../models/VehicleType";

/**
 * Service for allocating parking spots to vehicles
 * Implements a best-fit algorithm that prioritizes smaller suitable spots
 */
export class SpotAllocationService {
  /**
   * Find the best available spot for a vehicle across all floors
   * Uses a best-fit strategy: assigns smallest suitable spot to prevent waste
   * 
   * Algorithm:
   * 1. Determine vehicle size and compatible spot types
   * 2. Iterate through floors in order
   * 3. For each floor, search for spots in order of preference (smallest first)
   * 4. Return first available suitable spot
   * 
   * Time Complexity: O(F * S) where F = floors, S = spots per floor
   * Space Complexity: O(1)
   */
  findAvailableSpot(floors: ParkingFloor[], vehicle: Vehicle): ParkingSpot | null {
    // Determine vehicle size and compatible spot types
    const vehicleSize = getVehicleSize(vehicle.getVehicleType());
    const compatibleSpotTypes = getCompatibleSpotTypes(vehicleSize);

    // Search through floors
    for (const floor of floors) {
      if (!floor.isOperational()) {
        continue; // Skip non-operational floors
      }

      // Find available spots on this floor (ordered by preference)
      const availableSpots = floor.findAvailableSpots(compatibleSpotTypes);

      if (availableSpots.length > 0) {
        // Return the first available spot (which is the smallest suitable one)
        return availableSpots[0];
      }
    }

    // No available spot found
    return null;
  }

  /**
   * Find available spots of a specific type
   */
  findSpotsByType(floors: ParkingFloor[], spotType: ParkingSpotType): ParkingSpot[] {
    const spots: ParkingSpot[] = [];

    for (const floor of floors) {
      if (!floor.isOperational()) {
        continue;
      }

      const floorSpots = floor.findAvailableSpots([spotType]);
      spots.push(...floorSpots);
    }

    return spots;
  }

  /**
   * Get total availability count across all floors
   */
  getTotalAvailability(floors: ParkingFloor[]): number {
    let total = 0;
    for (const floor of floors) {
      if (floor.isOperational()) {
        total += floor.getAvailableCount();
      }
    }
    return total;
  }

  /**
   * Get availability breakdown by spot type
   */
  getAvailabilityByType(floors: ParkingFloor[]): Map<ParkingSpotType, { total: number; available: number }> {
    const result = new Map<ParkingSpotType, { total: number; available: number }>();

    // Initialize counters
    for (const spotType of Object.values(ParkingSpotType)) {
      result.set(spotType, { total: 0, available: 0 });
    }

    // Aggregate from all floors
    for (const floor of floors) {
      if (!floor.isOperational()) {
        continue;
      }

      const floorAvailability = floor.getAvailabilityByType();
      for (const [spotType, stats] of floorAvailability.entries()) {
        const current = result.get(spotType)!;
        current.total += stats.total;
        current.available += stats.available;
      }
    }

    return result;
  }
}

