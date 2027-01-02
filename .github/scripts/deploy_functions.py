"""Deploy supabase/functions/* to the live project, check each one, and restore the previous version on failure.

usage: deploy_functions.py check|deploy|overwrite <path to supabase CLI>

For every function in the repository:
  1. download the live version (this is the backup)
  2. stop if the live code was never in this repository's history, i.e. someone edited it in the Supabase
     dashboard ("overwrite" skips this stop)
  3. deploy if it differs from the repository, then confirm the live code matches and the function answers correctly
  4. if anything fails, redeploy the backup of every function changed in this run and fail the job
"""
import json
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile
import time
import tomllib
import urllib.error
import urllib.request

REPO = pathlib.Path(__file__).resolve().parents[2]
CONFIG = REPO / 'supabase/config.toml'
FUNCS = REPO / 'supabase/functions'
REF = tomllib.loads(CONFIG.read_text(encoding='utf-8'))['project_id']
BASE = os.environ.get('FUNCTIONS_URL', f'https://{REF}.supabase.co/functions/v1')
WAIT = float(os.environ.get('CHECK_WAIT', '10'))  # seconds; the old version can keep answering briefly after a deploy
MODE, CLI = sys.argv[1], sys.argv[2]


class Failed(Exception):
    pass


def say(text):
    print(text, flush=True)
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8') as f:
            f.write(text + '\n\n')


def cli(workdir, *args):
    cmd = [CLI, 'functions', *args, '--use-api', f'--remote={REF}', '--workdir', str(workdir), '--yes']
    if os.environ.get('SUPABASE_PROFILE_FILE'):
        cmd += ['--profile', os.environ['SUPABASE_PROFILE_FILE']]
    r = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, timeout=300)
    print(r.stdout, flush=True)
    if r.returncode:
        raise Failed(f'`supabase functions {" ".join(args)}` 실패: {r.stdout.strip()[-500:]}')


# ---------- code comparison ----------
def norm(data):
    return data.replace(b'\r\n', b'\n').rstrip()


def read_dir(root):
    return {p.relative_to(root).as_posix(): norm(p.read_bytes()) for p in root.rglob('*') if p.is_file()}


def expected(slug, live, repo):
    """Repository files that make up a function: its own folder, plus the shared files the live copy uses."""
    return {k: v for k, v in repo.items() if k.startswith(slug + '/') or k in live}


def git(*args):
    return subprocess.run(['git', '-C', str(REPO), *args], stdout=subprocess.PIPE, check=True).stdout


def in_history(live):
    prefix = 'supabase/functions/'
    for commit in git('log', '--format=%H', 'HEAD', '--', prefix).decode().split():
        names = set(git('ls-tree', '-r', '--name-only', '-z', commit, '--', prefix).decode().split('\0'))
        if all(prefix + k in names and norm(git('show', f'{commit}:{prefix}{k}')) == v for k, v in live.items()):
            return True
    return False


def download(slug, root):
    """Download the live function into a deployable folder and return its files."""
    (root / 'supabase').mkdir(parents=True)
    shutil.copy(CONFIG, root / 'supabase/config.toml')
    cli(root, 'download', slug)
    files = read_dir(root / 'supabase/functions')
    if slug + '/index.ts' not in files:
        raise Failed(f'{slug}: 설치된 코드를 내려받지 못했습니다 (받은 파일: {sorted(files)})')
    return files


# ---------- does the function answer? (read-only requests with an order number that does not exist) ----------
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def request(path, body=None):
    req = urllib.request.Request(BASE + path, data=json.dumps(body).encode() if body else None,
                                 headers={'Content-Type': 'application/json', 'User-Agent': 'deploy-check'})
    try:
        with urllib.request.build_opener(NoRedirect).open(req, timeout=20) as r:
            return r.status, r.read().decode('utf-8', 'replace'), r.headers
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode('utf-8', 'replace'), e.headers
    except OSError as e:
        return 0, str(e), {}


