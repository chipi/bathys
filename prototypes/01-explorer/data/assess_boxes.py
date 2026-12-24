"""Cost of candidate detail boxes, before any download: the EOX Sentinel-2 tiles each would need (levels 6-13 near the coast, as
prepare_eox.plan counts them) and the sea tiles at level 11, for the owner's choice of new places.

  .venv/bin/python assess_boxes.py > <out>
"""
import prepare_eox as E

CANDIDATES = {
    # Australia (owner asked for the whole Great Barrier Reef and Ningaloo)
    "great_barrier_reef": (142.3, 153.8, -24.8, -10.0),
    "ningaloo": (113.3, 114.4, -23.5, -21.6),
    # Coral Triangle
    "komodo": (119.2, 120.2, -9.0, -8.2),
    "bunaken_lembeh": (124.6, 125.4, 1.2, 1.9),
    "wakatobi": (123.3, 124.3, -6.4, -5.2),
    "alor": (124.0, 125.3, -8.6, -8.0),
    "banda": (129.5, 130.2, -4.8, -4.3),
    "tubbataha": (119.7, 120.2, 8.7, 9.1),
    "anilao_verde": (120.6, 121.3, 13.5, 13.9),
    "sipadan": (118.5, 118.9, 4.0, 4.4),
    "kimbe_bay": (150.0, 150.8, -5.6, -5.0),
    "milne_bay": (149.9, 151.3, -10.8, -10.0),
    # Mexico, Baja California and the Pacific islands
    "cabo_pulmo_los_cabos": (-110.0, -109.3, 22.8, 23.6),
    "la_paz_espiritu_santo": (-110.7, -110.1, 24.1, 24.8),
    "midriff_islands": (-113.7, -112.0, 28.5, 29.7),
    "revillagigedo": (-112.9, -110.6, 18.2, 19.4),
    "guadalupe": (-118.5, -118.1, 28.8, 29.3),
}

for name, box in CANDIDATES.items():
    r = dict(box=box, s2_max=13, s2_band=3)
    s2 = sum(len(E.tiles_for(r, L)) for L in range(6, 14))
    w, e, s, n = box
    span = 180 / 2 ** 11
    sea11 = (int((e + 180) / span) - int((w + 180) / span) + 1) * (int((90 - s) / span) - int((90 - n) / span) + 1)
    print(f"{name:24s} box {box}  Sentinel-2 tiles {s2:7d}  (~{s2 * 12.6 / 1000:.0f} MB, ~{s2 / 9.5 / 60:.0f} min)  sea tiles at level 11 {sea11:6d}", flush=True)
