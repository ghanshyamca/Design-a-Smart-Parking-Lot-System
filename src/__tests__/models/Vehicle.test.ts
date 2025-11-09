import { Vehicle } from "../../models/Vehicle";
import { VehicleType } from "../../models/VehicleType";

describe("Vehicle", () => {
  describe("constructor", () => {
    it("should create a vehicle with valid parameters", () => {
      const vehicle = new Vehicle("ABC-123", VehicleType.CAR, "John Doe", "555-0101");

      expect(vehicle.getLicensePlate()).toBe("ABC-123");
      expect(vehicle.getVehicleType()).toBe(VehicleType.CAR);
      expect(vehicle.getOwnerName()).toBe("John Doe");
      expect(vehicle.getOwnerPhone()).toBe("555-0101");
    });

    it("should normalize license plate to uppercase", () => {
      const vehicle = new Vehicle("abc-123", VehicleType.CAR);
      expect(vehicle.getLicensePlate()).toBe("ABC-123");
    });

    it("should trim whitespace from license plate", () => {
      const vehicle = new Vehicle("  ABC-123  ", VehicleType.MOTORCYCLE);
      expect(vehicle.getLicensePlate()).toBe("ABC-123");
    });

    it("should throw error for empty license plate", () => {
      expect(() => new Vehicle("", VehicleType.CAR)).toThrow("License plate cannot be empty");
    });

    it("should throw error for whitespace-only license plate", () => {
      expect(() => new Vehicle("   ", VehicleType.CAR)).toThrow("License plate cannot be empty");
    });
  });

  describe("toString", () => {
    it("should return formatted string representation", () => {
      const vehicle = new Vehicle("XYZ-789", VehicleType.MOTORCYCLE);
      expect(vehicle.toString()).toBe("Vehicle(XYZ-789, MOTORCYCLE)");
    });
  });
});

