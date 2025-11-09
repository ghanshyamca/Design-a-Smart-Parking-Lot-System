import { ParkingFloor } from "../models/ParkingFloor";
import { ParkingSpot } from "../models/ParkingSpot";
import { ParkingSpotType } from "../models/ParkingSpotType";
import { ParkingTicket, PaymentStatus } from "../models/ParkingTicket";
import { Vehicle } from "../models/Vehicle";
import { FeeCalculationStrategy } from "../services/FeeCalculationStrategy";
import { HourlyFeeStrategy } from "../services/HourlyFeeStrategy";
import { SpotAllocationService } from "../services/SpotAllocationService";
import { LockManager } from "../utils/Mutex";

/**
 * Singleton ParkingLot class
 * Main orchestrator for the parking lot system with thread-safe operations
 */
export class ParkingLot {
  private static instance: ParkingLot | null = null;

  private readonly id: string;
  private readonly name: string;
  private readonly address: string;
  private readonly floors: Map<string, ParkingFloor> = new Map();
  private readonly activeTickets: Map<string, ParkingTicket> = new Map();
  
  private readonly spotAllocationService: SpotAllocationService;
  private feeCalculationStrategy: FeeCalculationStrategy;
  private readonly lockManager: LockManager;

  private ticketCounter = 0;

  private constructor(id: string, name: string, address: string) {
    this.id = id;
    this.name = name;
    this.address = address;
    this.spotAllocationService = new SpotAllocationService();
    this.feeCalculationStrategy = new HourlyFeeStrategy(); // Default strategy
    this.lockManager = new LockManager();
  }

  /**
   * Get singleton instance
   */
  static getInstance(id?: string, name?: string, address?: string): ParkingLot {
    if (!ParkingLot.instance) {
      if (!id || !name || !address) {
        throw new Error("First-time initialization requires id, name, and address");
      }
      ParkingLot.instance = new ParkingLot(id, name, address);
    }
    return ParkingLot.instance;
  }

  /**
   * Reset singleton instance (useful for testing)
   */
  static resetInstance(): void {
    ParkingLot.instance = null;
  }

  getId(): string {
    return this.id;
  }

  getName(): string {
    return this.name;
  }

  getAddress(): string {
    return this.address;
  }

  /**
   * Add a parking floor
   */
  addFloor(floor: ParkingFloor): void {
    this.floors.set(floor.getId(), floor);
  }

  /**
   * Get a floor by ID
   */
  getFloor(floorId: string): ParkingFloor | undefined {
    return this.floors.get(floorId);
  }

  /**
   * Get all floors
   */
  getAllFloors(): ParkingFloor[] {
    return Array.from(this.floors.values()).sort((a, b) => a.getFloorNumber() - b.getFloorNumber());
  }

  /**
   * Set fee calculation strategy
   */
  setFeeCalculationStrategy(strategy: FeeCalculationStrategy): void {
    this.feeCalculationStrategy = strategy;
  }

  /**
   * Park a vehicle (check-in)
   * Thread-safe operation with proper locking
   */
  async parkVehicle(vehicle: Vehicle): Promise<ParkingTicket> {
    // Use lock to prevent concurrent access issues
    return this.lockManager.withLock("parking-operation", async () => {
      // Find available spot
      const spot = this.spotAllocationService.findAvailableSpot(this.getAllFloors(), vehicle);

      if (!spot) {
        throw new Error(`No available parking spot for vehicle ${vehicle.getLicensePlate()}`);
      }

      // Park the vehicle
      const parked = spot.parkVehicle(vehicle);
      if (!parked) {
        throw new Error(`Failed to park vehicle ${vehicle.getLicensePlate()} in spot ${spot.getId()}`);
      }

      // Generate ticket
      const ticketId = this.generateTicketId();
      const ticket = new ParkingTicket(ticketId, vehicle, spot);
      this.activeTickets.set(ticketId, ticket);

      console.log(`✅ Vehicle ${vehicle.getLicensePlate()} parked at spot ${spot.getSpotNumber()} on floor ${spot.getFloorId()}`);
      console.log(`   Ticket ID: ${ticketId}`);
      console.log(`   Entry Time: ${ticket.getEntryTime().toLocaleString()}`);

      return ticket;
    });
  }

