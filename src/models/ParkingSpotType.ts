/**
 * Enum representing different types of parking spots
 */
export enum ParkingSpotType {
  COMPACT = "COMPACT",      // For motorcycles, small vehicles
  REGULAR = "REGULAR",      // For regular cars
  LARGE = "LARGE",          // For SUVs, buses, trucks
  HANDICAPPED = "HANDICAPPED", // Accessible parking
  ELECTRIC = "ELECTRIC",    // EV charging spots
}

/**
 * Helper function to determine compatible spot types for a vehicle size
 */
export function getCompatibleSpotTypes(vehicleSize: "SMALL" | "MEDIUM" | "LARGE"): ParkingSpotType[] {
  switch (vehicleSize) {
    case "SMALL":
      // Small vehicles can park in compact, regular, or large spots
      return [ParkingSpotType.COMPACT, ParkingSpotType.REGULAR, ParkingSpotType.LARGE];
    case "MEDIUM":
      // Medium vehicles need regular or large spots
      return [ParkingSpotType.REGULAR, ParkingSpotType.LARGE];
    case "LARGE":
      // Large vehicles need large spots only
      return [ParkingSpotType.LARGE];
  }
}

