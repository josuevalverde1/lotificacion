-- Migration script to update properties table with new fields
-- Run this after the original schema.sql has been applied

-- Add new columns to properties table
ALTER TABLE properties ADD COLUMN IF NOT EXISTS title VARCHAR(255);
ALTER TABLE properties ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS city VARCHAR(100);
ALTER TABLE properties ADD COLUMN IF NOT EXISTS state VARCHAR(100);
ALTER TABLE properties ADD COLUMN IF NOT EXISTS zip_code VARCHAR(20);
ALTER TABLE properties ADD COLUMN IF NOT EXISTS property_type VARCHAR(50);
ALTER TABLE properties ADD COLUMN IF NOT EXISTS bedrooms INTEGER DEFAULT 0;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS bathrooms INTEGER DEFAULT 0;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS area DECIMAL(10,2);

-- Update existing records to have default values
UPDATE properties SET
  title = COALESCE(title, 'Propiedad sin título'),
  city = COALESCE(city, 'Ciudad no especificada'),
  property_type = COALESCE(property_type, type),
  bedrooms = COALESCE(bedrooms, 0),
  bathrooms = COALESCE(bathrooms, 0)
WHERE title IS NULL OR city IS NULL OR property_type IS NULL;

-- Make required columns NOT NULL after populating data
ALTER TABLE properties ALTER COLUMN title SET NOT NULL;
ALTER TABLE properties ALTER COLUMN city SET NOT NULL;
ALTER TABLE properties ALTER COLUMN property_type SET NOT NULL;

-- Update status check constraint to include 'rented'
ALTER TABLE properties DROP CONSTRAINT IF EXISTS properties_status_check;
ALTER TABLE properties ADD CONSTRAINT properties_status_check
  CHECK (status IN ('available', 'sold', 'rented', 'reserved'));

-- Drop old type column if it exists (after migrating data to property_type)
-- ALTER TABLE properties DROP COLUMN IF EXISTS type;

-- Migration to add missing fields to contracts and appointments tables

-- Add missing fields to contracts table
ALTER TABLE contracts ADD COLUMN IF NOT EXISTS contract_type VARCHAR(50) DEFAULT 'sale';
ALTER TABLE contracts ADD COLUMN IF NOT EXISTS total_amount DECIMAL(15,2);
ALTER TABLE contracts ADD COLUMN IF NOT EXISTS down_payment DECIMAL(15,2);
ALTER TABLE contracts ADD COLUMN IF NOT EXISTS monthly_payment DECIMAL(15,2);
ALTER TABLE contracts ADD COLUMN IF NOT EXISTS interest_rate DECIMAL(5,2);
ALTER TABLE contracts ADD COLUMN IF NOT EXISTS documents TEXT;
ALTER TABLE contracts ADD COLUMN IF NOT EXISTS notes TEXT;

-- Add missing fields to appointments table
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS appointment_type VARCHAR(50) DEFAULT 'viewing';
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS appointment_time TIME;
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS duration INTEGER DEFAULT 60;
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS location TEXT;
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS notes TEXT;

-- Add missing fields to clients table
ALTER TABLE clients ADD COLUMN IF NOT EXISTS document_type VARCHAR(20) DEFAULT 'dni';
ALTER TABLE clients ADD COLUMN IF NOT EXISTS document_number VARCHAR(50);
ALTER TABLE clients ADD COLUMN IF NOT EXISTS address TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS budget_min DECIMAL(15,2);
ALTER TABLE clients ADD COLUMN IF NOT EXISTS budget_max DECIMAL(15,2);
ALTER TABLE clients ADD COLUMN IF NOT EXISTS property_type VARCHAR(50) DEFAULT 'house';
ALTER TABLE clients ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'prospect', 'closed'));
ALTER TABLE clients ADD COLUMN IF NOT EXISTS notes TEXT;