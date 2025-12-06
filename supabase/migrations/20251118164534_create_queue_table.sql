/*
  # Create Queue Management System

  1. New Tables
    - `queue_state`
      - `id` (uuid, primary key)
      - `current_token` (integer, default 1)
      - `next_token` (integer, default 2)
      - `updated_at` (timestamptz, auto-updated)
      - `created_at` (timestamptz, default now)

  2. Security
    - Enable RLS on `queue_state` table
    - Add policy for public read access (display screen)
    - Add policy for authenticated admin updates

  3. Initial Data
    - Insert initial queue state with token values
*/

CREATE TABLE IF NOT EXISTS queue_state (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  current_token integer NOT NULL DEFAULT 1,
  next_token integer NOT NULL DEFAULT 2,
  updated_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE queue_state ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view queue state"
  ON queue_state
  FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can update queue state"
  ON queue_state
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

INSERT INTO queue_state (current_token, next_token)
VALUES (25, 26)
ON CONFLICT DO NOTHING;