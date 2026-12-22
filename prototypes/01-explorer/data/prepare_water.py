"""Pack the Copernicus Marine daily subsets in raw/cmems/ for the explorer apps.

tiles/water/<area>.bin   int16, layout [var][depth][lat][lon], var order thetao*100, uo*1000, vo*1000
                         (-32768 = no data: land or below the model's seafloor), lat and lon ascending
tiles/water/manifest.json  grid, depth levels, date, dataset ids, curtain lines.

Generated using E.U. Copernicus Marine Service Information; DOI 10.48670/moi-00016.
"""
import json
from pathlib import Path
import numpy as np
import xarray as xr

HERE = Path(__file__).parent
OUT = HERE / "tiles" / "water"
OUT.mkdir(parents=True, exist_ok=True)
# one fixed line per area (lon, lat) -> (lon, lat); see README for why
LINES = {
    "azores": [[-31.5, 37.0], [-26.5, 37.0]],        # E-W across the ridge
    "challenger": [[142.10, 11.56], [142.30, 11.10]],  # across the trench (axis runs ENE)
    "gibraltar": [[-6.6, 35.93], [-5.2, 35.93]],      # W-E along the strait
}
man = {"date": "2026-12-20", "product": "GLOBAL_ANALYSISFORECAST_PHY_001_024", "doi": "10.48670/moi-00016",
       "datasets": {"thetao": "cmems_mod_glo_phy-thetao_anfc_0.083deg_P1D-m", "uo_vo": "cmems_mod_glo_phy-cur_anfc_0.083deg_P1D-m"},
       "dataset_version": "202406", "areas": {}}
for area, line in LINES.items():
    t = xr.open_dataset(HERE / "raw/cmems" / f"{area}_thetao.nc")
    c = xr.open_dataset(HERE / "raw/cmems" / f"{area}_cur.nc")
    T = t.thetao.isel(time=0).values; U = c.uo.isel(time=0).values; V = c.vo.isel(time=0).values
    def q(a, s):
        return np.where(np.isnan(a), -32768, np.round(a * s)).astype("<i2")
    buf = np.concatenate([q(T, 100).ravel(), q(U, 1000).ravel(), q(V, 1000).ravel()])
    (OUT / f"{area}.bin").write_bytes(buf.tobytes())
    lon = t.longitude.values; lat = t.latitude.values
    man["areas"][area] = dict(nlon=len(lon), nlat=len(lat), lon0=float(lon[0]), lat0=float(lat[0]),
                              dlon=float(lon[1] - lon[0]), dlat=float(lat[1] - lat[0]), depths=[round(float(d), 3) for d in t.depth.values],
                              tmin=float(np.nanmin(T)), tmax=float(np.nanmax(T)), umax=float(np.nanmax(np.hypot(U, V))), line=line)
def grid_of(d):
    lon = d.longitude.values; lat = d.latitude.values
    return dict(nlon=len(lon), nlat=len(lat), lon0=float(lon[0]), lat0=float(lat[0]), dlon=float(lon[1] - lon[0]), dlat=float(lat[1] - lat[0]),
                depths=[round(float(x), 3) for x in d.depth.values])


# further layers on their own grids and depth levels: (file suffix, variable, dataset, scale, transform)
man["layers"] = {
    "salinity": dict(suffix="so", var="so", dataset="cmems_mod_glo_phy-so_anfc_0.083deg_P1D-m", version="202406", doi="10.48670/moi-00016", scale=100, areas={}),
    "oxygen": dict(suffix="o2", var="o2", dataset="cmems_mod_glo_bgc-bio_anfc_0.25deg_P1D-m", version="202311", doi="10.48670/moi-00015", scale=10, areas={}),
    "chlorophyll": dict(suffix="chl", var="chl", dataset="cmems_mod_glo_bgc-pft_anfc_0.25deg_P1D-m", version="202311", doi="10.48670/moi-00015", scale=1000, log10=True, areas={}),
}
for lname, L in man["layers"].items():
    for area in LINES:
        d = xr.open_dataset(HERE / "raw/cmems" / f"{area}_{L['suffix']}.nc")
        a = d[L["var"]].isel(time=0).values.astype("float64")
        if L.get("log10"):
            a = np.log10(np.maximum(a, 1e-4))
        (OUT / f"{area}_{L['suffix']}.bin").write_bytes(np.where(np.isnan(a), -32768, np.round(a * L["scale"])).astype("<i2").tobytes())
        L["areas"][area] = dict(grid_of(d), vmin=float(np.nanmin(a)), vmax=float(np.nanmax(a)))
(OUT / "manifest.json").write_text(json.dumps(man, indent=1))
print({a: (OUT / f"{a}.bin").stat().st_size for a in LINES})
