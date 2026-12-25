"""Route 21 of TA §contracts/route-table. Not built: no route is registered yet."""

from __future__ import annotations

from fastapi import APIRouter, Request, Response

router = APIRouter()


def list_datasets(request: Request) -> Response:
    """``GET /datasets``: ``datasets[]`` of ``provider``, ``dataset_id``, ``retrieved_at`` (the
    newest of its evidence), ``period_end`` and ``state``, only for datasets whose ``show`` is
    ``yes`` and that hold evidence."""
    raise NotImplementedError
