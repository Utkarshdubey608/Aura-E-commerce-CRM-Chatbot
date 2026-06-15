#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
PROJECT="$ROOT/aura_chatbot/project"
BACKEND="$PROJECT/backend"
FRONTEND="$PROJECT"
LOGS="$PROJECT/logs"

mkdir -p "$LOGS"

echo "Using project: $PROJECT"

cd "$BACKEND"

echo "Creating venv..."
PYTHON_CANDIDATES=(python3.13 python3.12 python3.11 python3)
PYTHON_CMD=""
for p in "${PYTHON_CANDIDATES[@]}"; do
  if command -v "$p" >/dev/null 2>&1; then
    PYTHON_CMD="$p"
    break
  fi
done

if [ -z "$PYTHON_CMD" ]; then
  echo "No python3 interpreter found on PATH. Please install Python 3.11+ and retry."
  exit 1
fi

echo "Using python: $PYTHON_CMD"
"$PYTHON_CMD" -m venv .venv || true
source .venv/bin/activate

if [ -f requirements.txt ]; then
  echo "Installing backend requirements (this may take a while)..."
  # If running under Python 3.14, pyo3-based wheels may need the ABI3 forward compatibility flag
  PY_MAJOR_MINOR=$(python -c 'import sys; print(f"{sys.version_info.major}.{sys.version_info.minor}")')
  if [ "$PY_MAJOR_MINOR" = "3.14" ]; then
    echo "Detected Python 3.14. Setting PYO3_USE_ABI3_FORWARD_COMPATIBILITY=1 to allow building some native wheels (pydantic_core)."
    export PYO3_USE_ABI3_FORWARD_COMPATIBILITY=1
  fi
  if ! pip install -r requirements.txt; then
    echo "pip install failed. Retrying with increased verbosity to logs..."
    pip install -v -r requirements.txt || {
      echo "pip install failed even with verbose output. Check the logs above for native build errors (rust/cargo/pyo3)."
      exit 1
    }
  fi
else
  echo "No requirements.txt found in backend; installing minimal deps"
  pip install -q flask flask-cors firebase-admin python-dotenv requests
fi

export FLASK_APP=main.py
export FLASK_ENV=development

echo "Starting Flask backend (logs -> $LOGS/backend.log)"
nohup .venv/bin/flask run --host=0.0.0.0 --port=5001 > "$LOGS/backend.log" 2>&1 &

cd "$FRONTEND"
if [ ! -d node_modules ]; then
  echo "Installing frontend dependencies..."
  npm install --no-audit --no-fund
fi

echo "Starting Vite frontend (logs -> $LOGS/frontend.log)"
nohup npm run dev > "$LOGS/frontend.log" 2>&1 &

echo "Started backend and frontend. Tail logs with: tail -f $LOGS/backend.log $LOGS/frontend.log"
