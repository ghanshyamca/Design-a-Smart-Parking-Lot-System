# Design Process & Decisions

### Problem Statement
- Design a Smart Parking Lot System

### Steps to Design a LLD

## Stage 1: Requirement Gathering

### Functional Requirements
- **Fully Automated**: Yes
- **Ticket System**: Yes, at entry gate
- **Support Different Types of Vehicles**: Yes
  - Motorcycles, bicycles (2W)
  - Cars, SUVs (4W)
  - Buses, trucks (Large vehicles)
- **Total Capacity**: 100 spots (configurable)
- **Entry and Exit Points**: One entry and one exit point
- **Support for Multiple Floors**: Yes, 4 floors
- **Algorithm to Pick Parking Spot**: Simple best-fit algorithm (no fancy optimization)
- **How Parking Fees are Calculated**:
  - Size of spot
  - Vehicle type
  - Duration of parking
  - Support for different pricing strategies
- **Support for Different Payment Types**: Yes (Cash, Credit Card, etc.)
- **Support for Different Ticket Types**: Digital tickets with unique IDs
- **User Management**: No (not required)
- **Show Availability of Spots**: Yes, real-time availability display
- **Support for Emergency**: No

### Non-Functional Requirements
- **Scalable**: System should scale with more floors/spots
- **Modular**: Clean separation of concerns
- **Low Coupling**: Independent components
- **Thread-Safe**: Handle concurrent operations
- **Maintainable**: Easy to understand and extend

---

## Stage 2: Identifying the Entities of the System

### Core Entities:
- **Vehicle**: Represents vehicles entering the parking lot
- **ParkingSpot**: Individual parking space
- **ParkingSpotType**: Types of spots (Compact, Regular, Large, Handicapped, Electric)
- **ParkingFloor**: Floor containing multiple parking spots
- **ParkingTicket**: Ticket issued to vehicle
- **ParkingLot**: Main system orchestrator
- **VehicleType**: Types of vehicles (Motorcycle, Car, SUV, Bus, Truck)

### Service Components:
- **SpotAllocationService**: Handles spot allocation algorithm
- **FeeCalculationStrategy**: Interface for fee calculation
- **HourlyFeeStrategy**: Time-based fee calculation
- **FlatRateFeeStrategy**: Fixed rate calculation
- **DynamicPricingStrategy**: Peak hour pricing
- **Mutex/LockManager**: Concurrency control
- **PaymentProcessor**: Payment handling (future)

---

## Stage 3: Identifying Relationships Between Entities

### Vehicle
- Standalone entity with license plate and type

### ParkingSpot
- **HAS-A (Weak)** relationship with Vehicle
  - Can have a parked vehicle or be empty
  - Vehicle is removed when parking ends

### ParkingFloor
- **HAS-A (Strong)** relationship with ParkingSpot
  - Floor owns multiple parking spots
  - Floor manages spot availability

### ParkingLot
- **HAS-A (Strong)** relationship with ParkingFloor
  - Parking lot owns multiple floors
- **USES-A** relationship with Vehicle
  - Accepts vehicles for parking
- **USES-A** relationship with ParkingTicket
  - Creates and manages tickets
- **USES-A** relationship with SpotAllocationService
  - Delegates spot finding logic

### ParkingTicket
- **HAS-A (Weak)** relationship with Vehicle
  - References the vehicle that's parked
- **HAS-A (Weak)** relationship with ParkingSpot
  - References assigned parking spot
  - Spot assigned at entry (simplifies availability tracking)
- **HAS-A (Weak)** relationship with ParkingFloor
  - Indirectly through ParkingSpot

### SpotAllocationService
- **USES-A** relationship with ParkingFloor
  - Queries floors for availability
- **USES-A** relationship with Vehicle
  - Determines suitable spot based on vehicle type

### FeeCalculationStrategy (Pattern)
- **USES-A** relationship with ParkingTicket
  - Calculates fee based on ticket information

---

## Stage 4: Attributes and Methods

