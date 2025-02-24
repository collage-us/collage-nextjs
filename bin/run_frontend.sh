#!/bin/bash

# Make sure the Python virtual env has activate before running this

# Stop on errors
set -Eeuo pipefail
set -x

# Run frontend code in the background
cd Client/
npm run dev &