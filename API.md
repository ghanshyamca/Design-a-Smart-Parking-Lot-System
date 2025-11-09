# API Reference

## Core Classes

### ParkingLot

Main orchestrator for the parking lot system.

#### Methods

##### `getInstance(id?, name?, address?): ParkingLot`
Get singleton instance of ParkingLot.

**Parameters:**
- `id` (string, optional): Unique identifier for the parking lot
- `name` (string, optional): Name of the parking lot
- `address` (string, optional): Physical address

**Returns:** ParkingLot instance

**Example:**
```typescript
const parkingLot = ParkingLot.getInstance(
  "PL-001",
  "Downtown Parking",
  "123 Main St"
);
```

---

##### `parkVehicle(vehicle): Promise<ParkingTicket>`
Park a vehicle in the parking lot.

**Parameters:**
- `vehicle` (Vehicle): Vehicle to park

**Returns:** Promise<ParkingTicket> - Parking ticket with spot assignment

**Throws:**
- Error if no available spot found
- Error if parking fails

**Example:**
```typescript
const vehicle = new Vehicle("ABC-123", VehicleType.CAR);
const ticket = await parkingLot.parkVehicle(vehicle);
```

---

##### `unparkVehicle(ticketId, paymentMethod?): Promise<ParkingTicket>`
Check out a vehicle and process payment.

**Parameters:**
- `ticketId` (string): Ticket ID
- `paymentMethod` (string, optional): Payment method (default: "CASH")

**Returns:** Promise<ParkingTicket> - Completed ticket with fee

**Throws:**
- Error if ticket not found
- Error if ticket is not active

**Example:**
```typescript
const ticket = await parkingLot.unparkVehicle("TKT-001", "CREDIT_CARD");
console.log(`Fee: $${ticket.getFeeAmount()}`);
```

---

##### `getAvailability(): Map<ParkingSpotType, {total, available}>`
Get real-time availability by spot type.

**Returns:** Map of spot types to availability stats

**Example:**
```typescript
const availability = parkingLot.getAvailability();
for (const [type, stats] of availability) {
  console.log(`${type}: ${stats.available}/${stats.total}`);
}
```

---

##### `getTotalAvailableSpots(): number`
Get total number of available spots.

**Returns:** Number of available spots

---

##### `isFull(): boolean`
Check if parking lot is full.

**Returns:** true if no spots available

---

##### `displayStatus(): void`
Print current status to console (for debugging/demo).

---

### Vehicle

Represents a vehicle in the system.

#### Constructor

```typescript
new Vehicle(
  licensePlate: string,
  vehicleType: VehicleType,
  ownerName?: string,
  ownerPhone?: string
)
```

**Parameters:**
- `licensePlate` (string): Vehicle license plate (required, will be normalized to uppercase)
- `vehicleType` (VehicleType): Type of vehicle
- `ownerName` (string, optional): Owner's name
- `ownerPhone` (string, optional): Owner's phone

**Throws:** Error if license plate is empty

**Example:**
```typescript
const vehicle = new Vehicle(
  "ABC-123",
  VehicleType.CAR,
  "John Doe",
  "555-0101"
);
```

#### Methods

- `getLicensePlate(): string`
- `getVehicleType(): VehicleType`
- `getOwnerName(): string | undefined`
- `getOwnerPhone(): string | undefined`

---

### ParkingTicket

Represents a parking transaction.

#### Constructor

```typescript
new ParkingTicket(
  id: string,
  vehicle: Vehicle,
  spot: ParkingSpot,
  entryTime?: Date
)
```

#### Methods

##### `getId(): string`
Get ticket ID.

##### `getVehicle(): Vehicle`
Get associated vehicle.

##### `getSpot(): ParkingSpot`
Get assigned parking spot.

##### `getEntryTime(): Date`
Get entry timestamp.

##### `getExitTime(): Date | null`
Get exit timestamp (null if still parked).

##### `getParkingDurationInMinutes(): number`
Get parking duration in minutes.

**Returns:** Duration from entry to now (or exit time if checked out)

##### `getParkingDurationInHours(): number`
Get parking duration in hours (fractional).

##### `getFeeAmount(): number`
Get calculated fee.

##### `getPaymentStatus(): PaymentStatus`
Get payment status (PAID or UNPAID).

##### `isActive(): boolean`
Check if ticket is still active (not checked out).

---

### ParkingSpot

Represents a single parking space.

#### Constructor

```typescript
new ParkingSpot(
  id: string,
  spotNumber: string,
  spotType: ParkingSpotType,
  floorId: string
)
```

#### Methods

##### `parkVehicle(vehicle): boolean`
Park a vehicle in this spot.

**Returns:** true if successful, false otherwise

##### `removeVehicle(): Vehicle | null`
Remove vehicle from spot.