### Vehicle
**Attributes:**
- `licensePlate: string` (readonly, unique identifier)
- `vehicleType: VehicleType` (readonly)
- `ownerName?: string` (optional)
- `ownerPhone?: string` (optional)

**Methods:**
- `getLicensePlate(): string`
- `getVehicleType(): VehicleType`
- `getOwnerName(): string | undefined`
- `getOwnerPhone(): string | undefined`
- `toString(): string`

---

### ParkingSpot
**Attributes:**
- `id: string` (readonly, unique identifier)
- `spotNumber: string` (readonly, display number like "1-5")
- `spotType: ParkingSpotType` (readonly)
- `floorId: string` (readonly)
- `occupied: boolean` (private)
- `available: boolean` (private, for maintenance)
- `parkedVehicle: Vehicle | null` (private)
- `occupiedSince: Date | null` (private)

**Methods:**
- `parkVehicle(vehicle: Vehicle): boolean`
  - Park a vehicle, return success status
- `removeVehicle(): Vehicle | null`
  - Remove and return parked vehicle
- `isOccupied(): boolean`
- `isAvailable(): boolean`
  - Available if not occupied AND not under maintenance
- `setAvailability(available: boolean): void`
  - Enable/disable for maintenance
- `getParkingDuration(): number`
  - Get duration in milliseconds

---

### ParkingFloor
**Attributes:**
- `id: string` (readonly)
- `floorNumber: number` (readonly)
- `spots: Map<string, ParkingSpot>` (private)
- `operational: boolean` (private)

**Methods:**
- `addSpot(spot: ParkingSpot): void`
- `getSpot(spotId: string): ParkingSpot | undefined`
- `getAllSpots(): ParkingSpot[]`
- `findAvailableSpots(spotTypes: ParkingSpotType[]): ParkingSpot[]`
  - Find available spots of given types (ordered by preference)
- `getAvailabilityByType(): Map<ParkingSpotType, {total, available}>`
  - Get availability breakdown
- `getAvailableCount(): number`
- `getTotalSpots(): number`
- `isOperational(): boolean`
- `setOperational(operational: boolean): void`

---

### ParkingTicket
**Attributes:**
- `id: string` (readonly, format: TKT-{timestamp}-{counter})
- `vehicle: Vehicle` (readonly)
- `spot: ParkingSpot` (readonly)
- `entryTime: Date` (readonly)
- `exitTime: Date | null` (private)
- `feeAmount: number` (private)
- `paymentStatus: PaymentStatus` (private, UNPAID/PAID)
- `paymentMethod: string | null` (private)

**Methods:**
- `getEntryTime(): Date`
- `getExitTime(): Date | null`
- `setExitTime(exitTime: Date): void`
- `getFeeAmount(): number`
- `setFeeAmount(amount: number): void`
- `getParkingDurationInHours(): number`
  - Calculate duration: (exitTime || now) - entryTime
- `getParkingDurationInMinutes(): number`
- `markAsPaid(paymentMethod: string): void`
  - Set payment status to PAID
- `isActive(): boolean`
  - Check if ticket is still active

---

### ParkingLot (Singleton)
**Attributes:**
- `instance: ParkingLot | null` (static, private)
- `id: string` (readonly)
- `name: string` (readonly)
- `address: string` (readonly)
- `floors: Map<string, ParkingFloor>` (private)
- `activeTickets: Map<string, ParkingTicket>` (private)
- `spotAllocationService: SpotAllocationService` (private)
- `feeCalculationStrategy: FeeCalculationStrategy` (private)
- `lockManager: LockManager` (private)
- `ticketCounter: number` (private)

**Methods:**
- `getInstance(id?, name?, address?): ParkingLot` (static)
  - Get singleton instance
- `resetInstance(): void` (static)
  - Reset for testing
