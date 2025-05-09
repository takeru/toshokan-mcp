#! /bin/bash
cd "$(dirname "$0")"
pnpm exec node --loader ts-node/esm $1

# .cursor/mcp.json
# {
#   "mcpServers": {
#     "time": {
#       "command": "/Users/takeru/proj/toshokan-mcp/mcp_server.sh",
#       "args": ["src/time_mcp.ts"]
#     },
#     "toshokan": {
#       "command": "/Users/takeru/proj/toshokan-mcp/mcp_server.sh",
#       "args": ["src/toshokan_mcp.ts"]
#     }
#   }
# }
