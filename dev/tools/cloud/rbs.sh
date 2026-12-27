/tmp/mit.sh node -r /home/claude/wt/schlacht/dev/tests/cloud.js /tmp/rb.js "$@" 2>&1 | grep -v "proxy\|HTTP 403\|Allowed\|If a host\|README"
