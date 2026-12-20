#!/usr/bin/env python3
"""Összeállítja a horgony-audit-v0.4.html egyfájlos alkalmazást a src/ darabokból."""
import pathlib
here = pathlib.Path(__file__).resolve().parent
src = here / 'src'
html = (src / 'template.html').read_text(encoding='utf-8')
html = html.replace('/*__CORE__*/', (src / 'core.js').read_text(encoding='utf-8'))
html = html.replace('/*__APP__*/', (src / 'app.js').read_text(encoding='utf-8'))
assert '</script' not in (src / 'core.js').read_text(encoding='utf-8') + (src / 'app.js').read_text(encoding='utf-8')
(here / 'horgony-audit-v0.4.html').write_text(html, encoding='utf-8')
print('OK', len(html.encode('utf-8')), 'bytes')
