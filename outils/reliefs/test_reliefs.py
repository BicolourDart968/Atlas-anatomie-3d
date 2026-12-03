"""Contrôle rapide de la répartition des reliefs entre maillages : python outils/reliefs/test_reliefs.py"""
import cuire

g = {'temporal': {'noeud': 'Temporal bone.l', 'maillages': ['Temporal bone.l', 'Temporal bone.r', 'Frontal bone'],
                  'maillages_os': ['Temporal bone.l', 'Temporal bone.r'], 'reliefs': {
    'fosse': {'forme': 'zone', 'spheres': [[.06, 1.6, 0, .01]], 'maillages': ['Temporal bone.l', 'Temporal bone.r', 'Frontal bone']},
    'meat': {'forme': 'zone', 'spheres': [[.07, 1.55, 0, .005]]}}}}
# os médian : seulement le relief qui le cite, plus sa copie miroir
r = cuire.reliefs_du_maillage(g, (['temporal'], 'Frontal bone', False), {'Frontal bone'})
assert list(r) == ['temporal/fosse', 'temporal/fosse~'] and r['temporal/fosse~']['spheres'][0][0] == -.06, r
# os pair : tous ses reliefs, sans miroir (le maillage droit est lui-même mis en miroir)
r = cuire.reliefs_du_maillage(g, (['temporal'], 'Temporal bone.l', False), {'Temporal bone.l', 'Temporal bone.r'})
assert list(r) == ['temporal/fosse', 'temporal/meat'], r
# éléments : une primitive par élément, champs du relief hérités
e = list(cuire.deplier({'pe': {'hauteur': .001, 'forme': 'courbe', 'elements': [{'points': [[0, 0, 0]]}, {'points': [[1, 0, 0]]}]}}))
assert len(e) == 2 and e[1][1]['hauteur'] == .001 and e[1][1]['points'] == [[1, 0, 0]]
print('ok')
