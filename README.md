# Smart Parking Lot System - Low-Level Design

## Project Brief

### Objective
Design the low-level architecture for a backend system of a smart parking lot. This system handles vehicle entry and exit management, parking space allocation, and fee calculation.

### Problem Statement
A parking lot in an urban area with multiple floors and numerous parking spots needs a system that:
- Efficiently manages the parking process
- Automatically assigns parking spots based on vehicle size and availability
- Tracks the time each vehicle spends in the parking lot
- Calculates parking fees upon exit

---

## Functional Requirements

1. **Parking Spot Allocation**: Automatically assign available parking spots based on vehicle size (motorcycle, car, bus)
2. **Check-In and Check-Out**: Record entry and exit times of vehicles
3. **Parking Fee Calculation**: Calculate fees based on duration and vehicle type
4. **Real-Time Availability Update**: Update spot availability in real-time

---

## System Architecture

### Design Patterns Used

1. **Singleton Pattern**: ParkingLot instance (single parking lot management)
2. **Strategy Pattern**: Fee calculation strategies (hourly, flat rate, dynamic pricing)
3. **Factory Pattern**: Ticket generation
4. **Observer Pattern**: Real-time availability notifications
5. **Repository Pattern**: Data access abstraction
6. **Thread-Safe Design**: Mutex/Lock for concurrency handling

### Core Components

```
┌─────────────────────────────────────────────────────────────┐
│                       ParkingLot (Singleton)                 │
│  - Manages floors, spots, and overall operations             │
└────────────────────┬────────────────────────────────────────┘
                     │
        ┌────────────┴────────────┐
        │                         │
   ┌────▼─────┐            ┌─────▼────┐
   │  Entry   │            │   Exit   │
   │  Service │            │  Service │
   └────┬─────┘            └─────┬────┘
        │                         │
        │    ┌───────────────┐    │
        └───►│ ParkingFloor  │◄───┘
             │  - Spots[]    │
             └───────┬───────┘
                     │
              ┌──────▼──────┐
              │ ParkingSpot │
              │  - Vehicle  │
              └─────────────┘
```

---

## Database Schema

### Tables

#### 1. parking_lots
```sql
CREATE TABLE parking_lots (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    address VARCHAR(255),
    total_floors INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 2. parking_floors
```sql
CREATE TABLE parking_floors (
    id VARCHAR(50) PRIMARY KEY,
    parking_lot_id VARCHAR(50) NOT NULL,
    floor_number INT NOT NULL,
    total_spots INT NOT NULL,
    is_operational BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (parking_lot_id) REFERENCES parking_lots(id),
    UNIQUE KEY (parking_lot_id, floor_number)
);
```

#### 3. parking_spots
```sql
CREATE TABLE parking_spots (
    id VARCHAR(50) PRIMARY KEY,
    floor_id VARCHAR(50) NOT NULL,
    spot_number VARCHAR(20) NOT NULL,
    spot_type ENUM('COMPACT', 'REGULAR', 'LARGE', 'HANDICAPPED', 'ELECTRIC') NOT NULL,
    is_occupied BOOLEAN DEFAULT FALSE,
    is_available BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (floor_id) REFERENCES parking_floors(id),
    INDEX idx_floor_availability (floor_id, is_occupied, is_available)
);
```

#### 4. vehicles
```sql
CREATE TABLE vehicles (
    license_plate VARCHAR(20) PRIMARY KEY,
    vehicle_type ENUM('MOTORCYCLE', 'CAR', 'SUV', 'BUS', 'TRUCK') NOT NULL,
    owner_name VARCHAR(100),
    owner_phone VARCHAR(20)
);
```

#### 5. parking_tickets
```sql
CREATE TABLE parking_tickets (
    id VARCHAR(50) PRIMARY KEY,
    vehicle_license_plate VARCHAR(20) NOT NULL,
    spot_id VARCHAR(50) NOT NULL,
    entry_time TIMESTAMP NOT NULL,
    exit_time TIMESTAMP NULL,
    fee_amount DECIMAL(10, 2) DEFAULT 0,
    payment_status ENUM('UNPAID', 'PAID') DEFAULT 'UNPAID',
    payment_method VARCHAR(50),
    FOREIGN KEY (vehicle_license_plate) REFERENCES vehicles(license_plate),
    FOREIGN KEY (spot_id) REFERENCES parking_spots(id),
    INDEX idx_active_tickets (payment_status, exit_time)
);
```

#### 6. availability_snapshot
```sql
CREATE TABLE availability_snapshot (
    id INT AUTO_INCREMENT PRIMARY KEY,
    parking_lot_id VARCHAR(50) NOT NULL,
    compact_available INT DEFAULT 0,
    regular_available INT DEFAULT 0,
    large_available INT DEFAULT 0,
    handicapped_available INT DEFAULT 0,
    electric_available INT DEFAULT 0,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parking_lot_id) REFERENCES parking_lots(id)
);
```

---

## Key Algorithms

### 1. Spot Allocation Algorithm

**Strategy**: Best-fit algorithm based on vehicle size

```
Algorithm: findBestAvailableSpot(vehicleType)
1. Determine required spot types based on vehicle size:
   - MOTORCYCLE → [COMPACT, REGULAR, LARGE]
   - CAR → [REGULAR, LARGE]
   - SUV → [LARGE]
   - BUS/TRUCK → [LARGE]

