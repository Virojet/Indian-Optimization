"""Join the Indian Optimization source and validate the installer before replacing it."""
from pathlib import Path
import hashlib
import json
import re
from xml.etree import ElementTree
import subprocess

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'build/src/lightweight'
ORDER = json.loads((SRC / 'order.json').read_text('utf8'))
text = '\n'.join((SRC / name).read_text('utf8').rstrip() for name in ORDER['parts']) + '\n'
# Keep the original vector in one place. Inline the glyph so the game needs no network access.
icon = ElementTree.parse(ROOT / 'assets/icon.svg')
glyph = icon.find(".//*[@id='fps']")
assert glyph is not None and re.fullmatch(r'[MLHVACQZTmlhvacqzt0-9., -]+', glyph.attrib['d'])
assert text.count('__FPS_GLYPH__') == 1
text = text.replace('__FPS_GLYPH__', glyph.attrib['d'])
header, body = text.split('// ==/UserScript==\n')
urls = re.findall(r'^// @match\s+(\S+)$', header, re.M)
assert len(urls) == len(set(urls)) == 77
assert re.findall(r'^// @version\s+(\S+)',header,re.M) == [ORDER['version']]
assert f'const VERSION = "{ORDER["version"]}"' in body
raw = 'https://raw.githubusercontent.com/Virojet/Indian-Optimization/main/'
assert re.findall(r'^// @name\s+(.+)$', header, re.M) == ['Indian Optimization']
assert re.findall(r'^// @downloadURL\s+(\S+)', header, re.M) == [raw+'Indian-Optimization.user.js']
assert re.findall(r'^// @updateURL\s+(\S+)', header, re.M) == [raw+'Indian-Optimization.meta.js']
assert re.findall(r'^// @icon\s+(\S+)', header, re.M) == [raw+'assets/icon.svg']
assert 'corner-buttons' in body and 'showModal()' in body
for forbidden in ('#settings', 'settings_misc', 'showSettingsPopup', 'onSettingToggled', 'misc_button'):
    assert forbidden not in body, forbidden
assert '@require' not in header and '@grant        none' in header and '@run-at       document-start' in header
assert 'if (window.ssIndianOptimization || window.top !== window) return;' in body
assert 'window.ssIndianOptimization =' in body and 'window.ssModMenuQueue' in body
assert not re.search(r'__probeClient|__lpWrap|testHooks|requestPointerLock|ssbHideScope|\.innerHTML|new Function\b|\beval\(|\bXMLHttpRequest\b|\.onEngine\(|\bWebSocket\b|\.sendBeacon|__ssbPatches|\bTODO\b',body)
before, rest = body.split('// install-counter:begin')
counter, after = rest.split('// install-counter:end')
writes = r'\blocalStorage\.(?:setItem|removeItem|clear)\(([^,)]*)'
assert re.findall(writes, before + after) == ['STORE']
assert re.findall(writes, counter) == ['key', 'key']
assert 'const key = "ssIndianOptimization-install-counted";' in counter
assert len(re.findall(r'\bfetch\s*\(', body)) == 1
assert 'fetch("https://abacus.jasoncameron.dev/hit/virojet-indian-optimization/installs", {' in counter
assert 'credentials: "omit"' in counter and 'referrerPolicy: "no-referrer"' in counter
for term in ('makeFaceCache(', 'faceRanges(', 'dynamicViews.get(storage)', 'isPlainMapShadow(', 'startChecks(', 'multiDrawElementsWEBGL', 't: "ready"'):
    assert term in body, term
b = text.encode('utf8')
subprocess.run(['node', '--check', '-'], input=b, check=True)
out = ROOT / 'Indian-Optimization.user.js'
out.write_bytes(b)
(ROOT / 'Indian-Optimization.meta.js').write_bytes((header + '// ==/UserScript==\n').encode('utf8'))
print(ORDER['version'], len(b), 'bytes', hashlib.sha256(b).hexdigest(), out.name)

# Greasy Fork serves its own updates. Exclude the GitHub install badge request
# and its storage flag while leaving every rendering and control function intact.
gf_header, removed = re.subn(r'^// @(?:updateURL|downloadURL)\s+\S+\n', '', header, flags=re.M)
assert removed == 2
gf_body = before.rstrip() + '\n' + after.lstrip('\n')
notice = (' The GitHub edition\n'
          ' * records one install for the README badge. See Privacy in the README.')
assert gf_body.count(notice) == 1
gf_body = gf_body.replace(notice, '')
gf_text = gf_header + '// ==/UserScript==\n' + gf_body
assert not re.search(r'@updateURL|@downloadURL|@antifeature|abacus\.|install-count|scheduleInstall|\bfetch\s*\(', gf_text, re.I)
assert re.findall(writes, gf_body) == ['STORE']
gf = gf_text.encode('utf8')
subprocess.run(['node', '--check', '-'], input=gf, check=True)
gf_out = ROOT / 'greasyfork' / out.name
gf_out.parent.mkdir(exist_ok=True)
gf_out.write_bytes(gf)
print(ORDER['version'], len(gf), 'bytes', hashlib.sha256(gf).hexdigest(), gf_out.relative_to(ROOT))