def probe(slug):
    """Return (rank, description). Rank None = broken; a lower rank is healthier."""
    if slug == 'bistra-pay':
        status, body, _ = request('/bistra-pay', {'action': 'confirm', 'orderId': 'DEPLOY-CHECK', 'paymentKey': 'x', 'amount': 0})
        answers = [(404, 'order not found'), (503, 'TOSS_SECRET_KEY not set')]
        rank = next((i for i, (s, t) in enumerate(answers) if s == status and t in body), None)
    elif slug == 'bistra-ksnet':
        status, body, headers = request('/bistra-ksnet?ord=DEPLOY-CHECK')
        body = headers.get('Location') or body
        rank = 0 if status == 303 and '/ksnet-return.html?ord=DEPLOY-CHECK&s=fail' in body else None
    else:
        status, body, _ = request('/' + slug)
        rank = 0 if 0 < status < 500 and status not in (401, 404) else None
    return rank, f'{status} {body[:200]}'


def healthy(slug, worst):
    """True after three good answers in a row, none worse than before the deploy."""
    streak, last = 0, ''
    for _ in range(10):
        time.sleep(WAIT)
        rank, last = probe(slug)
        streak = streak + 1 if rank is not None and rank <= worst else 0
        if streak == 3:
            return True, last
    return False, last


# ---------- main ----------
def main():
    if MODE not in ('check', 'deploy', 'overwrite'):
        raise Failed(f'알 수 없는 모드: {MODE}')
    if not os.environ.get('SUPABASE_ACCESS_TOKEN'):
        raise Failed('저장소 비밀값 SUPABASE_ACCESS_TOKEN이 없어 설치하지 못했습니다. 결제 기능은 그대로입니다.')
    slugs = sorted(p.parent.name for p in FUNCS.glob('*/index.ts') if not p.parent.name.startswith('_'))
    repo = read_dir(FUNCS)
    tmp = pathlib.Path(tempfile.mkdtemp())
    before, todo = {}, []

    # look at everything first, so that nothing is deployed when any function needs a person
    for slug in slugs:
        live = download(slug, tmp / 'before' / slug)
        rank, answer = probe(slug)
        before[slug] = rank
        same = live == expected(slug, live, repo)
        say(f'- **{slug}**: {"저장소와 같음" if same else "저장소와 다름"} · 응답 {"정상" if rank is not None else "이상"} (`{answer}`)')
        if same:
            continue
        if MODE != 'overwrite' and not in_history(live):
            raise Failed(f'{slug}: Supabase에서 직접 고친 코드가 있어 멈췄습니다. 그 내용을 저장소에 먼저 옮기거나 overwrite로 실행하세요.')
        todo.append(slug)

    if MODE == 'check':
        return say('점검만 했고 바꾼 것은 없습니다.')
    if not todo:
        return say('설치할 변경이 없습니다.')

    touched = []
    try:
        for slug in todo:
            touched.append(slug)
            cli(REPO, 'deploy', slug)
            live = download(slug, tmp / 'after' / slug)
            if live != expected(slug, live, repo):
                raise Failed(f'{slug}: 설치 후 코드가 저장소와 다릅니다.')
            ok, answer = healthy(slug, 99 if before[slug] is None else before[slug])
            if not ok:
                raise Failed(f'{slug}: 새 버전이 올바르게 응답하지 않습니다 (`{answer}`).')
            say(f'- **{slug}**: 새 버전 설치 완료')
    except Exception as e:
        say(f'설치 실패: {e}')
        stuck = []
        for slug in reversed(touched):
            try:
                cli(tmp / 'before' / slug, 'deploy', slug)
                ok, answer = healthy(slug, 99) if before[slug] is not None else (True, '')
                if not ok:
                    raise Failed(answer)
                say(f'- **{slug}**: 이전 버전으로 되돌림')
            except Exception as e2:
                stuck.append(slug)
                say(f'- **{slug}**: 되돌리기 실패: {e2}')
        if stuck:
            raise Failed(f'직접 확인이 필요합니다: {", ".join(stuck)}')
        raise Failed('새 버전에 문제가 있어 이전 버전으로 되돌렸습니다.')


try:
    main()
except (Failed, subprocess.SubprocessError) as e:
    say(f'❌ {e}')
    print(f'::error::{e}'.replace('\n', ' '), flush=True)
    sys.exit(1)
