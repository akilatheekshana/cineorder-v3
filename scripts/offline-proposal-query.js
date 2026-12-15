// Read-only private offline SQLite query. Caller must enforce the existing dashboard role gate.
const states = new Set(['draft', 'reviewed', 'approved', 'rejected']);
const fields = new Set(['summary', 'runtime', 'date', 'language', 'genres']);
const keys = new Set(['state', 'field', 'entityId', 'page', 'pageSize']);
export function listOfflineProposals(db, baseRevision, options = {}) {
  if (!options || Object.getPrototypeOf(options) !== Object.prototype ||
      Reflect.ownKeys(options).some(k => !keys.has(k))) throw Error('Invalid proposal query');
  const {state, field, entityId, page = 1, pageSize = 25} = options;
  if ((state !== undefined && !states.has(state)) ||
      (field !== undefined && !fields.has(field)) ||
      (entityId !== undefined && (typeof entityId !== 'string' || !/^[a-z0-9][a-z0-9-]{0,127}$/.test(entityId))) ||
      !Number.isSafeInteger(page) || page < 1 || page > 500 ||
      !Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 50) throw Error('Invalid proposal query');
  const where = ['base_revision = ?'];
  const args = [baseRevision];
  if (state !== undefined) { where.push('state = ?'); args.push(state); }
  if (field !== undefined) { where.push("json_extract(proposed_diff_json, '$.field') = ?"); args.push(field); }
  if (entityId !== undefined) { where.push("json_extract(proposed_diff_json, '$.entityId') = ?"); args.push(entityId); }
  const clause = where.join(' AND ');
  const total = db.prepare('SELECT count(*) AS n FROM review_queue WHERE ' + clause).get(...args).n;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (page > pages) throw Error('Proposal query page out of range');
  const proposals = db.prepare('SELECT * FROM review_queue WHERE ' + clause + ' ORDER BY proposal_id LIMIT ? OFFSET ?')
    .all(...args, pageSize, (page - 1) * pageSize)
    .map(r => ({...r, change: JSON.parse(r.proposed_diff_json), evidence: JSON.parse(r.evidence_rights_json)}));
  return {baseRevision, page, pageSize, total, pages, proposals, publicationAuthorized: false, authActivated: false};
}