2. For each floor (in order):
   a. Search for smallest suitable available spot
   b. If found, return spot (prevents large spots for small vehicles)
   
3. If no spot found, return null

Time Complexity: O(F * S) where F = floors, S = spots per floor
Space Complexity: O(1)
```

### 2. Fee Calculation

**Base Formula**: `Fee = BaseFee + (HourlyRate × Hours) + VehicleTypeMultiplier`

```
Pricing Structure:
- Motorcycle: $2 base + $1/hour
- Car: $5 base + $2/hour
- SUV: $5 base + $3/hour
- Bus/Truck: $10 base + $5/hour

Additional Rules:
- First 15 minutes free
- Maximum daily cap: $50
- Weekend discount: 10%
```

### 3. Concurrency Handling

**Approach**: Thread-safe operations with mutex locks

```typescript
Lock Granularity:
- Floor-level locks: For spot allocation
- Spot-level locks: For parking/unparking
- Global lock: For availability updates

Critical Sections:
1. Spot allocation (prevent double booking)
2. Check-in/check-out operations
3. Availability counter updates
```

---

## Class Structure

### Entity Classes
- `Vehicle`: Represents a vehicle with type and license plate
- `ParkingSpot`: Individual parking space with type and availability
- `ParkingFloor`: Collection of parking spots
- `ParkingTicket`: Records parking transaction
- `ParkingLot`: Central management system

### Service Classes
- `EntryService`: Handles vehicle entry and ticket generation
- `ExitService`: Handles vehicle exit and fee calculation
- `SpotAllocationService`: Finds and assigns parking spots
- `FeeCalculationService`: Calculates parking fees

### Strategy Classes
- `FeeCalculationStrategy`: Interface for fee calculation
- `HourlyFeeStrategy`: Time-based pricing
- `FlatRateFeeStrategy`: Fixed pricing
- `DynamicPricingStrategy`: Peak/off-peak pricing

---

## API Design (Future Backend Implementation)

```
POST   /api/parking/entry          - Vehicle check-in
POST   /api/parking/exit           - Vehicle check-out
GET    /api/parking/availability   - Get real-time availability
GET    /api/parking/ticket/:id     - Get ticket details
PUT    /api/parking/spots/:id      - Update spot status
GET    /api/parking/floors         - Get all floors info
```

---

## Usage Example

```typescript
// Initialize parking lot
const parkingLot = ParkingLot.getInstance();

// Vehicle enters
const vehicle = new Vehicle("ABC-123", VehicleType.CAR);
const ticket = parkingLot.parkVehicle(vehicle);
console.log(`Ticket: ${ticket.getId()}, Spot: ${ticket.getSpot().getId()}`);

// Check availability
const availability = parkingLot.getAvailability();
console.log(`Available spots: ${availability}`);

// Vehicle exits
const fee = parkingLot.unparkVehicle(ticket);
console.log(`Total fee: $${fee}`);
```

---

## Testing Strategy

1. **Unit Tests**: Individual class methods
2. **Integration Tests**: Service interactions
3. **Concurrency Tests**: Multi-threaded scenarios
4. **Load Tests**: High-volume operations

---

## Future Enhancements

1. **Mobile App Integration**: QR code-based entry/exit
2. **Reservation System**: Pre-book parking spots
3. **Electric Vehicle Charging**: Track charging status
4. **Payment Gateway**: Online payment processing
5. **Analytics Dashboard**: Usage patterns, revenue reports
6. **IoT Integration**: Sensor-based availability detection

---

## Technology Stack

- **Language**: TypeScript/Node.js
- **Database**: PostgreSQL/MySQL
- **Caching**: Redis (for real-time availability)
- **Message Queue**: RabbitMQ (for notifications)
- **Testing**: Jest
- **API**: REST/GraphQL

---

## Running the System

```bash
# Install dependencies
npm install

# Run the demo
npm run demo

# Run tests
npm test

# Run with concurrency test
npm run test:concurrent
```

---

## Contributors

This is a learning project demonstrating low-level design principles for a smart parking lot system.