- `addFloor(floor: ParkingFloor): void`
- `parkVehicle(vehicle: Vehicle): Promise<ParkingTicket>`
  - Find spot, park vehicle, generate ticket (thread-safe)
  - Algorithm:
    1. Acquire lock
    2. Call spotAllocationService.findAvailableSpot()
    3. Park vehicle in spot
    4. Generate ticket with unique ID
    5. Add to activeTickets
    6. Release lock
- `unparkVehicle(ticketId: string, paymentMethod?: string): Promise<ParkingTicket>`
  - Calculate fee, process payment, free spot (thread-safe)
  - Algorithm:
    1. Acquire lock
    2. Find ticket in activeTickets
    3. Set exit time
    4. Calculate fee using feeCalculationStrategy
    5. Mark as paid
    6. Remove vehicle from spot
    7. Remove from activeTickets
    8. Release lock
- `getAvailability(): Map<ParkingSpotType, {total, available}>`
  - Get real-time availability by spot type
- `getTotalAvailableSpots(): number`
- `getTotalSpots(): number`
- `isFull(): boolean`
- `setFeeCalculationStrategy(strategy: FeeCalculationStrategy): void`
- `displayStatus(): void`
  - Print current status (for demo)

---

### SpotAllocationService
**Methods:**
- `findAvailableSpot(floors: ParkingFloor[], vehicle: Vehicle): ParkingSpot | null`
  - **Algorithm**:
    1. Determine vehicle size: `getVehicleSize(vehicle.getVehicleType())`
    2. Get compatible spot types: `getCompatibleSpotTypes(vehicleSize)`
       - SMALL (Motorcycle) → [COMPACT, REGULAR, LARGE]
       - MEDIUM (Car) → [REGULAR, LARGE]
       - LARGE (SUV/Bus/Truck) → [LARGE]
    3. For each floor (in order):
       - Skip if not operational
       - Find available spots of compatible types (smallest first)
       - Return first available spot
    4. Return null if no spot found
- `getTotalAvailability(floors: ParkingFloor[]): number`
- `getAvailabilityByType(floors: ParkingFloor[]): Map<...>`

---

### FeeCalculationStrategy (Interface)
**Methods:**
- `calculateFee(ticket: ParkingTicket): number`
- `getStrategyName(): string`

---

### HourlyFeeStrategy (Implements FeeCalculationStrategy)
**Methods:**
- `calculateFee(ticket: ParkingTicket): number`
  - **Algorithm**:
    1. Get duration in minutes
    2. If <= 15 minutes, return 0 (free)
    3. Get base fee and hourly rate by vehicle type:
       - Motorcycle: $2 + $1/hour
       - Car: $5 + $2/hour
       - SUV: $5 + $3/hour
       - Bus/Truck: $10 + $5/hour
    4. Calculate billable hours (round up)
    5. Calculate fee = baseFee + (hourlyRate × hours)
    6. Apply weekend discount (10%) if applicable
    7. Apply daily cap ($50)
    8. Return fee

---

### Mutex (Concurrency Control)
**Attributes:**
- `locked: boolean` (private)
- `waitQueue: (() => void)[]` (private)

**Methods:**
- `acquire(): Promise<void>`
  - Acquire lock (wait if locked)
- `release(): void`
  - Release lock, notify next in queue
- `runExclusive<T>(fn: () => Promise<T>): Promise<T>`
  - Execute function with lock held

---

## Stage 5: Algorithm Details

### Parking Spot Allocation Algorithm (Best-Fit)

```
Input: floors: ParkingFloor[], vehicle: Vehicle
Output: ParkingSpot | null

1. vehicleSize = getVehicleSize(vehicle.type)
   // MOTORCYCLE → SMALL
   // CAR → MEDIUM
   // SUV/BUS/TRUCK → LARGE

2. compatibleSpots = getCompatibleSpotTypes(vehicleSize)
   // Returns array ordered smallest to largest
   // SMALL → [COMPACT, REGULAR, LARGE]
   // MEDIUM → [REGULAR, LARGE]
   // LARGE → [LARGE]

3. FOR each floor in floors:
     IF floor.isOperational():
       availableSpots = floor.findAvailableSpots(compatibleSpots)
       IF availableSpots is not empty:
         RETURN availableSpots[0]  // First = smallest suitable

4. RETURN null  // No spot available
```

