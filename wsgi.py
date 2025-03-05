"""For running on a production environment."""
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from collage_server import create_app

app = create_app()

if __name__ == "__main__":
    print("starting app")
    app.run()