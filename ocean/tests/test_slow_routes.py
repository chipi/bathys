"""The routes carry a product's layers as they carry a figure's frames: only once its dataset is
cleared."""

import numpy as np

from bathys_ocean import products


def test_a_layer_is_served_only_once_its_dataset_is_cleared(http, tmp_path, monkeypatch):
    from datetime import date

    from podcast_scraper.db.engines import rw_engine

    from bathys_ocean import interactive_build as built, sea_slices
    from bathys_ocean.tables import ocean_dataset

    monkeypatch.setenv("OCEAN_DATA_DIR", str(tmp_path))
    out = built.bundles_dir(tmp_path)
    layers = {"floor": {"floor": np.array([[5, 6, 4]], "u1")}}
    bundle = products.write(out, "sea-slices", "v", [{"file": "a"}], {}, layers)
    products.stand(out, bundle, sea_slices.DATASET, date(1955, 1, 1), date(2022, 12, 31))
    url = "/api/app/ocean/interactive/sea-slices"
    layer = f"{url}/layers/floor?rev={bundle.rev}"

    assert http.get(layer).status_code == 404
    with rw_engine().begin() as conn:
        conn.execute(
            ocean_dataset.update()
            .where(ocean_dataset.c.dataset_id == sea_slices.DATASET.dataset_id)
            .values(show="yes")
        )
    assert http.get(url).json()["data"]["layers"]["floor"][0]["shape"] == [1, 3]
    answer = http.get(layer)
    assert answer.status_code == 200 and list(answer.content) == [5, 1, 254]
    assert http.get(f"{url}/layers/nothing?rev={bundle.rev}").status_code == 404
    assert http.get(f"{url}/layers/floor?rev=../x").status_code == 404
