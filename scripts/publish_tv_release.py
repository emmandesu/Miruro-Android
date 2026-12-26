#!/usr/bin/env python3
"""Publish pre-signed APKs, then advance update.json. Never builds or signs apps.
Runs on GitHub Actions with its repository-scoped GITHUB_TOKEN via gh.
"""
from pathlib import Path
import base64
import hashlib
import json
import os
import re
import subprocess
import tempfile

REPO = 'emmandesu/Miruro-Android'
CERT = 'ae56813d94cc74bd7b79262808085979af1d721235db0ec8e52a4a675730799f'


def gh(*args, required=True):
    result = subprocess.run(['gh', *map(str, args)], text=True, capture_output=True)
    if required and result.returncode:
        raise RuntimeError(result.stderr.strip() or 'GitHub operation failed')
    return result


def optional_api(endpoint):
    result = gh('api', endpoint, required=False)
    if result.returncode == 0:
        return json.loads(result.stdout)
    if '(HTTP 404)' in result.stderr:
        return None
    raise RuntimeError(result.stderr.strip() or 'GitHub API unavailable')


def update_file(path, previous, content, message):
    request = {'message': message, 'content': base64.b64encode(content).decode(), 'branch': 'main'}
    if previous:
        request['sha'] = previous['sha']
    with tempfile.TemporaryDirectory() as temp:
        payload = Path(temp) / 'request.json'
        payload.write_text(json.dumps(request))
        gh('api', '--method', 'PUT', f'repos/{REPO}/contents/{path}', '--input', payload)


def sync_download_docs(meta, tag, filename):
    version = meta['versionName']
    releases = f'https://github.com/{REPO}/releases'
    release_root = re.escape(releases)
    docs = {
        'README.md': [
            (rf'^\*\*\[Download Miruro TV [^\]\n]+\]\({release_root}/tag/v[^)\n]+_tv\)\*\*$',
             f'**[Download Miruro TV {version}]({releases}/tag/{tag})**'),
        ],
        'docs/android-tv.md': [
            (r'^- Version: `[^`\n]+` · versionCode \*\*\d+\*\*$',
             f"- Version: `{version}` · versionCode **{meta['versionCode']}**"),
            (rf'\*\*\[Miruro-[^\]\n]+_tv\.apk\]\({release_root}/download/v[^/\n]+_tv/Miruro-[^)\n]+_tv\.apk\)\*\*',
             f'**[{filename}]({releases}/download/{tag}/{filename})**'),
        ],
    }
    for path, replacements in docs.items():
        current = optional_api(f'repos/{REPO}/contents/{path}?ref=main')
        if not current:
            raise RuntimeError(f'Missing TV release documentation: {path}')
        original = base64.b64decode(current['content']).decode('utf-8')
        updated = original
        for pattern, replacement in replacements:
            updated, matches = re.subn(pattern, replacement, updated, flags=re.MULTILINE)
            if matches != 1:
                raise RuntimeError(f'Expected exactly one TV release entry in {path}')
        if updated != original:
            update_file(path, current, updated.encode('utf-8'), f'Update {path} for Miruro TV {version}')


def validate(folder):
    meta = json.loads((folder / 'update.json').read_text())
    version = meta.get('versionName', '')
    if not re.fullmatch(r'[0-9]{1,5}\.[0-9]{1,5}\.[0-9]{1,5}(?:_tv)?', version):
        raise ValueError('Invalid release version')
    tag = f"v{version.removesuffix('_tv')}_tv"
    filename = f'Miruro-{tag[1:]}.apk'
    if folder.name != tag or meta.get('schema') != 1 or meta.get('packageName') != 'com.emflo.miruro.tv':
        raise ValueError('Unexpected release identity')
    if type(meta.get('versionCode')) is not int or not 1 <= meta['versionCode'] <= 2147483647:
        raise ValueError('Invalid version code')
    if type(meta.get('minSdk')) is not int or not 28 <= meta['minSdk'] <= 100:
        raise ValueError('Invalid minimum SDK')
    approved = {f'https://github.com/{REPO}/releases/download/{tag}/{filename}'}
    if version.endswith('_tv'):
        approved.add(f'https://github.com/emmandesu/Miruro/releases/download/{tag}/{filename}')
    if meta.get('apkUrl') not in approved:
        raise ValueError('Unapproved APK URL')
    apk = folder / filename
    digest = hashlib.sha256(apk.read_bytes()).hexdigest()
    if not 0 < apk.stat().st_size <= 128 * 1024 * 1024 or meta.get('size') != apk.stat().st_size or meta.get('sha256') != digest:
        raise ValueError('APK size/checksum mismatch')
    if (folder / 'SHA256SUMS.txt').read_text() != f'{digest}  {filename}\n':
        raise ValueError('Checksum file mismatch')
    notes = (folder / 'release-notes.md').read_text().strip()
    if meta.get('notes') != notes or len(notes) > 8000 or '\0' in notes:
        raise ValueError('Release notes mismatch')
    allowed = {filename, 'update.json', 'SHA256SUMS.txt', 'release-notes.md'}
    if {p.name for p in folder.iterdir()} != allowed or any(p.is_symlink() for p in folder.iterdir()):
        raise ValueError('Only public release files may be published')
    return meta, apk


