PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS world_state (
  world_id TEXT PRIMARY KEY,
  tick INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status TEXT NOT NULL DEFAULT 'running'
);

CREATE TABLE IF NOT EXISTS residents (
  id TEXT PRIMARY KEY,
  world_id TEXT NOT NULL,
  display_name TEXT NOT NULL,
  profession TEXT NOT NULL,
  personality_json TEXT NOT NULL DEFAULT '{}',
  needs_json TEXT NOT NULL DEFAULT '{"social":20,"morale":75,"curiosity":40}',
  memory_json TEXT NOT NULL DEFAULT '[]',
  current_goal TEXT NOT NULL DEFAULT 'socialize',
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(world_id) REFERENCES world_state(world_id)
);

CREATE TABLE IF NOT EXISTS relationships (
  id TEXT PRIMARY KEY,
  world_id TEXT NOT NULL,
  from_resident_id TEXT NOT NULL,
  to_resident_id TEXT NOT NULL,
  trust INTEGER NOT NULL DEFAULT 50 CHECK(trust BETWEEN 0 AND 100),
  affinity INTEGER NOT NULL DEFAULT 50 CHECK(affinity BETWEEN 0 AND 100),
  interactions INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(world_id, from_resident_id, to_resident_id),
  FOREIGN KEY(from_resident_id) REFERENCES residents(id),
  FOREIGN KEY(to_resident_id) REFERENCES residents(id)
);

CREATE TABLE IF NOT EXISTS world_events (
  id TEXT PRIMARY KEY,
  world_id TEXT NOT NULL,
  tick INTEGER NOT NULL,
  event_type TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(world_id) REFERENCES world_state(world_id)
);

CREATE TABLE IF NOT EXISTS governance_audit (
  id TEXT PRIMARY KEY,
  world_id TEXT NOT NULL,
  tick INTEGER NOT NULL,
  actor_id TEXT NOT NULL,
  action TEXT NOT NULL,
  decision TEXT NOT NULL CHECK(decision IN ('approved','blocked','needs_review')),
  reason TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT OR IGNORE INTO world_state(world_id, tick, status)
VALUES ('tomas-shared-world', 0, 'running');

INSERT OR IGNORE INTO residents(id, world_id, display_name, profession, current_goal)
VALUES
 ('resident-iris','tomas-shared-world','Íris','engineer','help_community'),
 ('resident-tico','tomas-shared-world','Tico','worker','socialize'),
 ('resident-nina','tomas-shared-world','Nina','artisan','learn_skill'),
 ('resident-amora','tomas-shared-world','Amora','farmer','cultivate_garden'),
 ('resident-cedro','tomas-shared-world','Cedro','lumberjack','care_for_forest'),
 ('resident-merce','tomas-shared-world','Mercê','merchant','trade_fairly');

INSERT OR IGNORE INTO relationships(id,world_id,from_resident_id,to_resident_id,trust,affinity)
VALUES
 ('rel-iris-tico','tomas-shared-world','resident-iris','resident-tico',62,48),
 ('rel-tico-nina','tomas-shared-world','resident-tico','resident-nina',72,78),
 ('rel-amora-merce','tomas-shared-world','resident-amora','resident-merce',60,64);
