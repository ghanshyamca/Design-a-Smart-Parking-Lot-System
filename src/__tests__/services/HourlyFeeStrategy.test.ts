import { HourlyFeeStrategy } from "../../services/HourlyFeeStrategy";
import { ParkingTicket } from "../../models/ParkingTicket";
import { Vehicle } from "../../models/Vehicle";
import { VehicleType } from "../../models/VehicleType";
import { ParkingSpot } from "../../models/ParkingSpot";
import { ParkingSpotType } from "../../models/ParkingSpotType";

describe("HourlyFeeStrategy", () => {
  let strategy: HourlyFeeStrategy;
  let spot: ParkingSpot;

  beforeEach(() => {
    strategy = new HourlyFeeStrategy();
    spot = new ParkingSpot("SPOT-001", "1-1", ParkingSpotType.REGULAR, "FLOOR-1");
  });

  describe("calculateFee", () => {
    it("should return 0 for parking less than 15 minutes", () => {
      const vehicle = new Vehicle("ABC-123", VehicleType.CAR);
      const ticket = new ParkingTicket("TKT-001", vehicle, spot, new Date(Date.now() - 10 * 60 * 1000));

      const fee = strategy.calculateFee(ticket);

      expect(fee).toBe(0);
    });

    it("should calculate fee correctly for motorcycle", () => {
      const vehicle = new Vehicle("BIKE-001", VehicleType.MOTORCYCLE);
      const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
      const ticket = new ParkingTicket("TKT-001", vehicle, spot, twoHoursAgo);

      const fee = strategy.calculateFee(ticket);

      // $2 base + $1/hour * 2 hours = $4
      expect(fee).toBe(4);
    });

    it("should calculate fee correctly for car", () => {
      const vehicle = new Vehicle("CAR-001", VehicleType.CAR);
      const threeHoursAgo = new Date(Date.now() - 3 * 60 * 60 * 1000);
      const ticket = new ParkingTicket("TKT-001", vehicle, spot, threeHoursAgo);

      const fee = strategy.calculateFee(ticket);

      // $5 base + $2/hour * 3 hours = $11
      expect(fee).toBe(11);
    });

    it("should apply maximum daily cap", () => {
      const vehicle = new Vehicle("CAR-001", VehicleType.BUS);
      const twentyHoursAgo = new Date(Date.now() - 20 * 60 * 60 * 1000);
      const ticket = new ParkingTicket("TKT-001", vehicle, spot, twentyHoursAgo);

      const fee = strategy.calculateFee(ticket);

      // Should be capped at $50
      expect(fee).toBe(50);
    });

    it("should apply weekend discount", () => {
      const vehicle = new Vehicle("CAR-001", VehicleType.CAR);
      
      // Create a date that's definitely a weekend (Sunday)
      const lastSunday = new Date();
      lastSunday.setDate(lastSunday.getDate() - (lastSunday.getDay() || 7));
      lastSunday.setHours(lastSunday.getHours() - 2);
      
      const ticket = new ParkingTicket("TKT-001", vehicle, spot, lastSunday);

      const fee = strategy.calculateFee(ticket);

      // $5 base + $2/hour * 2 hours = $9, with 10% discount = $8.10
      expect(fee).toBeCloseTo(8.1, 2);
    });
  });
});

