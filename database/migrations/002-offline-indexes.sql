-- Offline physical schema v2 candidate. Execute only through guarded local runner.
-- No catalogue data edits. Snapshot data format and revision schema_version remain 1.
CREATE INDEX metadata_by_field_presence ON metadata_fields(field_key,presence,entity_id);
CREATE INDEX field_sources_by_source_relation ON field_sources(source_id,relation_kind,entity_id,field_key);
DROP INDEX field_sources_by_source;
