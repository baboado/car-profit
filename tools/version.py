"""Run before putting changes online: tells phones there is a new version."""
import hashlib, pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
files = ['index.html', 'style.css', 'manifest.webmanifest']
files += sorted(p.relative_to(root).as_posix() for folder, kind in (('js', '*.js'), ('icons', '*.png')) for p in (root / folder).glob(kind))
digest = hashlib.sha256()
for name in files:
    digest.update(name.encode() + (root / name).read_bytes())
version = digest.hexdigest()[:10]

sw = root / 'sw.js'
text = sw.read_text()
text = re.sub(r"const VERSION = '.*?';", f"const VERSION = '{version}';", text)
listed = ''.join(f"  '{name}',\n" for name in ['./'] + files)
text = re.sub(r"const FILES = \[.*?\];", lambda m: f"const FILES = [\n{listed}];", text, flags=re.S)
sw.write_text(text)
print('Version', version, 'with', len(files), 'files')
