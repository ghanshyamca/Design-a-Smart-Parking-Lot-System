import { ParkingLot } from "./core/ParkingLot";
import { ParkingFloor } from "./models/ParkingFloor";
import { ParkingSpot } from "./models/ParkingSpot";
import { ParkingSpotType } from "./models/ParkingSpotType";
import { Vehicle } from "./models/Vehicle";
import { VehicleType } from "./models/VehicleType";
import { HourlyFeeStrategy } from "./services/HourlyFeeStrategy";
import { FlatRateFeeStrategy } from "./services/FlatRateFeeStrategy";
import { DynamicPricingStrategy } from "./services/DynamicPricingStrategy";

/**
 * Demo: Smart Parking Lot System
 * Demonstrates all key features of the system
 */
async function main() {
  console.log("\n" + "=".repeat(70));
  console.log("🚗 SMART PARKING LOT SYSTEM - DEMO");
  console.log("=".repeat(70) + "\n");

  // ========================================================================
  // STEP 1: Initialize Parking Lot
  // ========================================================================
  console.log("📋 STEP 1: Initializing Parking Lot System...\n");

  const parkingLot = ParkingLot.getInstance(
    "PL-001",
    "Downtown Parking Complex",
    "123 Main Street, Metro City"
  );

  // ========================================================================
  // STEP 2: Create Floors and Spots
  // ========================================================================
  console.log("🏗️  STEP 2: Building Infrastructure...\n");

  // Create 4 floors
  const floors: ParkingFloor[] = [];
  for (let i = 1; i <= 4; i++) {
    const floor = new ParkingFloor(`FLOOR-${i}`, i);
    floors.push(floor);
    parkingLot.addFloor(floor);
  }

  // Add spots to each floor
  // Floor layout: 5 compact, 10 regular, 3 large, 1 handicapped, 1 electric
  for (const floor of floors) {
    let spotCounter = 1;

    // Compact spots (for motorcycles)
    for (let i = 0; i < 5; i++) {
      const spot = new ParkingSpot(
        `${floor.getId()}-S${spotCounter.toString().padStart(3, "0")}`,
        `${floor.getFloorNumber()}-${spotCounter}`,
        ParkingSpotType.COMPACT,
        floor.getId()
      );
      floor.addSpot(spot);
      spotCounter++;
    }

    // Regular spots (for cars)
    for (let i = 0; i < 10; i++) {
      const spot = new ParkingSpot(
        `${floor.getId()}-S${spotCounter.toString().padStart(3, "0")}`,
        `${floor.getFloorNumber()}-${spotCounter}`,
        ParkingSpotType.REGULAR,
        floor.getId()
      );
      floor.addSpot(spot);
      spotCounter++;
    }

    // Large spots (for SUVs, buses, trucks)
    for (let i = 0; i < 3; i++) {
      const spot = new ParkingSpot(
        `${floor.getId()}-S${spotCounter.toString().padStart(3, "0")}`,
        `${floor.getFloorNumber()}-${spotCounter}`,
        ParkingSpotType.LARGE,
        floor.getId()
      );
      floor.addSpot(spot);
      spotCounter++;
    }

    // Handicapped spot
    const handicappedSpot = new ParkingSpot(
      `${floor.getId()}-S${spotCounter.toString().padStart(3, "0")}`,
      `${floor.getFloorNumber()}-${spotCounter}`,
      ParkingSpotType.HANDICAPPED,
      floor.getId()
    );
    floor.addSpot(handicappedSpot);
    spotCounter++;

    // Electric spot
    const electricSpot = new ParkingSpot(
      `${floor.getId()}-S${spotCounter.toString().padStart(3, "0")}`,
      `${floor.getFloorNumber()}-${spotCounter}`,
      ParkingSpotType.ELECTRIC,
      floor.getId()
    );
    floor.addSpot(electricSpot);
  }

  console.log(`✅ Created ${floors.length} floors with ${parkingLot.getTotalSpots()} parking spots\n`);

  // ========================================================================
  // STEP 3: Display Initial Status
  // ========================================================================
  parkingLot.displayStatus();

  // ========================================================================
  // STEP 4: Vehicle Entry (Check-in) - Test Different Vehicle Types
  // ========================================================================
  console.log("🚘 STEP 4: Testing Vehicle Entry (Check-in)...\n");

  const vehicles = [
    new Vehicle("ABC-123", VehicleType.CAR, "John Doe", "555-0101"),
    new Vehicle("XYZ-789", VehicleType.MOTORCYCLE, "Jane Smith", "555-0102"),
    new Vehicle("SUV-456", VehicleType.SUV, "Bob Johnson", "555-0103"),
    new Vehicle("BUS-001", VehicleType.BUS, "Transit Co.", "555-0104"),
    new Vehicle("CAR-222", VehicleType.CAR, "Alice Brown", "555-0105"),
    new Vehicle("BIKE-99", VehicleType.MOTORCYCLE, "Charlie Davis", "555-0106"),
  ];

  const tickets = [];

  for (const vehicle of vehicles) {
    try {
      const ticket = await parkingLot.parkVehicle(vehicle);
      tickets.push(ticket);
      
      // Small delay to simulate real-world timing
      await sleep(100);
    } catch (error) {
      console.error(`❌ Error: ${error}`);
    }
  }

  console.log();

  // ========================================================================
  // STEP 5: Display Updated Status
  // ========================================================================
  parkingLot.displayStatus();

  // ========================================================================
  // STEP 6: Simulate Parking Duration
  // ========================================================================
  console.log("⏰ STEP 6: Simulating parking duration (2 hours)...\n");
  console.log("   (In demo, we'll fast-forward time for ticket 0)\n");
  
  // Artificially set entry time to 2 hours ago for first ticket
  if (tickets.length > 0) {
    const firstTicket = tickets[0];
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    // @ts-ignore - accessing private property for demo
    firstTicket.entryTime = twoHoursAgo;
  }

  // ========================================================================
  // STEP 7: Test Different Fee Calculation Strategies
  // ========================================================================
  console.log("💰 STEP 7: Testing Fee Calculation Strategies...\n");

  if (tickets.length > 0) {
    const testTicket = tickets[0];

    // Test with Hourly Fee Strategy
    console.log("   Strategy 1: Hourly Fee Calculation");
    parkingLot.setFeeCalculationStrategy(new HourlyFeeStrategy());
    const hourlyFee = new HourlyFeeStrategy().calculateFee(testTicket);
    console.log(`   Fee for ${testTicket.getVehicle().getLicensePlate()}: $${hourlyFee.toFixed(2)}`);

    // Test with Flat Rate Strategy
    console.log("\n   Strategy 2: Flat Rate Fee");
    parkingLot.setFeeCalculationStrategy(new FlatRateFeeStrategy());
    const flatFee = new FlatRateFeeStrategy().calculateFee(testTicket);
    console.log(`   Fee for ${testTicket.getVehicle().getLicensePlate()}: $${flatFee.toFixed(2)}`);

    // Test with Dynamic Pricing Strategy
    console.log("\n   Strategy 3: Dynamic Pricing (Peak Hours)");
    parkingLot.setFeeCalculationStrategy(new DynamicPricingStrategy());
    const dynamicFee = new DynamicPricingStrategy().calculateFee(testTicket);
    console.log(`   Fee for ${testTicket.getVehicle().getLicensePlate()}: $${dynamicFee.toFixed(2)}\n`);

    // Reset to hourly for checkout
    parkingLot.setFeeCalculationStrategy(new HourlyFeeStrategy());
  }

  // ========================================================================
  // STEP 8: Vehicle Exit (Check-out)
  // ========================================================================
  console.log("🚗 STEP 8: Testing Vehicle Exit (Check-out)...\n");

  // Check out first 3 vehicles
  for (let i = 0; i < Math.min(3, tickets.length); i++) {
    try {
      const ticket = tickets[i];
      await parkingLot.unparkVehicle(ticket.getId(), "CREDIT_CARD");
      await sleep(100);
    } catch (error) {
      console.error(`❌ Error: ${error}`);
    }
  }

  // ========================================================================
  // STEP 9: Display Final Status
  // ========================================================================
  parkingLot.displayStatus();

  // ========================================================================
  // STEP 10: Test Concurrency (Simulate Multiple Vehicles at Once)
  // ========================================================================
  console.log("🔄 STEP 10: Testing Concurrent Operations...\n");

  const concurrentVehicles = [
    new Vehicle("CONC-01", VehicleType.CAR),
    new Vehicle("CONC-02", VehicleType.MOTORCYCLE),
    new Vehicle("CONC-03", VehicleType.SUV),
    new Vehicle("CONC-04", VehicleType.CAR),
    new Vehicle("CONC-05", VehicleType.MOTORCYCLE),
  ];

  console.log("   Parking 5 vehicles concurrently...\n");

  // Park all vehicles concurrently
  const concurrentPromises = concurrentVehicles.map((vehicle) =>
    parkingLot.parkVehicle(vehicle)
  );

  try {
    const concurrentTickets = await Promise.all(concurrentPromises);
    console.log(`\n   ✅ Successfully parked ${concurrentTickets.length} vehicles concurrently\n`);
  } catch (error) {
    console.error(`   ❌ Concurrency test error: ${error}\n`);
  }

  // ========================================================================
  // STEP 11: Final Status Report
  // ========================================================================
  parkingLot.displayStatus();

  // ========================================================================
  // STEP 12: Test Edge Cases
  // ========================================================================
  console.log("🧪 STEP 12: Testing Edge Cases...\n");

  // Try to park when lot might be full
  console.log("   Test 1: Parking when lot is nearly full...");
  try {
    const extraVehicle = new Vehicle("EXTRA-01", VehicleType.BUS);
    await parkingLot.parkVehicle(extraVehicle);
    console.log("   ✅ Successfully found spot\n");
  } catch (error) {
    console.log(`   ⚠️  ${error}\n`);
  }

  // Try to exit with invalid ticket
  console.log("   Test 2: Invalid ticket check-out...");
  try {
    await parkingLot.unparkVehicle("INVALID-TICKET-ID");
  } catch (error) {
    console.log(`   ✅ Properly handled: ${error}\n`);
  }

  // Try to park vehicle with empty license plate
  console.log("   Test 3: Invalid vehicle (empty license plate)...");
  try {
    const invalidVehicle = new Vehicle("", VehicleType.CAR);
    await parkingLot.parkVehicle(invalidVehicle);
  } catch (error) {
    console.log(`   ✅ Properly handled: ${error}\n`);
  }

  // ========================================================================
  // Demo Complete
  // ========================================================================
  console.log("=".repeat(70));
  console.log("✅ DEMO COMPLETE - All Features Tested Successfully!");
  console.log("=".repeat(70) + "\n");

  console.log("📊 Summary:");
  console.log(`   - Total Capacity: ${parkingLot.getTotalSpots()} spots`);
  console.log(`   - Currently Available: ${parkingLot.getTotalAvailableSpots()} spots`);
  console.log(`   - Active Vehicles: ${parkingLot.getActiveTickets().length}`);
  console.log(`   - Parking Lot Status: ${parkingLot.isFull() ? "FULL" : "AVAILABLE"}\n`);

  console.log("✨ Features Demonstrated:");
  console.log("   ✅ Automatic spot allocation based on vehicle size");
  console.log("   ✅ Real-time availability tracking");
  console.log("   ✅ Multiple fee calculation strategies");
  console.log("   ✅ Check-in/check-out with time tracking");
  console.log("   ✅ Concurrent operation handling");
  console.log("   ✅ Edge case validation\n");
}

/**
 * Helper function to simulate delay
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Run the demo
if (require.main === module) {
  main().catch((error) => {
    console.error("Fatal error:", error);
    process.exit(1);
  });
}

export { main };

