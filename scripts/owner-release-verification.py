"""Local evidence runner. No install, deploy, Git writes, ACL changes or real user progress.
Use from repository root with Python 3.11+ and existing trusted tooling only.
"""
import argparse, hashlib, json, os, platform, re, shutil, subprocess, sys
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('output', help='New local evidence directory outside the checkout')
parser.add_argument('--browser', action='store_true', help='Run existing Playwright local-browser audit')
args = parser.parse_args()
root = Path(__file__).resolve().parent.parent
out = Path(args.output).expanduser().resolve()
if out == root or root in out.parents:
    parser.error('Output must be outside the repository')
if not (root / 'package.json').is_file():
    parser.error('Repository not found')
if not shutil.which('node'):
    parser.error('Existing Node.js required; no automatic install')
out.mkdir(parents=False, exist_ok=False)

def hash_file(p):
    with p.open('rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()

def inventory():
    # Include source, scripts, tests and configuration, but never .git, caches or credentials.
    names = ['package.json', '.node-version', 'cloudflare.config.ts', 'vite.config.ts']
    names.extend(n for n in ('package-lock.json', 'bun.lock', 'bun.lockb', 'pnpm-lock.yaml', 'yarn.lock') if (root / n).is_file())
    for folder in ('src', 'scripts', 'test', 'database', 'docs'):
        names.extend(str(p.relative_to(root)).replace(os.sep, '/') for p in (root / folder).rglob('*') if p.is_file() and not p.is_symlink() and p.suffix.lower() in ('.js', '.mjs', '.ts', '.py', '.sql', '.json', '.md', '.svg', '.webp', '.png', '.jpg', '.jpeg', '.txt', '.woff2'))
    return {name:hash_file(root / name) for name in sorted(set(names))}

before = inventory()
report = {'platform':platform.system(), 'node':subprocess.check_output(['node','--version'], text=True).strip(), 'source_sha256':before, 'checks':{}, 'production_deployment':False, 'independent_approval':False}

def run(label, command, env=None):
    target=out/(label+'.log')
    print('Running '+label,flush=True)
    try:
        with target.open('x', encoding='utf-8') as log:
            result=subprocess.run(command,cwd=root,stdout=log,stderr=subprocess.STDOUT,env=env,timeout=1800,check=False)
        report['checks'][label]={'exit_code':result.returncode,'log_sha256':hash_file(target)}
    except (OSError,subprocess.TimeoutExpired) as exc:
        report['checks'][label]={'error':type(exc).__name__,'log_sha256':hash_file(target) if target.is_file() else None}

try:
    run('node-tests',['node','--test','--test-reporter=tap','--test-concurrency=1'])
    log=out/'node-tests.log'
    if log.is_file():
        counts=dict(re.findall(r'^# (tests|pass|fail|skipped|cancelled) (\d+)\s*$',log.read_text(encoding='utf-8',errors='replace'),re.MULTILINE))
        report['checks']['node-tests']['summary']={k:int(v) for k,v in counts.items()}
    run('route-integrity',['node','scripts/route-integrity-audit.js'])
    run('dependency-inventory',['node','scripts/phase04-dependency-inventory.js'])
    try:
        deps=json.loads((out/'dependency-inventory.log').read_text(encoding='utf-8'))
        report['checks']['dependency-inventory']['metadata_complete']=bool(deps['count'] and not deps['missingLicense'] and not deps['errors'] and deps['direct'] and all(d.get('version')==d.get('expected') and d.get('license') for d in deps['direct']))
    except (OSError, ValueError, KeyError, TypeError):
        report['checks']['dependency-inventory']['metadata_complete']=False
    if args.browser:
        env=os.environ.copy();env['CINEORDER_AUDIT_OUTPUT']=str(out/'browser')
        run('browser-audit',[sys.executable,'scripts/browser-accessibility-audit.py'],env)
    else:
        report['checks']['browser-audit']={'status':'not requested'}
finally:
    report['source_unchanged']=inventory()==before
    (out/'report.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
checks=report['checks']
counts=checks.get('node-tests',{}).get('summary',{})
reasons=[]
if not report['source_unchanged']: reasons.append('Source or evidence files changed')
for name, check in checks.items():
    if check.get('exit_code')!=0: reasons.append(name+' failed, timed out or was not run')
if not counts.get('tests') or counts.get('pass')!=counts.get('tests') or any(counts.get(k, -1)!=0 for k in ('fail','skipped','cancelled')):
    reasons.append('Node tests incomplete, failed, skipped, cancelled or missing summary')
if not checks.get('dependency-inventory',{}).get('metadata_complete'):
    reasons.append('Dependency inventory missing, mismatched or incomplete')
report['verification_status']='incomplete' if reasons else 'checks-passed'
report['verification_blockers']=reasons
(out/'report.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print('Review logs for private path details before sharing. Checks-passed is not release approval or licensing clearance.')
for reason in reasons: print('- '+reason)
sys.exit(1 if reasons else 0)
