import { ParkingSpot } from "../../models/ParkingSpot";
import { ParkingSpotType } from "../../models/ParkingSpotType";
import { Vehicle } from "../../models/Vehicle";
import { VehicleType } from "../../models/VehicleType";

describe("ParkingSpot", () => {
  let spot: ParkingSpot;
  let vehicle: Vehicle;

  beforeEach(() => {
    spot = new ParkingSpot("SPOT-001", "1-1", ParkingSpotType.REGULAR, "FLOOR-1");
    vehicle = new Vehicle("ABC-123", VehicleType.CAR);
  });

  describe("initial state", () => {
    it("should initialize as available and unoccupied", () => {
      expect(spot.isAvailable()).toBe(true);
      expect(spot.isOccupied()).toBe(false);
      expect(spot.getParkedVehicle()).toBeNull();
    });
  });

  describe("parkVehicle", () => {
    it("should successfully park a vehicle", () => {
      const result = spot.parkVehicle(vehicle);

      expect(result).toBe(true);
      expect(spot.isOccupied()).toBe(true);
      expect(spot.getParkedVehicle()).toBe(vehicle);
      expect(spot.getOccupiedSince()).toBeInstanceOf(Date);
    });

    it("should fail to park when spot is already occupied", () => {
      spot.parkVehicle(vehicle);
      const secondVehicle = new Vehicle("XYZ-789", VehicleType.CAR);

      const result = spot.parkVehicle(secondVehicle);

      expect(result).toBe(false);
      expect(spot.getParkedVehicle()).toBe(vehicle);
    });

    it("should fail to park when spot is not available (maintenance)", () => {
      spot.setAvailability(false);

      const result = spot.parkVehicle(vehicle);

      expect(result).toBe(false);
      expect(spot.isOccupied()).toBe(false);
    });
  });

  describe("removeVehicle", () => {
    it("should successfully remove a parked vehicle", () => {
      spot.parkVehicle(vehicle);

      const removed = spot.removeVehicle();

      expect(removed).toBe(vehicle);
      expect(spot.isOccupied()).toBe(false);
      expect(spot.getParkedVehicle()).toBeNull();
      expect(spot.getOccupiedSince()).toBeNull();
    });

    it("should return null when removing from empty spot", () => {
      const removed = spot.removeVehicle();

      expect(removed).toBeNull();
    });
  });

  describe("setAvailability", () => {
    it("should disable availability when spot is empty", () => {
      spot.setAvailability(false);
      expect(spot.isAvailable()).toBe(false);
    });

    it("should enable availability", () => {
      spot.setAvailability(false);
      spot.setAvailability(true);
      expect(spot.isAvailable()).toBe(true);
    });

    it("should throw error when disabling occupied spot", () => {
      spot.parkVehicle(vehicle);

      expect(() => spot.setAvailability(false)).toThrow(
        "Cannot disable spot SPOT-001 while occupied"
      );
    });
  });

  describe("getParkingDuration", () => {
    it("should return 0 for empty spot", () => {
      expect(spot.getParkingDuration()).toBe(0);
    });

    it("should return positive duration for occupied spot", async () => {
      spot.parkVehicle(vehicle);
      
      // Wait a bit
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const duration = spot.getParkingDuration();
      expect(duration).toBeGreaterThan(0);
    });
  });
});

