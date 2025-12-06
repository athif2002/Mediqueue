/*
  # Add token value column to token table

  1. Modified Tables
    - `token`
      - Add `token_value` (integer) column to store the actual token value
      - Add default value of 1 for new records
  
  2. Notes
    - Uses IF NOT EXISTS to safely add the column if it doesn't already exist
    - Column will be nullable initially for existing records
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'token' AND column_name = 'token_value'
  ) THEN
    ALTER TABLE token ADD COLUMN token_value integer DEFAULT 1;
  END IF;
END $$;