  /**
   * Unpark a vehicle (check-out)
   * Calculates fee and processes payment
   */
  async unparkVehicle(ticketId: string, paymentMethod: string = "CASH"): Promise<ParkingTicket> {
    return this.lockManager.withLock("parking-operation", async () => {
      // Get ticket
      const ticket = this.activeTickets.get(ticketId);
      if (!ticket) {
        throw new Error(`Ticket ${ticketId} not found`);
      }

      if (!ticket.isActive()) {
        throw new Error(`Ticket ${ticketId} is not active`);
      }

      // Set exit time
      ticket.setExitTime(new Date());

      // Calculate fee
      const fee = this.feeCalculationStrategy.calculateFee(ticket);
      ticket.setFeeAmount(fee);

      // Mark as paid
      ticket.markAsPaid(paymentMethod);

      // Remove vehicle from spot
      const spot = ticket.getSpot();
      spot.removeVehicle();

      // Remove from active tickets
      this.activeTickets.delete(ticketId);

      console.log(`\n💳 Vehicle ${ticket.getVehicle().getLicensePlate()} checked out`);
      console.log(`   Exit Time: ${ticket.getExitTime()?.toLocaleString()}`);
      console.log(`   Duration: ${ticket.getParkingDurationInMinutes()} minutes`);
      console.log(`   Fee: $${fee.toFixed(2)}`);
      console.log(`   Payment Method: ${paymentMethod}`);
      console.log(`   Strategy: ${this.feeCalculationStrategy.getStrategyName()}`);

      return ticket;
    });
  }

  /**
   * Get real-time availability
   */
  getAvailability(): Map<ParkingSpotType, { total: number; available: number }> {
    return this.spotAllocationService.getAvailabilityByType(this.getAllFloors());
  }

  /**
   * Get total available spots
   */
  getTotalAvailableSpots(): number {
    return this.spotAllocationService.getTotalAvailability(this.getAllFloors());
  }

  /**
   * Get total spots
   */
  getTotalSpots(): number {
    let total = 0;
    for (const floor of this.floors.values()) {
      total += floor.getTotalSpots();
    }
    return total;
  }

  /**
   * Check if parking lot is full
   */
  isFull(): boolean {
    return this.getTotalAvailableSpots() === 0;
  }

  /**
   * Get active tickets
   */
  getActiveTickets(): ParkingTicket[] {
    return Array.from(this.activeTickets.values());
  }

  /**
   * Get ticket by ID
   */
  getTicket(ticketId: string): ParkingTicket | undefined {
    return this.activeTickets.get(ticketId);
  }

  /**
   * Display current status
   */
  displayStatus(): void {
    console.log("\n" + "=".repeat(60));
    console.log(`🏢 ${this.name} - Status Report`);
    console.log("=".repeat(60));
    console.log(`Total Capacity: ${this.getTotalSpots()} spots`);
    console.log(`Available: ${this.getTotalAvailableSpots()} spots`);
    console.log(`Occupied: ${this.getTotalSpots() - this.getTotalAvailableSpots()} spots`);
    console.log(`Active Tickets: ${this.activeTickets.size}`);

    console.log("\n📊 Availability by Type:");
    const availability = this.getAvailability();
    for (const [spotType, stats] of availability.entries()) {
      if (stats.total > 0) {
        console.log(`   ${spotType}: ${stats.available}/${stats.total} available`);
      }
    }

    console.log("\n🚗 Active Vehicles:");
    if (this.activeTickets.size === 0) {
      console.log("   None");
    } else {
      for (const ticket of this.activeTickets.values()) {
        const duration = ticket.getParkingDurationInMinutes();
        console.log(`   ${ticket.getVehicle().getLicensePlate()} - ${ticket.getSpot().getSpotNumber()} (${duration} mins)`);
      }
    }

    console.log("=".repeat(60) + "\n");
  }

  /**
   * Generate unique ticket ID
   */
  private generateTicketId(): string {
    this.ticketCounter++;
    const timestamp = Date.now();
    return `TKT-${timestamp}-${this.ticketCounter.toString().padStart(4, "0")}`;
  }
}

