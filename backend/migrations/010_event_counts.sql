-- How often steps of the purchase are reached, added up per day. Nothing about the coach is stored:
-- no account, device or address, only the step, the platform and the app version
CREATE TABLE event_counts (
  day DATE NOT NULL,
  event VARCHAR(32) NOT NULL,
  platform VARCHAR(8) NOT NULL,
  app_version VARCHAR(16) NOT NULL,
  hits INT UNSIGNED NOT NULL,
  PRIMARY KEY (day, event, platform, app_version)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