**Time Complexity**: O(F × S) where F = number of floors, S = spots per floor
**Space Complexity**: O(1) (excluding input)

**Optimization Strategy**:
- Searches floors sequentially (could add floor selection strategy)
- Returns first suitable spot (prevents waste of large spots)
- Simple and predictable behavior

---

### Display Panel / Availability Tracking

**Approach**: On-demand calculation (not cached)

**How to Refresh Display Panel**:
- **Approach 1 (Not Used)**: Poll all floors and count empty spots
  - Compute intensive
  - Simple but slow
  
- **Approach 2 (Implemented)**: Calculate on demand when requested
  - Iterate through floors and aggregate availability
  - Always accurate
  - Fast enough for typical queries
  
- **Approach 3 (Future)**: Maintain HashMap at ParkingLot level
  - Track counts by spot type:
    ```
    {
      COMPACT: 15,
      REGULAR: 30,
      LARGE: 10
    }
    ```
  - Update on parkVehicle/unparkVehicle:
    - Decrease count by 1 when parking
    - Increase count by 1 when exiting
  - O(1) lookup
  - Requires careful synchronization

---

## Stage 6: Concurrency Handling

### Critical Sections:
1. **parkVehicle operation**:
   - Find spot + Park vehicle + Create ticket
   - Must be atomic to prevent double-booking

2. **unparkVehicle operation**:
   - Calculate fee + Remove vehicle + Update ticket
   - Must be atomic for consistency

### Locking Strategy:
- **Global lock** for parking operations
  - Simple, guarantees correctness
  - Lower concurrency but acceptable for typical load
  
### Lock Implementation:
```typescript
async parkVehicle(vehicle: Vehicle): Promise<ParkingTicket> {
  return this.lockManager.withLock("parking-operation", async () => {
    // Critical section: find spot, park, create ticket
  });
}
```

---

## Stage 7: Design Patterns Applied

### 1. Singleton Pattern

- **Where**: ParkingLot class
- **Why**: Only one parking lot instance should exist
- **How**: Static getInstance() method with private constructor

### 2. Strategy Pattern
- **Where**: Fee calculation
- **Why**: Multiple pricing strategies, runtime switching
- **How**: FeeCalculationStrategy interface with multiple implementations

### 3. Factory Pattern (Implicit)
- **Where**: Ticket generation
- **Why**: Complex ticket creation logic
- **How**: generateTicketId() method

### 4. Lock Pattern
- **Where**: Concurrency control
- **Why**: Thread-safe operations
- **How**: Mutex class with acquire/release

---

## Stage 8: Edge Cases & Extensions

### Edge Cases Handled:
1. **Parking lot full**: Throw error "No available parking spot"
2. **Invalid ticket**: Throw error "Ticket not found"
3. **Empty license plate**: Throw error in Vehicle constructor
4. **Disable occupied spot**: Throw error, cannot disable
5. **Double parking**: Check occupation before parking
6. **Concurrent operations**: Mutex prevents race conditions
7. **Free parking period**: First 15 minutes free
8. **Daily fee cap**: Maximum $50 per day

### Future Extensions:
1. **Reservation System**: 
   - Add reservedUntil timestamp to ParkingSpot
   - Check reservations before allocation

2. **Multiple Entry/Exit Points**:
   - Add EntryPanel and ExitPanel classes
   - Track which panel was used

3. **Dynamic Pricing**:
   - Already implemented (DynamicPricingStrategy)
   - Can extend with demand-based pricing

4. **Monthly Pass**:
   - Add PassType enum to ParkingTicket
   - Skip fee calculation for pass holders

5. **Display Panel**:
   - Add DisplayPanel class
   - Subscribe to availability changes (Observer pattern)

6. **Payment Processing**:
   - Add PaymentProcessor service
   - Integrate payment gateway

