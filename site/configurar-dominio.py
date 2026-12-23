#!/usr/bin/env python3
"""Uso: python3 configurar-dominio.py https://seudominio.com.br"""
import re, sys, pathlib
if len(sys.argv) != 2 or not re.fullmatch(r'https://[A-Za-z0-9.-]+(/[A-Za-z0-9._~/-]*)?', sys.argv[1]):
    sys.exit(__doc__)
base = sys.argv[1].rstrip('/') + '/'
raiz = pathlib.Path(__file__).parent
idx = raiz / 'index.html'
h = idx.read_text(encoding='utf-8')
h = re.sub(r'<!-- DOMINIO.*?-->|<!--dom-->.*?<!--/dom-->',
           lambda _: f'<!--dom--><link rel="canonical" href="{base}"><meta property="og:url" content="{base}"><!--/dom-->', h, flags=re.S)
h = re.sub(r'(<meta property="og:image" content=")[^"]*(")', lambda m: f'{m[1]}{base}img/og.jpg{m[2]}', h)
idx.write_text(h, encoding='utf-8')
(raiz / 'robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {base}sitemap.xml\n', encoding='utf-8')
(raiz / 'sitemap.xml').write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>{base}</loc></url></urlset>\n', encoding='utf-8')
print('Domínio configurado:', base)
