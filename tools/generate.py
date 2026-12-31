#!/usr/bin/env python3
"""Genera los modelos 3D (GLB) y js/products.js a partir de data/products.json.

Uso:  pip install trimesh numpy
      python3 tools/generate.py

Cada variante con medidas produce models/<codigo>.glb en metros, con el origen
en el centro de la base (la caja “se apoya” en el piso al verla en AR).
"""
import json, math, pathlib
import numpy as np
import trimesh
from trimesh.visual.material import PBRMaterial
from trimesh.visual import TextureVisuals

ROOT = pathlib.Path(__file__).resolve().parent.parent
COLORS = {"rojo": "#DD241D", "blanco": "#F6F2EF", "negro": "#25201F", "dorad": "#C9A24B",
          "plata": "#B9BDC3", "caramelo": "#A8672B"}
K = 0.01  # cm -> m

def rgba(name):
    n = (name or "").lower()
    hx = next((v for k, v in COLORS.items() if n.startswith(k)), COLORS["dorad"])
    return [int(hx[i:i+2], 16) / 255 for i in (1, 3, 5)] + [1.0]

def paint(mesh, color, rough=0.55, metal=0.05):
    mesh.visual = TextureVisuals(material=PBRMaterial(
        baseColorFactor=rgba(color), roughnessFactor=rough, metallicFactor=metal))
    return mesh

def box(w, h, d, y, color, rough=0.55):
    m = trimesh.creation.box(extents=(w, h, d))
    m.apply_translation((0, y, 0))
    return paint(m, color, rough)

def cyl(r, h, y, color, rough=0.55):
    m = trimesh.creation.cylinder(radius=r, height=h, sections=72)
    m.apply_transform(trimesh.transformations.rotation_matrix(-math.pi / 2, (1, 0, 0)))
    m.apply_translation((0, y, 0))
    return paint(m, color, rough)

def bow(parts, color, top, s):
    for sign in (-1, 1):
        m = trimesh.creation.icosphere(subdivisions=3, radius=s)
        m.apply_transform(np.diag([1.4, 0.5, 0.7, 1]))
        m.apply_transform(trimesh.transformations.rotation_matrix(-sign * 0.35, (0, 0, 1)))
        m.apply_translation((sign * s * 1.1, top + s * 0.25, 0))
        parts.append(paint(m, color, 0.4))
    k = trimesh.creation.icosphere(subdivisions=2, radius=s * 0.5)
    k.apply_translation((0, top + s * 0.3, 0))
    parts.append(paint(k, color, 0.4))

def build(p, v):
    body, lid = v["color"], v.get("tapa", v["color"])
    rib = v.get("liston") or lid
    parts = []
    if p["shape"] == "circ":
        D, H = p["size"][0] * K, p["size"][1] * K
        lh, rd = H * 0.38, D / 2
        parts += [cyl(rd * .97, H - lh, (H - lh) / 2, body),
                  cyl(rd, lh, H - lh / 2, lid, 0.4),
                  cyl(rd * .985, H * .18, (H - lh) * .5, rib, 0.4)]
        bow(parts, rib, H, D * .16)
    else:
        L, W, H = (x * K for x in p["size"])
        lh, t = H * .3, min(L, W) * .1
        parts += [box(L * .98, H - lh, W * .98, (H - lh) / 2, body),
                  box(L, lh, W, H - lh / 2, lid, 0.4),
                  box(t, H + .002, W + .004, H / 2, rib, 0.4),
                  box(L + .004, H + .002, t, H / 2, rib, 0.4)]
        bow(parts, rib, H + .002, min(L, W) * .09)
    scene = trimesh.Scene()
    for i, m in enumerate(parts):
        scene.add_geometry(m, node_name=f"part{i}", geom_name=f"part{i}")
    return scene

def main():
    data = json.loads((ROOT / "data/products.json").read_text(encoding="utf-8"))
    out = ROOT / "models"
    out.mkdir(exist_ok=True)
    n = 0
    for p in data["products"]:
        if not p.get("size"):
            continue
        for v in p["variants"]:
            (out / f"{v['code']}.glb").write_bytes(build(p, v).export(file_type="glb"))
            n += 1
    (ROOT / "js/products.js").write_text(
        "window.MDEP = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
    print(f"{n} modelos GLB generados en models/ y js/products.js actualizado")

if __name__ == "__main__":
    main()
