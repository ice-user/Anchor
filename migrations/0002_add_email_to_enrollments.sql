-- Add email column to enrollments table
ALTER TABLE enrollments 
ADD COLUMN IF NOT EXISTS email TEXT NOT NULL DEFAULT 'unknown@example.com';

-- Remove the default after adding the column
ALTER TABLE enrollments ALTER COLUMN email DROP DEFAULT;
