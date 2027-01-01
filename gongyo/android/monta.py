"""Prepara assets/ e os ícones do aplicativo a partir de gongyo/index.html. Uso: python3 monta.py <pasta de saída>"""
import os, re, subprocess, sys, urllib.request
aqui = os.path.dirname(os.path.abspath(__file__)); fora = sys.argv[1]; ass = f'{fora}/assets'
os.makedirs(f'{ass}/fontes', exist_ok=True)
UA = {'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36'}
def baixa(u): return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40).read()
t = open(f'{aqui}/../index.html', encoding='utf-8').read(); css = ''; n = 0
elos = re.findall(r'<link rel="stylesheet" href="(https://fonts\.googleapis\.com/[^"]+)">\n', t); assert len(elos) == 3
for u in elos:
    c = baixa(u).decode()
    for bloco in re.findall(r'(?:/\* ([\w\[\]-]+) \*/\s*)?(@font-face \{.*?\})', c, re.S):
        if bloco[0] and bloco[0] not in ('latin', 'latin-ext'): continue
        f = re.search(r'url\((https://[^)]+)\)', bloco[1]).group(1)
        open(f'{ass}/fontes/{n}.woff2', 'wb').write(baixa(f)); css += bloco[1].replace(f, f'{n}.woff2') + '\n'; n += 1
open(f'{ass}/fontes/fontes.css', 'w').write(css)
t = re.sub(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com/[^"]+">\n', '', t)
t = t.replace('<meta name="viewport"', '<script src="aparelho.js"></script>\n<link rel="stylesheet" href="fontes/fontes.css">\n<meta name="viewport"', 1)
assert 'aparelho.js' in t and 'https://fonts' not in t
open(f'{ass}/index.html', 'w', encoding='utf-8').write(t)
open(f'{ass}/aparelho.js', 'w').write(open(f'{aqui}/aparelho.js').read())
print(n, 'fontes')
