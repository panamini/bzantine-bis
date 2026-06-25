#!/usr/bin/env bash
set -euo pipefail

node -e "JSON.parse(require('fs').readFileSync('packages/schemas/v1/schedule-snapshot.schema.json','utf8')); JSON.parse(require('fs').readFileSync('packages/schemas/v1/push-schedule.schema.json','utf8')); console.log('Schemas parse.');"