7. **Analytics**:
   - Track historical data
   - Generate revenue reports
   - Occupancy patterns

---

## Stage 9: Draw Class Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    ParkingLot (Singleton)                       │
│  - id, name, address                                            │
│  - floors: Map<string, ParkingFloor>                           │
│  - activeTickets: Map<string, ParkingTicket>                   │
│  + parkVehicle(vehicle): Promise<ParkingTicket>                │
│  + unparkVehicle(ticketId, paymentMethod): Promise<Ticket>     │
│  + getAvailability(): Map<...>                                 │
└────────────┬────────────────────────────────┬──────────────────┘
             │ HAS-A (Strong)                 │ USES-A
             │                                │
    ┌────────▼────────┐             ┌────────▼─────────┐
    │  ParkingFloor   │             │ SpotAllocation   │
    │  - floorNumber  │             │     Service      │
    │  - spots: Map   │             │                  │
    │  + addSpot()    │             │ + findAvailable  │
    │  + findSpots()  │             │     Spot()       │
    └────────┬────────┘             └──────────────────┘
             │ HAS-A (Strong)
             │
    ┌────────▼────────┐
    │  ParkingSpot    │
    │  - spotType     │
    │  - occupied     │
    │  - available    │
    │  + parkVehicle()│
    │  + removeVeh()  │
    └────────┬────────┘
             │ HAS-A (Weak)
             │
    ┌────────▼────────┐
    │     Vehicle     │
    │  - licensePlate │
    │  - vehicleType  │
    └─────────────────┘

┌──────────────────────┐         ┌────────────────────────┐
│   ParkingTicket      │────────▶│  FeeCalculationStrat   │
│  - vehicle           │ USES-A  │  + calculateFee()      │
│  - spot              │         └────────────────────────┘
│  - entryTime         │                   △
│  - exitTime          │                   │ implements
│  - feeAmount         │         ┌─────────┴──────────┬───────────┐
│  + getDuration()     │         │                    │           │
└──────────────────────┘   HourlyFee          FlatRateFee   DynamicFee
                           Strategy           Strategy      Strategy
```

---

## Stage 10: Scale the Design & Non-Functional Requirements

### Scalability Considerations:

#### 1. Horizontal Scaling
- **Multiple Parking Lots**: Each as separate instance with unique ID
- **Distributed System**: Use message queue for inter-lot communication
- **Database Sharding**: Partition by parking lot ID

#### 2. Caching Strategy
- **Redis Cache** for availability counts
- **Cache Invalidation** on park/unpark operations
- **TTL**: Short (5-10 seconds) for real-time accuracy

#### 3. Performance Optimization
- **Index Optimization**: Composite indexes on frequently queried columns
- **Connection Pooling**: Database connection management
- **Async Processing**: Non-critical operations (analytics, notifications)

#### 4. Monitoring & Observability
- **Metrics**: Occupancy rate, average parking duration, revenue
- **Logging**: Structured logs with correlation IDs
- **Alerts**: Full capacity, system errors, payment failures

###5. High Availability
- **Load Balancer**: Distribute traffic across instances
- **Failover**: Standby database replicas
- **Backup**: Regular automated backups

---

## Summary

This design follows the standard LLD process:
1. ✅ Gathered comprehensive requirements (functional + non-functional)
2. ✅ Identified all core entities and services
3. ✅ Defined relationships (HAS-A, USES-A, IS-A)
4. ✅ Specified attributes and methods for each class
5. ✅ Detailed key algorithms (allocation, fee calculation)
6. ✅ Applied appropriate design patterns
7. ✅ Handled concurrency and edge cases
8. ✅ Planned for scalability and extensions

**Design Principles**:
- **Modularity**: Clear separation of concerns
- **Scalability**: Easy to add floors, spots, strategies
- **Low Coupling**: Independent components
- **High Cohesion**: Related functionality grouped together
- **Thread Safety**: Mutex-based synchronization
- **Extensibility**: Strategy pattern for algorithms

