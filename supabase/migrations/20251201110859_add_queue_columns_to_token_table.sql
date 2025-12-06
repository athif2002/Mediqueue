/*
  # Add queue management columns to token table

  1. Modified Tables
    - `token`
      - Add `current_token` (integer) column - tracks the currently being served token
      - Add `next_token` (integer) column - tracks the next token to be served
      - Add `updated_at` (timestamp) column - tracks when the token was last updated
  
  2. Notes
    - Initializes current_token and next_token with the same value as token_value
    - Uses IF NOT EXISTS to safely add columns if they don't already exist
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'token' AND column_name = 'current_token'
  ) THEN
    ALTER TABLE token ADD COLUMN current_token integer;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'token' AND column_name = 'next_token'
  ) THEN
    ALTER TABLE token ADD COLUMN next_token integer;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'token' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE token ADD COLUMN updated_at timestamptz DEFAULT now();
  END IF;
END $$;

UPDATE token SET current_token = COALESCE(current_token, COALESCE(token_value, 1)) WHERE current_token IS NULL;
UPDATE token SET next_token = COALESCE(next_token, COALESCE(token_value, 1) + 1) WHERE next_token IS NULL;

ALTER TABLE token ALTER COLUMN current_token SET NOT NULL;
ALTER TABLE token ALTER COLUMN next_token SET NOT NULL;