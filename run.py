import os
import sys
import subprocess
import threading
from pathlib import Path

ROOT = Path(__file__).resolve().parent
stop = threading.Event()

frontend = subprocess.Popen(
    ["npm.cmd" if os.name == "nt" else "npm", "run", "dev"],
    cwd=ROOT / "frontend"
)

backend = subprocess.Popen(
    [
        "python", "-m", "uvicorn",
        "backend.main:app",
        "--host", "127.0.0.1",
        "--port", "8000",
        "--reload"
    ],
    cwd=ROOT
)


def monitor(process):
    process.wait()
    stop.set()


threading.Thread(target=monitor, args=(frontend,), daemon=True).start()
threading.Thread(target=monitor, args=(backend,), daemon=True).start()

try:
    stop.wait()
except KeyboardInterrupt:
    pass
finally:
    print("\nStopping servers...")

    for process in (frontend, backend):
        if process.poll() is None:
            if os.name == "nt":
                subprocess.run(
                    ["taskkill", "/F", "/T", "/PID", str(process.pid)],
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL
                )
            else:
                process.terminate()

    print("Servers stopped.")