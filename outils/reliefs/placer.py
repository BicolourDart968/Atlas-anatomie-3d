"""Placement des reliefs d'un os : calcule les primitives (points de contrôle sur la surface) et les
écrit dans data/reliefs-geo/<os>.json.

    python outils/reliefs/placer.py --os femur

Chaque os a son module placeurs/<os>.py, avec une fonction placer(js, b) qui renvoie {clé: primitive}.
Un relief marqué "fige": true dans le fichier de l'os (retouché à la main) n'est pas recalculé. Les profils
par défaut viennent de PROFILS selon le type ; une fonction de placement peut les préciser.
Le placement se fait sur le maillage détaillé (models), dans le repère monde du côté gauche."""
import argparse
import importlib
import json
import os
import sys

import normales
from osmod import ICI, RACINE, cache_glb, fiche_os

DOSSIER = os.path.join(RACINE, 'data', 'reliefs-geo')
REPERE = 'monde du modèle, côté gauche (x > 0), mètres'

# largeur (m, support total du profil), hauteur (m, + saillie, - creux), rugosité (0..1)
PROFILS = {
    'ligne': dict(largeur=.004, hauteur=.0007),
    'crete': dict(largeur=.010, hauteur=.0015),
    'sillon': dict(largeur=.003, hauteur=-.0005),
    'suture': dict(largeur=.002, hauteur=-.0003),
    'tubercule': dict(hauteur=.001),
    'tuberosite': dict(largeur=.012, hauteur=.0012, rugosite=.6),
    'epine': dict(hauteur=.0015),
    'processus': dict(hauteur=0),
    'fosse': dict(hauteur=-.001),
    'foramen': dict(hauteur=-.0015),
    'incisure': dict(hauteur=0),
    'surface_articulaire': dict(hauteur=0),
}


def placeur(cle):
    if not os.path.exists(os.path.join(ICI, 'placeurs', cle + '.py')):
        sys.exit(f'pas de placeurs/{cle}.py : écrivez-le (modèle : placeurs/femur.py) ou les points à la main')
    return importlib.import_module('placeurs.' + cle).placer


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--os', action='append', required=True, help='clé de l\'os dans data/reliefs.json (répétable)')
    args = ap.parse_args()
    js, b = cache_glb('models')
    os.makedirs(DOSSIER, exist_ok=True)
    for cle in args.os:
        fiche = fiche_os(cle)
        prims = placeur(cle)(js, b)
        chemin = os.path.join(DOSSIER, cle + '.json')
        ancien = json.load(open(chemin, encoding='utf8'))['reliefs'] if os.path.exists(chemin) else {}
        reliefs = {}
        for r in fiche['reliefs']:
            k = r['cle']
            if ancien.get(k, {}).get('fige'):
                reliefs[k] = ancien[k]
            elif k in prims:
                reliefs[k] = {**PROFILS.get(r['type'], {}), **prims[k], 'type': r['type']}
            else:
                print('  sans primitive :', k)
                continue
            # nom affiché et relief parent (sélection : « parent — partie »)
            parent = next((c for rel in r['relations'] if rel['type'] == 'fait_partie_de'
                           for c in rel['cibles'] if '/' not in c), None)
            reliefs[k].update(nom=r['nom'], parent=parent)
            # relief à cheval sur d'autres os (fosse temporale) : ses maillages propres
            if r.get('maillages'):
                reliefs[k]['maillages'] = r['maillages']
        inconnus = set(prims) - {r['cle'] for r in fiche['reliefs']}
        if inconnus:
            print('  clés absentes de data/reliefs.json, ignorées :', ', '.join(sorted(inconnus)))
        noeud = next(m for m in fiche['maillages'] if not m.endswith('.r'))
        maillages = list(dict.fromkeys(fiche['maillages'] + [m for r in fiche['reliefs'] for m in r.get('maillages') or []]))
        d = {'version': 1, 'repere': REPERE, 'noeud': noeud, 'maillages': maillages}
        if maillages != fiche['maillages']:
            d['maillages_os'] = fiche['maillages']  # maillages des reliefs qui n'en déclarent pas
        with open(chemin, 'w', encoding='utf8', newline='\n') as f:
            json.dump(normales.ajouter({**d, 'reliefs': reliefs}, js, b), f, ensure_ascii=False, indent=1)
        print(f'{cle} : {len(reliefs)}/{len(fiche["reliefs"])} reliefs placés -> {os.path.relpath(chemin, RACINE)}')


if __name__ == '__main__':
    main()
