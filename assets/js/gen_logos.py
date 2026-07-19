import base64, io, os
def enc(path, mime):
    with open(path,"rb") as f:
        return "data:%s;base64,%s" % (mime, base64.b64encode(f.read()).decode())
neuro = enc("assets/img/logo-neurodinamia.png","image/png")
innova = enc("assets/img/logo-neuroinnova.jpg","image/jpeg")
with io.open("assets/js/logos.js","w",encoding="utf-8") as out:
    out.write("/*\n")
    out.write(" * logos.js — Logos institucionales embebidos como Data URI (base64).\n")
    out.write(" * Archivo AUTOGENERADO. No editar a mano.\n")
    out.write(" * Para reemplazar los logos: cambie los archivos en assets/img/ y regenere este archivo\n")
    out.write(" * con  python assets/js/gen_logos.py  (o pegue nuevos Data URI abajo).\n")
    out.write(" */\n")
    out.write("window.LOGOS = {\n")
    out.write('  neurodinamia: "%s",\n' % neuro)
    out.write('  neuroinnova: "%s"\n' % innova)
    out.write("};\n")
print("neurodinamia bytes:", len(neuro), "| neuroinnova bytes:", len(innova))
print("wrote assets/js/logos.js")
