/*
  # Remove search history feature

  1. Changes
    - Drop table `search_history` and its indexes
    - This table is no longer needed as the history feature has been removed

  2. Security
    - No new policies needed
    - Existing policies on other tables remain unchanged
*/

DROP TABLE IF EXISTS search_history;
