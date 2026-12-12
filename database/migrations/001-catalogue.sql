-- Cineorder canonical catalogue schema v1. Offline design only.
PRAGMA foreign_keys = ON;
BEGIN;
CREATE TABLE catalogue_entities (
 id TEXT PRIMARY KEY NOT NULL CHECK(length(id) BETWEEN 1 AND 128 AND id GLOB '[a-z0-9]*' AND id NOT GLOB '*[^a-z0-9-]*' AND id NOT IN ('constructor','prototype')),
 entity_kind TEXT NOT NULL CHECK(entity_kind IN ('guide','title','episode')),
 guide_id TEXT NOT NULL,
 parent_id TEXT,
 parent_kind TEXT,
 UNIQUE(id,entity_kind), UNIQUE(id,entity_kind,guide_id), UNIQUE(id,entity_kind,parent_id),
 CHECK((entity_kind='guide' AND guide_id=id AND parent_id IS NULL AND parent_kind IS NULL) OR
       (entity_kind='title' AND parent_id IS NOT NULL AND parent_kind IS NOT NULL AND parent_id=guide_id AND parent_kind='guide') OR
       (entity_kind='episode' AND parent_id IS NOT NULL AND parent_kind IS NOT NULL AND parent_kind='title')),
 FOREIGN KEY(parent_id,parent_kind,guide_id) REFERENCES catalogue_entities(id,entity_kind,guide_id)
);
CREATE TRIGGER immutable_entity_identity BEFORE UPDATE OF id,entity_kind,guide_id,parent_id,parent_kind ON catalogue_entities BEGIN SELECT RAISE(ABORT,'immutable catalogue identity'); END;
CREATE TRIGGER preserve_entity_identity BEFORE DELETE ON catalogue_entities BEGIN SELECT RAISE(ABORT,'catalogue identity cannot be deleted'); END;
CREATE TABLE guides (
 id TEXT PRIMARY KEY NOT NULL, entity_kind TEXT NOT NULL DEFAULT 'guide' CHECK(entity_kind='guide'),
 name TEXT NOT NULL CHECK(length(name)>0), category TEXT, scope TEXT, tagline TEXT, tip TEXT, external_url TEXT,
 original_payload_json TEXT NOT NULL CHECK(json_valid(original_payload_json) AND json_type(original_payload_json)='object'),
 FOREIGN KEY(id,entity_kind) REFERENCES catalogue_entities(id,entity_kind)
);
CREATE TABLE titles (
 id TEXT PRIMARY KEY NOT NULL, entity_kind TEXT NOT NULL DEFAULT 'title' CHECK(entity_kind='title'), guide_id TEXT NOT NULL,
 kind TEXT NOT NULL, title TEXT NOT NULL CHECK(length(title)>0), year INTEGER, continuity TEXT, description TEXT, legacy_cover_reference TEXT,
 original_payload_json TEXT NOT NULL CHECK(json_valid(original_payload_json) AND json_type(original_payload_json)='object'),
 FOREIGN KEY(id,entity_kind,guide_id) REFERENCES catalogue_entities(id,entity_kind,guide_id), FOREIGN KEY(guide_id) REFERENCES guides(id)
);
CREATE TABLE episodes (
 id TEXT PRIMARY KEY NOT NULL, entity_kind TEXT NOT NULL DEFAULT 'episode' CHECK(entity_kind='episode'), parent_title_id TEXT NOT NULL,
 episode_label TEXT NOT NULL, ordinal INTEGER NOT NULL CHECK(typeof(ordinal)='integer' AND ordinal>=0),
 original_payload_json TEXT NOT NULL CHECK(json_valid(original_payload_json) AND json_type(original_payload_json)='object'),
 FOREIGN KEY(id,entity_kind,parent_title_id) REFERENCES catalogue_entities(id,entity_kind,parent_id), FOREIGN KEY(parent_title_id) REFERENCES titles(id)
);
CREATE TABLE order_sets (
 guide_id TEXT NOT NULL REFERENCES guides(id), mode TEXT NOT NULL CHECK(length(mode)>0 AND mode<>'custom'), label TEXT NOT NULL,
 evidence_level TEXT NOT NULL CHECK(evidence_level IN ('official-reference','editorial','unknown','mixed')), note TEXT, provenance_json TEXT NOT NULL CHECK(json_valid(provenance_json)),
 source_sequence_json TEXT NOT NULL CHECK(json_valid(source_sequence_json) AND json_type(source_sequence_json)='array'), PRIMARY KEY(guide_id,mode)
);
CREATE TABLE order_items (
 guide_id TEXT NOT NULL, mode TEXT NOT NULL, position INTEGER NOT NULL CHECK(typeof(position)='integer' AND position>=0),
 entity_id TEXT NOT NULL, entity_kind TEXT NOT NULL CHECK(entity_kind IN ('title','episode')), classification TEXT,
 PRIMARY KEY(guide_id,mode,position), FOREIGN KEY(guide_id,mode) REFERENCES order_sets(guide_id,mode),
 FOREIGN KEY(entity_id,entity_kind,guide_id) REFERENCES catalogue_entities(id,entity_kind,guide_id)
);
CREATE TABLE metadata_fields (
 entity_id TEXT NOT NULL REFERENCES catalogue_entities(id), field_key TEXT NOT NULL CHECK(length(field_key)>0), qualifier_key TEXT NOT NULL DEFAULT '',
 ordinal INTEGER NOT NULL DEFAULT 0 CHECK(typeof(ordinal)='integer' AND ordinal>=0),
 presence TEXT NOT NULL CHECK(presence IN ('present','explicit-null','unknown','conflicting','absent')),
 value_json TEXT CHECK(value_json IS NULL OR json_valid(value_json)), precision TEXT, evidence_state TEXT NOT NULL DEFAULT 'unreviewed',
 original_mapping_json TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(original_mapping_json)),
 CHECK((presence IN ('present','conflicting') AND value_json IS NOT NULL AND value_json<>'null') OR (presence='explicit-null' AND value_json IS NOT NULL AND value_json='null') OR (presence IN ('unknown','absent') AND value_json IS NULL)),
 PRIMARY KEY(entity_id,field_key,qualifier_key,ordinal)
);
CREATE TABLE sources (
 source_id TEXT PRIMARY KEY NOT NULL, original_url TEXT NOT NULL UNIQUE, canonical_url TEXT, publisher TEXT, retrieval_state TEXT NOT NULL DEFAULT 'unreviewed', checked_on TEXT,
 rights_state TEXT NOT NULL DEFAULT 'unreviewed', original_payload_json TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(original_payload_json))
);
CREATE TABLE field_sources (
 entity_id TEXT NOT NULL, field_key TEXT NOT NULL, qualifier_key TEXT NOT NULL DEFAULT '', field_ordinal INTEGER NOT NULL DEFAULT 0,
 source_id TEXT NOT NULL REFERENCES sources(source_id), relation_kind TEXT NOT NULL CHECK(relation_kind IN ('explicit-evidence-review-required','record-reference-only')),
 ordinal INTEGER NOT NULL DEFAULT 0 CHECK(typeof(ordinal)='integer' AND ordinal>=0), evidence_scope TEXT, review_reference TEXT,
 original_mapping_json TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(original_mapping_json)),
 PRIMARY KEY(entity_id,field_key,qualifier_key,field_ordinal,source_id,relation_kind,ordinal),
 FOREIGN KEY(entity_id,field_key,qualifier_key,field_ordinal) REFERENCES metadata_fields(entity_id,field_key,qualifier_key,ordinal)
);
CREATE TABLE rights_records (
 rights_id TEXT PRIMARY KEY NOT NULL, subject_kind TEXT NOT NULL CHECK(subject_kind IN ('source','provider','asset','proposal','announcement','other')),
 subject_ref TEXT NOT NULL, scope TEXT, licence TEXT, terms_checked TEXT, review_state TEXT NOT NULL DEFAULT 'unreviewed', approval_reference TEXT,
 commercial_clearance INTEGER NOT NULL DEFAULT 0 CHECK(commercial_clearance IN (0,1)), evidence_json TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(evidence_json) AND json_type(evidence_json)='array'),
 original_payload_json TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(original_payload_json)),
 CHECK(commercial_clearance=0 OR (review_state='approved' AND licence IS NOT NULL AND length(trim(licence))>0 AND scope IS NOT NULL AND length(trim(scope))>0 AND terms_checked IS NOT NULL AND length(trim(terms_checked))>0 AND approval_reference IS NOT NULL AND length(trim(approval_reference))>0 AND json_array_length(evidence_json)>0))
);
CREATE TABLE release_announcements (
 id TEXT PRIMARY KEY NOT NULL CHECK(id GLOB 'radar-*' AND length(id)>6), guide_id TEXT NOT NULL REFERENCES guides(id), title TEXT NOT NULL,
 schedule TEXT NOT NULL, precision TEXT NOT NULL CHECK(precision IN ('day','month','year','window','unknown')), region TEXT NOT NULL,
 source_id TEXT NOT NULL REFERENCES sources(source_id), checked_on TEXT, availability_state TEXT NOT NULL DEFAULT 'unverified' CHECK(availability_state='unverified'),
 original_payload_json TEXT NOT NULL CHECK(json_valid(original_payload_json) AND json_type(original_payload_json)='object')
);
CREATE TRIGGER separate_release_identity BEFORE INSERT ON release_announcements WHEN EXISTS(SELECT 1 FROM catalogue_entities WHERE id=NEW.id) BEGIN SELECT RAISE(ABORT,'release identity collision'); END;
CREATE TRIGGER separate_catalogue_identity BEFORE INSERT ON catalogue_entities WHEN EXISTS(SELECT 1 FROM release_announcements WHERE id=NEW.id) BEGIN SELECT RAISE(ABORT,'catalogue identity collision'); END;
CREATE TRIGGER immutable_release_id BEFORE UPDATE OF id ON release_announcements BEGIN SELECT RAISE(ABORT,'immutable release identity'); END;
CREATE TABLE catalogue_revisions (
 revision_id TEXT PRIMARY KEY NOT NULL, parent_revision TEXT REFERENCES catalogue_revisions(revision_id), schema_version INTEGER NOT NULL CHECK(schema_version=1),
 manifest_hash TEXT NOT NULL CHECK(length(manifest_hash)=64 AND manifest_hash NOT GLOB '*[^0-9a-f]*'), source_commit TEXT NOT NULL CHECK(length(source_commit)=40 AND source_commit NOT GLOB '*[^0-9a-f]*'),
 state TEXT NOT NULL CHECK(state IN ('draft','validated','approved','rejected')), reviewer_reference TEXT,
 CHECK(state<>'approved' OR (reviewer_reference IS NOT NULL AND length(trim(reviewer_reference))>0))
);
CREATE TRIGGER immutable_revision BEFORE UPDATE ON catalogue_revisions BEGIN SELECT RAISE(ABORT,'immutable revision; create a new revision'); END;
CREATE TRIGGER preserve_revision BEFORE DELETE ON catalogue_revisions BEGIN SELECT RAISE(ABORT,'revision cannot be deleted'); END;
CREATE TABLE review_queue (
 proposal_id TEXT PRIMARY KEY NOT NULL, base_revision TEXT NOT NULL REFERENCES catalogue_revisions(revision_id), proposed_diff_json TEXT NOT NULL CHECK(json_valid(proposed_diff_json)),
 evidence_rights_json TEXT NOT NULL CHECK(json_valid(evidence_rights_json)), state TEXT NOT NULL DEFAULT 'draft' CHECK(state IN ('draft','reviewed','approved','rejected')),
 version INTEGER NOT NULL DEFAULT 1 CHECK(typeof(version)='integer' AND version>=1), reviewer_reference TEXT,
 CHECK(state NOT IN ('reviewed','approved') OR (reviewer_reference IS NOT NULL AND length(trim(reviewer_reference))>0))
);
CREATE TABLE audit_events (
 event_id TEXT PRIMARY KEY NOT NULL, actor_ref TEXT NOT NULL, occurred_at TEXT NOT NULL, action TEXT NOT NULL, target_ref TEXT NOT NULL,
 previous_hash TEXT, new_hash TEXT, result TEXT NOT NULL
);
CREATE TRIGGER append_only_audit_update BEFORE UPDATE ON audit_events BEGIN SELECT RAISE(ABORT,'append-only audit'); END;
CREATE TRIGGER append_only_audit_delete BEFORE DELETE ON audit_events BEGIN SELECT RAISE(ABORT,'append-only audit'); END;
CREATE INDEX titles_by_guide ON titles(guide_id,id);
CREATE INDEX episodes_by_parent ON episodes(parent_title_id,ordinal,id);
CREATE INDEX entities_by_parent ON catalogue_entities(parent_id);
CREATE INDEX order_items_by_entity ON order_items(entity_id);
CREATE INDEX field_sources_by_source ON field_sources(source_id);
CREATE INDEX rights_by_subject ON rights_records(subject_kind,subject_ref);
CREATE INDEX releases_by_schedule ON release_announcements(schedule,id);
PRAGMA user_version = 1;
COMMIT;
