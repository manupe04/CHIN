"""Entry point: exec this inside Blender to (re)load all helper modules into one namespace."""
B = r"C:\workspace\projects\CHIN\blender\scripts\\"
for _f in ("common.py", "materials.py", "faces.py", "table.py", "room.py", "cards.py", "powerups.py", "fx.py"):
    try:
        exec(open(B + _f, encoding="utf8").read())
    except FileNotFoundError:
        pass
