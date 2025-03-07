#!/bin/bash

# Delete all local git branches except the main branch
git branch | grep -v "main" | xargs git branch -D