def verify_signature(apk):
    sdk = os.environ.get('ANDROID_HOME') or os.environ.get('ANDROID_SDK_ROOT')
    jars = sorted(Path(sdk).glob('build-tools/*/lib/apksigner.jar')) if sdk else []
    if not jars:
        raise RuntimeError('Android SDK apksigner is required to verify the owner certificate')
    result = subprocess.run(['java', '-jar', str(jars[-1]), 'verify', '--print-certs', str(apk)], text=True, capture_output=True, check=True)
    # Newer SDKs can change signer labels and digest casing. Compare the actual
    # certificate fingerprint, without relying on a particular display prefix.
    fingerprints = {m.lower().replace(':', '') for m in re.findall(
        r'certificate\s+SHA-?256\s+digest(?:\s*\(hex\))?:\s*([0-9a-fA-F:]+)', result.stdout, re.IGNORECASE)}
    if fingerprints != {CERT}:
        raise ValueError('Owner certificate mismatch. Public apksigner output: ' + result.stdout)


def publish(root):
    if os.environ.get('GITHUB_REPOSITORY') != REPO or os.environ.get('GITHUB_REF') != 'refs/heads/main':
        raise RuntimeError('Publishing is restricted to the owner repository main branch')
    candidates = [validate(p.parent) for p in (root / 'tv/releases').glob('*/update.json')]
    if not candidates:
        raise RuntimeError('No release files staged')
    meta, apk = max(candidates, key=lambda pair: pair[0]['versionCode'])
    verify_signature(apk)
    folder = apk.parent
    version = meta['versionName']
    tag = folder.name
    pointer = optional_api(f'repos/{REPO}/contents/tv/update.json?ref=main')
    if pointer:
        previous = json.loads(base64.b64decode(pointer['content']))
        if previous['versionCode'] > meta['versionCode']:
            raise RuntimeError('Refusing to roll update metadata backwards')
        if previous['versionCode'] == meta['versionCode'] and previous != meta:
            raise RuntimeError('Published versions are immutable; bump the version')
    existing = optional_api(f'repos/{REPO}/releases/tags/{tag}')
    assets = [apk, folder / 'SHA256SUMS.txt', folder / 'update.json']
    if existing is None:
        target = os.environ.get('GITHUB_SHA', '')
        if not re.fullmatch(r'[0-9a-f]{40}', target):
            raise ValueError('Missing commit SHA')
        title = f'Miruro TV {version}'
        if meta['notes'].split('\n', 1)[0].strip().casefold() == f'# {title} Hotfix'.casefold():
            title += ' Hotfix'
        gh('release', 'create', tag, *assets, '--repo', REPO, '--target', target,
           '--title', title, '--latest=false', '--notes-file', folder / 'release-notes.md')
    elif existing.get('draft') or existing.get('prerelease'):
        raise RuntimeError('Existing version is not a stable published release')
    # Verify the actual public assets before pointing installed apps to them.
    with tempfile.TemporaryDirectory() as temp:
        for asset in assets:
            gh('release', 'download', tag, '--repo', REPO, '--pattern', asset.name, '--dir', temp)
            downloaded = Path(temp) / asset.name
            if hashlib.sha256(downloaded.read_bytes()).digest() != hashlib.sha256(asset.read_bytes()).digest():
                raise ValueError('Published release asset differs from the staged file')
    if pointer is None or json.loads(base64.b64decode(pointer['content'])) != meta:
        update_file('tv/update.json', pointer, (folder / 'update.json').read_bytes(),
                    f'Activate Miruro TV {version} in-app updates')
    # Read the live API pointer back after mutation, to detect incomplete publication.
    live = optional_api(f'repos/{REPO}/contents/tv/update.json?ref=main')
    if not live or json.loads(base64.b64decode(live['content'])) != meta:
        raise RuntimeError('Live update metadata verification failed')
    sync_download_docs(meta, tag, apk.name)
    print(f'Published Miruro TV {version}: signed APK and live update metadata verified, and download documentation synced.')


if __name__ == '__main__':
    publish(Path.cwd())
