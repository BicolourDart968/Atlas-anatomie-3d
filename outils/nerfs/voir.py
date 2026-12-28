"""Capture de nerfs avec leurs voisins, déplacements de data/nerfs.json compris : une seule à la fois (verrou), pour ne pas geler le PC.
    python outils/nerfs/voir.py --nom median --montre "Median nerve;Brachial artery;Humerus" --cadre "Humerus" --cote l --vues av,d
Mêmes options que outils/ajouts-voir.mjs (--centre x,y,z --champ mm, --selection "Id", --taille LxH, vues « azimut:élévation »).
Images dans outils/captures/ajouts/<nom>-<vue>.png."""
import os, subprocess, sys, tempfile, time
from geo import ROOT
V = os.path.join(tempfile.gettempdir(), 'atlas-nerfs-capture.lock')
while True:
    try: os.close(os.open(V, os.O_CREAT | os.O_EXCL)); break
    except (FileExistsError, PermissionError):
        try:
            if time.time() - os.path.getmtime(V) > 180: os.remove(V)
        except OSError: pass
        time.sleep(.5)
try: sys.exit(subprocess.run(['node', 'outils/ajouts-voir.mjs', 'tout', 'zzzz', *sys.argv[1:]], cwd=ROOT, creationflags=getattr(subprocess, 'BELOW_NORMAL_PRIORITY_CLASS', 0)).returncode)
finally: os.remove(V)
