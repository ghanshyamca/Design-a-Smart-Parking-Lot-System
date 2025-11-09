/**
 * Enum representing different types of vehicles
 */
export enum VehicleType {
  MOTORCYCLE = "MOTORCYCLE",
  CAR = "CAR",
  SUV = "SUV",
  BUS = "BUS",
  TRUCK = "TRUCK",
}

/**
 * Helper function to get vehicle size category
 */
export function getVehicleSize(type: VehicleType): "SMALL" | "MEDIUM" | "LARGE" {
  switch (type) {
    case VehicleType.MOTORCYCLE:
      return "SMALL";
    case VehicleType.CAR:
      return "MEDIUM";
    case VehicleType.SUV:
    case VehicleType.BUS:
    case VehicleType.TRUCK:
      return "LARGE";
  }
}

