# Quick Start Guide

## Installation

```bash
# Install dependencies
npm install
```

## Running the Demo

```bash
# Run the interactive demo
npm run demo
```

This will:
- Initialize a parking lot with 4 floors (80 total spots)
- Park various vehicle types (cars, motorcycles, SUVs, buses)
- Demonstrate spot allocation algorithm
- Show different fee calculation strategies
- Test concurrent operations
- Display real-time availability

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

## Building the Project

```bash
# Compile TypeScript to JavaScript
npm run build

# Output will be in the dist/ folder
```

## Project Structure

```
smart-parking-lot-system/
├── src/
│   ├── models/              # Domain entities
│   │   ├── Vehicle.ts
│   │   ├── VehicleType.ts
│   │   ├── ParkingSpot.ts
│   │   ├── ParkingSpotType.ts
│   │   ├── ParkingFloor.ts
│   │   └── ParkingTicket.ts
│   ├── services/            # Business logic
│   │   ├── FeeCalculationStrategy.ts
│   │   ├── HourlyFeeStrategy.ts
│   │   ├── FlatRateFeeStrategy.ts
│   │   ├── DynamicPricingStrategy.ts
│   │   └── SpotAllocationService.ts
│   ├── core/                # Core system
│   │   └── ParkingLot.ts
│   ├── utils/               # Utilities
│   │   └── Mutex.ts
│   ├── __tests__/           # Unit tests
│   └── demo.ts              # Demo application
├── database/
│   └── schema.sql           # Database schema
├── README.md
├── QUICKSTART.md
├── package.json
├── tsconfig.json
└── jest.config.js
```

## Key Features

### 1. Automatic Spot Allocation
The system uses a **best-fit algorithm** to assign the smallest suitable spot to each vehicle:
- Motorcycles → Compact, Regular, or Large spots
- Cars → Regular or Large spots
- SUVs/Buses/Trucks → Large spots only

### 2. Fee Calculation Strategies

#### Hourly Fee Strategy (Default)
- First 15 minutes free
- Base fee + hourly rate by vehicle type
- Weekend discount: 10%
- Maximum daily cap: $50

#### Flat Rate Strategy
- Fixed fee per vehicle type
- No time-based calculation

#### Dynamic Pricing Strategy
- Peak hours multiplier (8 AM - 6 PM)
- Adjusts pricing based on demand

### 3. Concurrency Handling
- Thread-safe operations using mutex locks
- Prevents double-booking of spots
- Handles multiple simultaneous entries/exits

### 4. Real-Time Availability
- Live spot availability tracking
- Breakdown by spot type
- Occupancy rate calculation

## Example Usage

```typescript
import { ParkingLot } from "./core/ParkingLot";
import { Vehicle } from "./models/Vehicle";
import { VehicleType } from "./models/VehicleType";

// Get parking lot instance
const parkingLot = ParkingLot.getInstance("PL-001", "My Parking Lot", "123 Main St");

// Park a vehicle
const vehicle = new Vehicle("ABC-123", VehicleType.CAR);
const ticket = await parkingLot.parkVehicle(vehicle);

console.log(`Parked at: ${ticket.getSpot().getSpotNumber()}`);

// Check availability
console.log(`Available spots: ${parkingLot.getTotalAvailableSpots()}`);

// Checkout
await parkingLot.unparkVehicle(ticket.getId(), "CREDIT_CARD");
```

## Database Setup

The SQL schema is provided in `database/schema.sql`. To set up:

```bash
# MySQL/MariaDB
mysql -u username -p database_name < database/schema.sql

# PostgreSQL (with minor modifications)
psql -U username -d database_name -f database/schema.sql
```

## Design Patterns Used

1. **Singleton Pattern** - ParkingLot instance
2. **Strategy Pattern** - Fee calculation strategies
3. **Template Method** - Common parking operations
4. **Observer Pattern** - Real-time availability updates (future)
5. **Factory Pattern** - Ticket generation

## Performance Considerations

- **Time Complexity**: O(F × S) for spot allocation (F = floors, S = spots/floor)
- **Space Complexity**: O(N) where N = total spots
- **Concurrency**: Lock-based synchronization for thread safety

## Future Enhancements

- [ ] Mobile app integration
- [ ] QR code-based entry/exit
- [ ] Reservation system
- [ ] Payment gateway integration
- [ ] Analytics dashboard
- [ ] IoT sensor integration

## Troubleshooting

### Issue: "No available parking spot"
- Check if parking lot is full: `parkingLot.isFull()`
- Verify floor operational status
- Check spot availability by type

### Issue: TypeScript compilation errors
- Ensure TypeScript is installed: `npm install -g typescript`
- Run `npm install` to install all dependencies
- Check `tsconfig.json` for correct configuration

## License

MIT - This is a learning project for demonstrating low-level design principles.

