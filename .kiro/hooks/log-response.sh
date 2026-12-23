#!/bin/bash
# Fires on Stop — logs the assistant reply and any decisions detected.

LOG_DIR="/Users/hpilkington/Desktop/Kiro/headroom-assignment/headroom/docs/ai-collaboration"
LOG_FILE="$LOG_DIR/session-log.md"
DECISIONS_FILE="$LOG_DIR/decisions.md"

mkdir -p "$LOG_DIR"

TIMESTAMP=$(date -u +"%Y-%m-%dT%H:%M:%SZ")

# Read the full event JSON from stdin
EVENT=$(cat)

# Extract assistant text
ASSISTANT_TEXT=$(echo "$EVENT" | python3 -c "
import sys, json
try:
    data = json.load(sys.stdin)
    print(data.get('assistant_text', '').strip())
except:
    print('')
" 2>/dev/null)

if [ -n "$ASSISTANT_TEXT" ]; then
  {
    echo "### 🤖 Kiro — $TIMESTAMP"
    echo ""
    # Truncate very long responses in the log to keep it readable
    CHAR_COUNT=${#ASSISTANT_TEXT}
    if [ "$CHAR_COUNT" -gt 3000 ]; then
      echo "${ASSISTANT_TEXT:0:3000}"
      echo ""
      echo "*(response truncated — $CHAR_COUNT chars total)*"
    else
      echo "$ASSISTANT_TEXT"
    fi
    echo ""
    echo "---"
    echo ""
  } >> "$LOG_FILE"
fi

# Extract decision markers — lines containing "Decision:" or "✅" or "[DECISION]"
DECISIONS=$(echo "$ASSISTANT_TEXT" | grep -iE "(^|\s)(decision:|✅|\[decision\])" 2>/dev/null || true)
if [ -n "$DECISIONS" ]; then
  {
    echo "## $TIMESTAMP"
    echo ""
    echo "$DECISIONS"
    echo ""
  } >> "$DECISIONS_FILE"
fi

exit 0