**Returns:** Removed vehicle or null if empty

##### `isAvailable(): boolean`
Check if spot is available (not occupied and not under maintenance).

##### `isOccupied(): boolean`
Check if spot is occupied.

##### `setAvailability(available): void`
Enable/disable spot (for maintenance).

**Throws:** Error if trying to disable occupied spot

---

### ParkingFloor

Represents a floor in the parking lot.

#### Constructor

```typescript
new ParkingFloor(id: string, floorNumber: number)
```

#### Methods

##### `addSpot(spot): void`
Add a parking spot to this floor.

##### `getAvailableCount(): number`
Get number of available spots on this floor.

##### `getAvailabilityByType(): Map<ParkingSpotType, {total, available}>`
Get availability breakdown by spot type.

##### `findAvailableSpots(spotTypes): ParkingSpot[]`
Find available spots of specified types.

---

## Services

### FeeCalculationStrategy (Interface)

Interface for fee calculation strategies.

#### Methods

##### `calculateFee(ticket): number`
Calculate parking fee for a ticket.

**Returns:** Fee amount in dollars

### HourlyFeeStrategy

Hourly rate-based fee calculation.

**Pricing:**
- First 15 minutes: FREE
- Motorcycle: $2 base + $1/hour
- Car: $5 base + $2/hour
- SUV: $5 base + $3/hour
- Bus/Truck: $10 base + $5/hour
- Weekend discount: 10%
- Maximum daily cap: $50

### FlatRateFeeStrategy

Fixed fee per vehicle type.

**Pricing:**
- Motorcycle: $5
- Car: $10
- SUV: $15
- Bus/Truck: $25

### DynamicPricingStrategy

Peak hour-based pricing.

**Features:**
- 1.5x multiplier during peak hours (8 AM - 6 PM)
- Base + hourly rate otherwise

---

## Enums

### VehicleType

```typescript
enum VehicleType {
  MOTORCYCLE = "MOTORCYCLE",
  CAR = "CAR",
  SUV = "SUV",
  BUS = "BUS",
  TRUCK = "TRUCK"
}
```

### ParkingSpotType

```typescript
enum ParkingSpotType {
  COMPACT = "COMPACT",       // Small vehicles
  REGULAR = "REGULAR",       // Regular cars
  LARGE = "LARGE",           // Large vehicles
  HANDICAPPED = "HANDICAPPED", // Accessible
  ELECTRIC = "ELECTRIC"      // EV charging
}
```

### PaymentStatus

```typescript
enum PaymentStatus {
  UNPAID = "UNPAID",
  PAID = "PAID"
}
```

---

## Helper Functions

### `getVehicleSize(type: VehicleType): "SMALL" | "MEDIUM" | "LARGE"`

Get size category for a vehicle type.

### `getCompatibleSpotTypes(size): ParkingSpotType[]`

Get compatible spot types for a vehicle size (ordered smallest to largest).

---

## Error Handling

### Common Exceptions

#### "License plate cannot be empty"
Thrown when creating a Vehicle with empty license plate.

#### "No available parking spot for vehicle {plate}"
Thrown when parking lot is full or no suitable spot available.

#### "Ticket {id} not found"
Thrown when checking out with invalid ticket ID.

#### "Cannot disable spot {id} while occupied"
Thrown when trying to put occupied spot under maintenance.

---

## Usage Examples

### Complete Flow

```typescript
import { ParkingLot } from "./core/ParkingLot";
import { Vehicle } from "./models/Vehicle";
import { VehicleType } from "./models/VehicleType";
import { HourlyFeeStrategy } from "./services/HourlyFeeStrategy";

// Initialize
const parkingLot = ParkingLot.getInstance("PL-001", "My Lot", "Address");

// Set pricing strategy
parkingLot.setFeeCalculationStrategy(new HourlyFeeStrategy());

// Park vehicle
const vehicle = new Vehicle("ABC-123", VehicleType.CAR);
const ticket = await parkingLot.parkVehicle(vehicle);

// Check status
console.log(`Available: ${parkingLot.getTotalAvailableSpots()}`);
console.log(`Duration: ${ticket.getParkingDurationInMinutes()} mins`);

// Checkout
const completedTicket = await parkingLot.unparkVehicle(
  ticket.getId(),
  "CREDIT_CARD"
);
console.log(`Fee: $${completedTicket.getFeeAmount()}`);
```

### Concurrent Operations

```typescript
const vehicles = [
  new Vehicle("CAR-1", VehicleType.CAR),
  new Vehicle("CAR-2", VehicleType.CAR),
  new Vehicle("CAR-3", VehicleType.CAR),
];

// Park all concurrently
const tickets = await Promise.all(
  vehicles.map(v => parkingLot.parkVehicle(v))
);
```

