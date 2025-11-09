-- ============================================================================
-- Smart Parking Lot System - Database Schema
-- ============================================================================

-- Drop tables if they exist (for clean setup)
DROP TABLE IF EXISTS availability_snapshot;
DROP TABLE IF EXISTS parking_tickets;
DROP TABLE IF EXISTS vehicles;
DROP TABLE IF EXISTS parking_spots;
DROP TABLE IF EXISTS parking_floors;
DROP TABLE IF EXISTS parking_lots;

-- ============================================================================
-- Table: parking_lots
-- Stores information about parking lot facilities
-- ============================================================================
CREATE TABLE parking_lots (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    address VARCHAR(255),
    total_floors INT NOT NULL DEFAULT 0,
    total_capacity INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT chk_total_floors CHECK (total_floors >= 0),
    CONSTRAINT chk_total_capacity CHECK (total_capacity >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================================
-- Table: parking_floors
-- Represents individual floors within a parking lot
-- ============================================================================
CREATE TABLE parking_floors (
    id VARCHAR(50) PRIMARY KEY,
    parking_lot_id VARCHAR(50) NOT NULL,
    floor_number INT NOT NULL,
    total_spots INT NOT NULL DEFAULT 0,
    is_operational BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (parking_lot_id) REFERENCES parking_lots(id) ON DELETE CASCADE,
    UNIQUE KEY uk_floor_number (parking_lot_id, floor_number),
    INDEX idx_operational (parking_lot_id, is_operational),
    
    CONSTRAINT chk_floor_number CHECK (floor_number >= 0),
    CONSTRAINT chk_total_spots CHECK (total_spots >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================================
-- Table: parking_spots
-- Individual parking spaces within floors
-- ============================================================================
CREATE TABLE parking_spots (
    id VARCHAR(50) PRIMARY KEY,
    floor_id VARCHAR(50) NOT NULL,
    spot_number VARCHAR(20) NOT NULL,
    spot_type ENUM('COMPACT', 'REGULAR', 'LARGE', 'HANDICAPPED', 'ELECTRIC') NOT NULL,
    is_occupied BOOLEAN DEFAULT FALSE,
    is_available BOOLEAN DEFAULT TRUE,
    occupied_since TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (floor_id) REFERENCES parking_floors(id) ON DELETE CASCADE,
    UNIQUE KEY uk_spot_number (floor_id, spot_number),
    INDEX idx_availability (floor_id, is_occupied, is_available, spot_type),
    INDEX idx_occupied_since (occupied_since)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================================
-- Table: vehicles
-- Stores vehicle information
-- ============================================================================
CREATE TABLE vehicles (
    license_plate VARCHAR(20) PRIMARY KEY,
    vehicle_type ENUM('MOTORCYCLE', 'CAR', 'SUV', 'BUS', 'TRUCK') NOT NULL,
    owner_name VARCHAR(100),
    owner_phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_vehicle_type (vehicle_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================================
-- Table: parking_tickets
-- Records parking transactions and billing information
-- ============================================================================
CREATE TABLE parking_tickets (
    id VARCHAR(50) PRIMARY KEY,
    vehicle_license_plate VARCHAR(20) NOT NULL,
    spot_id VARCHAR(50) NOT NULL,
    entry_time TIMESTAMP NOT NULL,
    exit_time TIMESTAMP NULL,
    duration_minutes INT GENERATED ALWAYS AS (
        CASE 
            WHEN exit_time IS NOT NULL 
            THEN TIMESTAMPDIFF(MINUTE, entry_time, exit_time)
            ELSE NULL
        END
    ) STORED,
    fee_amount DECIMAL(10, 2) DEFAULT 0,
    payment_status ENUM('UNPAID', 'PAID') DEFAULT 'UNPAID',
    payment_method VARCHAR(50),
    fee_strategy VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (vehicle_license_plate) REFERENCES vehicles(license_plate),
    FOREIGN KEY (spot_id) REFERENCES parking_spots(id),
    INDEX idx_active_tickets (payment_status, exit_time),
    INDEX idx_entry_time (entry_time),
    INDEX idx_vehicle (vehicle_license_plate),
    
    CONSTRAINT chk_fee_amount CHECK (fee_amount >= 0),
    CONSTRAINT chk_exit_after_entry CHECK (exit_time IS NULL OR exit_time >= entry_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================================
-- Table: availability_snapshot
-- Tracks parking lot availability over time (for analytics)
-- ============================================================================
CREATE TABLE availability_snapshot (
    id INT AUTO_INCREMENT PRIMARY KEY,
    parking_lot_id VARCHAR(50) NOT NULL,
    compact_total INT DEFAULT 0,
    compact_available INT DEFAULT 0,
    regular_total INT DEFAULT 0,
    regular_available INT DEFAULT 0,
    large_total INT DEFAULT 0,
    large_available INT DEFAULT 0,
    handicapped_total INT DEFAULT 0,
    handicapped_available INT DEFAULT 0,
    electric_total INT DEFAULT 0,
    electric_available INT DEFAULT 0,
    snapshot_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (parking_lot_id) REFERENCES parking_lots(id) ON DELETE CASCADE,
    INDEX idx_parking_lot_time (parking_lot_id, snapshot_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================================
-- Views for easier querying
-- ============================================================================

-- View: Current parking lot status
CREATE OR REPLACE VIEW v_parking_lot_status AS
SELECT 
    pl.id AS parking_lot_id,
    pl.name AS parking_lot_name,
    COUNT(DISTINCT pf.id) AS total_floors,
    COUNT(ps.id) AS total_spots,
    SUM(CASE WHEN ps.is_available AND NOT ps.is_occupied THEN 1 ELSE 0 END) AS available_spots,
    SUM(CASE WHEN ps.is_occupied THEN 1 ELSE 0 END) AS occupied_spots,
    ROUND(SUM(CASE WHEN ps.is_occupied THEN 1 ELSE 0 END) * 100.0 / COUNT(ps.id), 2) AS occupancy_rate
FROM parking_lots pl
LEFT JOIN parking_floors pf ON pl.id = pf.parking_lot_id AND pf.is_operational = TRUE
LEFT JOIN parking_spots ps ON pf.id = ps.floor_id
GROUP BY pl.id, pl.name;

-- View: Availability by spot type
CREATE OR REPLACE VIEW v_availability_by_type AS
SELECT 
    ps.floor_id,
    pf.parking_lot_id,
    ps.spot_type,
    COUNT(*) AS total_spots,
    SUM(CASE WHEN ps.is_available AND NOT ps.is_occupied THEN 1 ELSE 0 END) AS available_spots,
    SUM(CASE WHEN ps.is_occupied THEN 1 ELSE 0 END) AS occupied_spots
FROM parking_spots ps
JOIN parking_floors pf ON ps.floor_id = pf.id
WHERE pf.is_operational = TRUE
GROUP BY ps.floor_id, pf.parking_lot_id, ps.spot_type;

-- View: Active tickets
CREATE OR REPLACE VIEW v_active_tickets AS
SELECT 
    pt.id AS ticket_id,
    pt.vehicle_license_plate,
    v.vehicle_type,
    ps.spot_number,
    pf.floor_number,
    pt.entry_time,
    TIMESTAMPDIFF(MINUTE, pt.entry_time, NOW()) AS duration_minutes,
    pt.payment_status
FROM parking_tickets pt
JOIN vehicles v ON pt.vehicle_license_plate = v.license_plate
JOIN parking_spots ps ON pt.spot_id = ps.id
JOIN parking_floors pf ON ps.floor_id = pf.id
WHERE pt.exit_time IS NULL AND pt.payment_status = 'UNPAID';

-- ============================================================================
-- Stored Procedures
-- ============================================================================

DELIMITER //

-- Procedure: Record availability snapshot
CREATE PROCEDURE sp_record_availability_snapshot(IN p_parking_lot_id VARCHAR(50))
BEGIN
    INSERT INTO availability_snapshot (
        parking_lot_id,
        compact_total, compact_available,
        regular_total, regular_available,
        large_total, large_available,
        handicapped_total, handicapped_available,
        electric_total, electric_available
    )
    SELECT 
        p_parking_lot_id,
        SUM(CASE WHEN spot_type = 'COMPACT' THEN 1 ELSE 0 END),
        SUM(CASE WHEN spot_type = 'COMPACT' AND is_available AND NOT is_occupied THEN 1 ELSE 0 END),
        SUM(CASE WHEN spot_type = 'REGULAR' THEN 1 ELSE 0 END),
        SUM(CASE WHEN spot_type = 'REGULAR' AND is_available AND NOT is_occupied THEN 1 ELSE 0 END),
        SUM(CASE WHEN spot_type = 'LARGE' THEN 1 ELSE 0 END),
        SUM(CASE WHEN spot_type = 'LARGE' AND is_available AND NOT is_occupied THEN 1 ELSE 0 END),
        SUM(CASE WHEN spot_type = 'HANDICAPPED' THEN 1 ELSE 0 END),
        SUM(CASE WHEN spot_type = 'HANDICAPPED' AND is_available AND NOT is_occupied THEN 1 ELSE 0 END),
        SUM(CASE WHEN spot_type = 'ELECTRIC' THEN 1 ELSE 0 END),
        SUM(CASE WHEN spot_type = 'ELECTRIC' AND is_available AND NOT is_occupied THEN 1 ELSE 0 END)
    FROM parking_spots ps
    JOIN parking_floors pf ON ps.floor_id = pf.id
    WHERE pf.parking_lot_id = p_parking_lot_id AND pf.is_operational = TRUE;
END//

DELIMITER ;

-- ============================================================================
-- Sample Data (Optional - for testing)
-- ============================================================================

-- Insert sample parking lot
INSERT INTO parking_lots (id, name, address, total_floors, total_capacity)
VALUES ('PL-001', 'Downtown Parking Complex', '123 Main Street, City', 4, 100);

-- Insert sample floors
INSERT INTO parking_floors (id, parking_lot_id, floor_number, total_spots)
VALUES 
    ('FL-001', 'PL-001', 1, 25),
    ('FL-002', 'PL-001', 2, 25),
    ('FL-003', 'PL-001', 3, 25),
    ('FL-004', 'PL-001', 4, 25);

-- ============================================================================
-- Indexes for Performance
-- ============================================================================

-- Additional composite indexes for common queries
CREATE INDEX idx_spot_search ON parking_spots (floor_id, spot_type, is_occupied, is_available);
CREATE INDEX idx_ticket_billing ON parking_tickets (payment_status, exit_time, fee_amount);
CREATE INDEX idx_parking_duration ON parking_tickets (entry_time, exit_time, duration_minutes);

-- ============================================================================
-- Database Schema Complete
-- ============================================================================

