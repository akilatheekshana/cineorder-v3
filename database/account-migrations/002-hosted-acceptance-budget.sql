-- Dedicated acceptance database only; not part of the local account runner or catalogue DB.
-- Fixed inventory: one row per route class, never one row per visitor or request.
CREATE TABLE acceptance_budget (
 bucket TEXT PRIMARY KEY NOT NULL CHECK(bucket IN ('entry','start','finish','read','write','other','page')),
 minute INTEGER NOT NULL CHECK(minute>=0),
 day INTEGER NOT NULL CHECK(day=minute/1440),
 minute_count INTEGER NOT NULL CHECK(minute_count BETWEEN 1 AND 60),
 day_count INTEGER NOT NULL CHECK(day_count BETWEEN 1 AND 1500)
);
