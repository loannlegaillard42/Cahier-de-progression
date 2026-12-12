import json, struct, sys
d = open(sys.argv[1], "rb").read()
magic, ver, total = struct.unpack("<4sII", d[:12]); print("en-tête", magic, ver, total, len(d))
o = 12; chunks = []
while o < len(d):
    l, t = struct.unpack("<I4s", d[o:o+8]); chunks.append((t, d[o+8:o+8+l])); o += 8 + l
J = json.loads(chunks[0][1]); B = chunks[1][1] if len(chunks) > 1 else b""
print("chunks", [(t, len(c)) for t, c in chunks])
print("asset", J.get("asset")); print("extensionsUsed", J.get("extensionsUsed"), "required", J.get("extensionsRequired"))
for k in ["scenes","nodes","meshes","materials","textures","images","samplers","skins","animations","accessors","bufferViews","cameras"]:
    print(k, len(J.get(k, [])))
print("scene nodes", J.get("scenes"))
for i, n in enumerate(J.get("nodes", [])): print("node", i, {k: v for k, v in n.items()})
tri = 0
for mi, m in enumerate(J["meshes"]):
    for p in m["primitives"]:
        a = J["accessors"][p["attributes"]["POSITION"]]; idx = p.get("indices")
        n = (J["accessors"][idx]["count"] // 3) if idx is not None else a["count"] // 3; tri += n
        print("mesh", mi, m.get("name"), "attrs", list(p["attributes"]), "verts", a["count"], "tris", n, "mode", p.get("mode", 4), "mat", p.get("material"), "min", a.get("min"), "max", a.get("max"), "ext", p.get("extensions"))
print("triangles total", tri)
for i, m in enumerate(J.get("materials", [])): print("material", i, json.dumps(m)[:400])
for i, im in enumerate(J.get("images", [])):
    bv = J["bufferViews"][im["bufferView"]] if "bufferView" in im else None
    print("image", i, im.get("mimeType"), im.get("name"), bv and bv["byteLength"], im.get("uri", "")[:60])
    if bv:
        raw = B[bv.get("byteOffset", 0): bv.get("byteOffset", 0) + bv["byteLength"]]
        if raw[:8] == b"\x89PNG\r\n\x1a\n": w, h = struct.unpack(">II", raw[16:24]); print("   png", w, h)
        open(f"{sys.argv[2]}/image{i}" + (".png" if raw[:4] == b"\x89PNG" else ".jpg" if raw[:2] == b"\xff\xd8" else ".webp" if raw[8:12] == b"WEBP" else ".bin"), "wb").write(raw)
for i, a in enumerate(J.get("animations", [])): print("animation", i, a.get("name"), len(a["channels"]), "canaux", [c["target"].get("path") for c in a["channels"]][:8])
for i, s in enumerate(J.get("skins", [])): print("skin", i, len(s["joints"]), "os")
