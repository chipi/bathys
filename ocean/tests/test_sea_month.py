"""The reading of the mapped floats and the usual of a month, on a made-up record of a few
cells."""

import gzip
import shutil
from datetime import date
from pathlib import Path

import httpx
import netCDF4
import numpy as np
import pytest

from bathys_ocean import sea_month

PRESSURE, LAT = [10.0, 100.0], [-0.5, 0.5]
#: As the provider writes them: eastwards from 20 E.
LON = [20.5, 140.5, 260.5, 379.5]
MEAN = np.array([20.0, 10.0])[:, None, None] * np.ones((2, 2, 4))


def write(path: Path, anomalies: np.ndarray, mean: np.ndarray | None = None) -> None:
    plain = path.with_suffix("")
    with netCDF4.Dataset(plain, "w", format="NETCDF3_CLASSIC") as ds:
        for name, values in (("PRESSURE", PRESSURE), ("LATITUDE", LAT), ("LONGITUDE", LON)):
            ds.createDimension(name, len(values))
            ds.createVariable(name, "f4", (name,))[:] = values
        ds.createDimension("TIME", len(anomalies))
        grid = ("PRESSURE", "LATITUDE", "LONGITUDE")
        if mean is not None:
            ds.createVariable("ARGO_TEMPERATURE_MEAN", "f4", grid)[:] = mean
        ds.createVariable("ARGO_TEMPERATURE_ANOMALY", "f4", ("TIME",) + grid)[:] = anomalies
    with plain.open("rb") as source, gzip.open(path, "wb") as out:
        shutil.copyfileobj(source, out)
    plain.unlink()


def record() -> np.ndarray:
    """Fifteen years: each month adds its number in tenths, each year a little that averages
    to nothing."""
    month = np.arange(180) % 12 + 1
    year = np.arange(180) // 12 - 7
    anomalies = (month / 10 + year / 100)[:, None, None, None] * np.ones((180, 2, 2, 4))
    # A cell with no value, as land is.
    anomalies[:, :, 1, 0] = -999.0
    return anomalies.astype("f4")


class Provider:
    def __init__(self, folder: Path, months=((2026, 11, 1.5),)):
        self.asked: list[str] = []
        self.folder = folder
        write(folder / sea_month.RECORD, record(), MEAN)
        for year, month, added in months:
            anomaly = np.full((1, 2, 2, 4), added, "f4")
            # The column the provider writes second, at 140.5 E.
            anomaly[..., 1] = added + 1
            write(folder / sea_month.month_name(year, month), anomaly)

    def __call__(self, url: str, to: Path) -> bool:
        name = url.rsplit("/", 1)[1]
        self.asked.append(name)
        if not (self.folder / name).is_file():
            return False
        to.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(self.folder / name, to)
        return True


@pytest.fixture
def provider(tmp_path):
    (tmp_path / "theirs").mkdir()
    return Provider(tmp_path / "theirs")


def test_the_usual_of_a_month_is_its_mean_over_the_years_of_the_record(tmp_path, provider):
    usual = sea_month.read_usual(tmp_path / "ours", provider)

    assert usual.of(3)[0, 0, 0] == pytest.approx(20.3, abs=0.002)
    assert usual.of(11)[1, 0, 0] == pytest.approx(11.1, abs=0.002)
    assert np.isnan(usual.of(3)[0, 1]).sum() == 1
    assert usual.warmest.tolist() == pytest.approx([21.27, 11.27], abs=0.002)


def test_the_columns_run_eastwards_from_180_w(tmp_path, provider):
    usual = sea_month.read_usual(tmp_path / "ours", provider)
    month = sea_month.read_month(tmp_path / "ours", 2026, 11, usual, provider)

    assert usual.lon.tolist() == [-99.5, 19.5, 20.5, 140.5]
    assert month.temperature[0, 0].tolist() == pytest.approx([21.5, 21.5, 21.5, 22.5], abs=0.002)
    assert (month.temperature - month.usual)[0, 0, 0] == pytest.approx(0.4, abs=0.002)


def test_the_record_is_fetched_once_and_not_kept(tmp_path, provider):
    ours = tmp_path / "ours"
    first = sea_month.read_usual(ours, provider)
    again = sea_month.read_usual(ours, provider)

    assert provider.asked == [sea_month.RECORD]
    assert np.array_equal(first.mean, again.mean, equal_nan=True)
    assert not list((ours / "raw" / "argo-rg").iterdir())
    assert again.inputs[0]["file"] == sea_month.RECORD


def test_the_newest_month_is_the_last_one_mapped(tmp_path, provider):
    ours = tmp_path / "ours"

    assert sea_month.newest_month(date(2027, 2, 3), ours, provider) == (2026, 11)
    assert provider.asked == [sea_month.month_name(*m) for m in ((2027, 1), (2026, 12), (2026, 11))]


def test_a_record_of_another_length_stops_the_reduction(tmp_path):
    write(tmp_path / "short.nc.gz", record()[:12], MEAN)
    with gzip.open(tmp_path / "short.nc.gz", "rb") as source:
        (tmp_path / "short.nc").write_bytes(source.read())

    with pytest.raises(ValueError, match="12 months"):
        sea_month.reduce_record(tmp_path / "short.nc")


def test_a_download_takes_up_the_part_it_holds(tmp_path):
    body = bytes(range(100))

    def answer(request: httpx.Request) -> httpx.Response:
        start = int(request.headers.get("range", "bytes=0-")[6:-1])
        return httpx.Response(206 if start else 200, stream=httpx.ByteStream(body[start:]))

    (tmp_path / "file.part").write_bytes(body[:40])
    with httpx.Client(transport=httpx.MockTransport(answer)) as http:
        assert sea_month.web_download(http)("https://example.test/file", tmp_path / "file")

    assert (tmp_path / "file").read_bytes() == body


def test_warm_water_reads_no_warmer_below_than_at_its_surface():
    # A column of the eastern Pacific as mapped in November 2026, and a polar one.
    column = np.array([[30.6, 1.0, np.nan], [31.3, 2.5, 28.0], [29.2, 0.5, 20.0]])

    out, changed = sea_month.trim_warm(column[:, None, :])

    assert changed == 1
    assert out[:, 0, 0].tolist() == pytest.approx([30.6, 30.6, 29.2])
    assert out[:, 0, 1].tolist() == pytest.approx([1.0, 2.5, 0.5])
    assert out[1:, 0, 2].tolist() == [28.0, 20.0]
