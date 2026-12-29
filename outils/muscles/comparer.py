"""Compare deux audits règle par règle (fichiers écrits par audit.py --json) : tableaux en Markdown.

    python outils/muscles/comparer.py avant.json apres.json [--md outils/muscles/comparaison.md]"""
import argparse, json
from collections import Counter, defaultdict

p = argparse.ArgumentParser(); p.add_argument('avant'); p.add_argument('apres'); p.add_argument('--md'); o = p.parse_args()
A, B = ([r for r in json.load(open(f, encoding='utf8'))] for f in (o.avant, o.apres))

def cles(L):
    """une clé par règle, même si deux règles d'un muscle ont le même texte"""
    n = Counter(); R = {}
    for r in L:
        k = (r['region'], r['muscle'], r['cote'], r['regle'], r['txt']); R[k + (n[k],)] = r; n[k] += 1
    return R
A, B = cles(A), cles(B); T = []; COTE = {'l': 'gauche', 'r': 'droite'}
# « surface » n'existe que pour un muscle déplacé : à part, pour comparer les mêmes règles
C = [k for k in A if k in B]; seul = [k for k in B if k not in A]
def table(titre, f, S):
    T.extend([f'| {titre} | Règles | Tenues avant | Tenues après | Gagnées | Perdues |', '|---|---|---|---|---|---|'])
    G = defaultdict(list)
    for k in S: G[f(k)].append(k)
    for g in sorted(G) + ['**Total**']:
        L = S if g == '**Total**' else G[g]; a = [A[k]['ok'] for k in L]; b = [B[k]['ok'] for k in L]
        T.append(f"| {g} | {len(L)} | {sum(a)} | {sum(b)} | {sum(y and not x for x, y in zip(a, b))} | {sum(x and not y for x, y in zip(a, b))} |")
    T.append('')
T += ['# Comparaison règle par règle', '', 'Mêmes règles, mêmes mesures : avant et après la correction des noms et des formes.', '']
table('Région et côté', lambda k: f'{k[0]}, {COTE.get(k[2], k[2])}', C); table('Sorte de règle', lambda k: k[3], C)
if seul: T += [f"Règles qui n'existent qu'après (surface lisse, pour les muscles déplacés) : {sum(B[k]['ok'] for k in seul)} tenues sur {len(seul)}.", '']
for titre, S in (('Règles perdues', [k for k in C if A[k]['ok'] and not B[k]['ok']]), ('Surfaces encore plissées', [k for k in seul if not B[k]['ok']]), ('Règles gagnées', [k for k in C if B[k]['ok'] and not A[k]['ok']])):
    T += [f'## {titre} ({len(S)})', '']
    for k in sorted(S): T.append(f"- {k[1]}, {COTE.get(k[2], k[2])}, `{k[3]}` : {k[4]} ({(A[k]['mesure'] + ' → ') if k in A else ''}{B[k]['mesure']})")
    T.append('')
T = '\n'.join(T)
if o.md: open(o.md, 'w', encoding='utf8').write(T)
print(T[:T.index('## ')] if '## ' in T else T)
