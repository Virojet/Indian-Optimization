"""Build the Indian Optimization installer from its ordered, editable fragments."""
from pathlib import Path
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
if __name__ == "__main__":
    subprocess.run([sys.executable, "-B", str(ROOT / "build/tools/build_lightweight.py")], check=True)
    shutil.copyfile(ROOT / "Indian-Optimization.user.js", ROOT / "candidate.user.js")
