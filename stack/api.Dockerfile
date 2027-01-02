# The API image: the platform at the commit in PLATFORM_REF with the Bathys extension. The same image runs
# the API, the feeds worker and the jobs; only its command differs. The build context holds two folders,
# made with `git archive` (.github/workflows/api-image.yml does it):
#   platform/  pyproject.toml README.md src/          of the platform at that commit
#   bathys/    ocean/bathys_ocean ocean/pyproject.toml schema/ PLATFORM_REF stack/install_rclone.py   of this repository
# The layout under bathys/ is kept: the extension finds schema/ relative to its own files. No content and no
# picture goes in: the content folder is mounted at run time.
FROM python:3.12-slim
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 PODCAST_DEV_OBS_ENV=0 \
    OTEL_TRACES_EXPORTER=none OTEL_METRICS_EXPORTER=none OTEL_LOGS_EXPORTER=none
WORKDIR /app
# rclone, for the raw archive (ocean/README.md, "Raw files"): from rclone's own release, not Debian's
# package (built with an old Go), pinned by version AND sha256 from the release's SHA256SUMS, as the
# platform's pipeline image has it; a bump changes all three. PIN_-prefixed: rclone reads every RCLONE_*
# variable as a flag. Its config is mounted at run time, never baked.
ARG PIN_RCLONE_VERSION=v1.75.2
ARG PIN_RCLONE_SHA256_AMD64=349ac8fba6ff65d6247043f1750cdcb518ec5d500ef91463a10d37c0ccdf3702
ARG PIN_RCLONE_SHA256_ARM64=7e1e8d69654941b7b7df84ee74c5f7fb09cce7d5496947fb7bf16b55ff427d10
ARG TARGETARCH
COPY bathys/stack/install_rclone.py /tmp/install_rclone.py
RUN set -eu; \
    case "${TARGETARCH:-amd64}" in \
      amd64) sha="$PIN_RCLONE_SHA256_AMD64" ;; \
      arm64) sha="$PIN_RCLONE_SHA256_ARM64" ;; \
      *) echo "no pinned rclone checksum for $TARGETARCH"; exit 1 ;; \
    esac; \
    python3 /tmp/install_rclone.py "$PIN_RCLONE_VERSION" "${TARGETARCH:-amd64}" "$sha" /usr/local/bin/rclone; \
    chmod 0755 /usr/local/bin/rclone; \
    rm -f /tmp/install_rclone.py; \
    /usr/local/bin/rclone version | head -1
COPY platform/ /app/platform/
RUN pip install --no-cache-dir "/app/platform[sentry,otel]" \
    "fastapi>=0.141.1,<0.142.0" "uvicorn[standard]>=0.49.0,<1.0.0" \
    "prometheus-fastapi-instrumentator>=8.0.1,<9.0.0" "apscheduler>=3.11.2,<4.0.0" \
    "httpx>=0.28.1,<1.0.0" python-multipart
COPY bathys/ /app/bathys/
RUN pip install --no-cache-dir -e /app/bathys/ocean && mkdir -p /data /corpus && chown -R 1000:1000 /data /corpus /app/bathys/ocean
USER 1000:1000
ENV OCEAN_DATA_DIR=/data APP_DATA_DIR=/data/app PODCAST_DB_PLANE=player
EXPOSE 18770
CMD ["python", "-m", "podcast_scraper.cli", "serve", "--output-dir", "/corpus", "--host", "0.0.0.0", "--port", "18770", "--no-static"]
