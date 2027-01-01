# The API image: the platform at the commit in PLATFORM_REF with the Bathys extension. The same image runs
# the API, the feeds worker and the jobs; only its command differs. The build context holds two folders,
# made with `git archive` (.github/workflows/api-image.yml does it):
#   platform/  pyproject.toml README.md src/          of the platform at that commit
#   bathys/    ocean/bathys_ocean ocean/pyproject.toml schema/ PLATFORM_REF   of this repository
# The layout under bathys/ is kept: the extension finds schema/ relative to its own files. No content and no
# picture goes in: the content folder is mounted at run time.
FROM python:3.12-slim
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 PODCAST_DEV_OBS_ENV=0 \
    OTEL_TRACES_EXPORTER=none OTEL_METRICS_EXPORTER=none OTEL_LOGS_EXPORTER=none
WORKDIR /app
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
