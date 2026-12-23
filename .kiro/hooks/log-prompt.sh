#!/bin/bash
# Fires on UserPromptSubmit — logs every user message with a timestamp.

LOG_DIR="/Users/hpilkington/Desktop/Kiro/headroom-assignment/headroom/docs/ai-collaboration"
LOG_FILE="$LOG_DIR/session-log.md"

mkdir -p "$LOG_DIR"

TIMESTAMP=$(date -u +"%Y-%m-%dT%H:%M:%SZ")

# Read the full event JSON from stdin
EVENT=$(cat)

# Extract the user prompt text
PROMPT=$(echo "$EVENT" | python3 -c "
import sys, json
try:
    data = json.load(sys.stdin)
    print(data.get('prompt', '').strip())
except:
    print('')
" 2>/dev/null)

if [ -n "$PROMPT" ]; then
  {
    echo ""
    echo "### 👤 User — $TIMESTAMP"
    echo ""
    echo "$PROMPT"
    echo ""
  } >> "$LOG_FILE"
fi

exit 0
