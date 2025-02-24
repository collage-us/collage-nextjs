#!/bin/bash

# Make sure the Python virtual env has activate before running this

# Stop on errors
set -Eeuo pipefail
set -x

# Run frontend code in the background
cd Client/
npm run dev &

# Run backend code in the background
cd .. # Go back to root
flask --app collage_server --debug run --host 0.0.0.0 --port 8001
