/*
  # Set up RLS policies for token table

  1. Security
    - Enable RLS on `token` table (if not already enabled)
    - Add policy for authenticated users to read token data
    - Add policy for authenticated users to update token data
  
  2. Notes
    - These are permissive policies that allow all authenticated users to access token data
    - The token table is shared system-wide, so all users can read and update it
*/

ALTER TABLE token ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow authenticated users to read tokens" ON token;
DROP POLICY IF EXISTS "Allow authenticated users to update tokens" ON token;

CREATE POLICY "Allow authenticated users to read tokens"
  ON token FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to update tokens"
  ON token FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);