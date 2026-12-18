"""Pone en cada imagen de la landing una versión sacada de su contenido (/img/x.webp?v=1a2b3c4d).

Sin eso, quien ya visitó la página sigue viendo la imagen anterior hasta 4 horas.
    python .github/versiones.py            las actualiza
    python .github/versiones.py --revisar  sólo avisa si falta alguna
"""
import hashlib
import pathlib
import re
import sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
PAGINAS = ("index.html", "en/index.html", "simulacro-de-retiro/index.html", "en/mock-recall/index.html", "404.html")
# Sólo este sitio, nunca una dirección completa. Las portadas de videos no: site.js las pide por el id de YouTube, que ya cambia con el video.
IMAGEN = re.compile(r'(?<=[" ])/img/(?!videos/)[\w./-]+\.(?:webp|png|jpg|svg)(?:\?v=\w+)?(?=[" ])')


def con_version(hallada):
    ruta = hallada.group(0).split("?")[0]
    return ruta + "?v=" + hashlib.sha256((RAIZ / ruta[1:]).read_bytes()).hexdigest()[:8]


viejas = []
for nombre in PAGINAS:
    pagina = RAIZ / nombre
    antes = pagina.read_bytes().decode("utf-8")
    despues = IMAGEN.sub(con_version, antes)
    if despues != antes:
        viejas.append(nombre)
        if "--revisar" not in sys.argv:
            pagina.write_bytes(despues.encode("utf-8"))
print("Sin cambios." if not viejas else ("Desactualizadas: " if "--revisar" in sys.argv else "Actualizadas: ") + ", ".join(viejas))
sys.exit(bool(viejas) and "--revisar" in sys.argv)
