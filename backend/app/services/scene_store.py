import json
from pathlib import Path
from threading import Lock
from typing import Any


_LOCK = Lock()
_SCENE_FILE = Path(__file__).resolve().parents[1] / "data" / "scenes.json"


def _ensure_file() -> None:
    _SCENE_FILE.parent.mkdir(parents=True, exist_ok=True)
    if not _SCENE_FILE.exists():
        _SCENE_FILE.write_text("{}", encoding="utf-8")


def _read_store() -> dict[str, Any]:
    _ensure_file()
    raw = _SCENE_FILE.read_text(encoding="utf-8")
    try:
        parsed = json.loads(raw)
    except json.JSONDecodeError:
        parsed = {}
    if not isinstance(parsed, dict):
        return {}
    return parsed


def _write_store(payload: dict[str, Any]) -> None:
    _SCENE_FILE.write_text(json.dumps(payload, indent=2), encoding="utf-8")


def list_scenes() -> list[str]:
    with _LOCK:
        store = _read_store()
        return sorted(store.keys())


def save_scene(scene_name: str, payload: dict[str, Any]) -> dict[str, Any]:
    with _LOCK:
        store = _read_store()
        store[scene_name] = payload
        _write_store(store)
        return {"scene_name": scene_name, "status": "saved"}


def load_scene(scene_name: str) -> dict[str, Any]:
    with _LOCK:
        store = _read_store()
        if scene_name not in store:
            raise KeyError(scene_name)
        return {"scene_name": scene_name, "payload": store[scene_name]}

