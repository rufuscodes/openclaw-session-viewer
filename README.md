# OpenClaw Session Viewer

A CLI tool to read and display message history from OpenClaw session files.

## Overview

OpenClaw stores sessions as JSONL (JSON Lines) files that aren't accessible via the standard CLI. This tool provides a convenient way to view your conversation history, including:

- User messages and assistant responses
- Tool calls and results
- Token usage and costs
- Session metadata and model changes

## Installation

```bash
# Clone the repository
git clone https://github.com/rufuscodes/openclaw-session-viewer.git
cd openclaw-session-viewer

# Make the script executable
chmod +x openclaw-session-viewer.js
```

## Usage

```bash
# View a specific session
node openclaw-session-viewer.js [session-id]

# List all available sessions
node openclaw-session-viewer.js --list

# View the latest session
node openclaw-session-viewer.js --latest

# Show help
node openclaw-session-viewer.js --help
```

## Examples

```bash
# List all sessions
node openclaw-session-viewer.js --list

# View latest session
node openclaw-session-viewer.js --latest

# View specific session
node openclaw-session-viewer.js 4220409f-4b0a-461f-bc10-b95f827b3bd6
```

## Features

- 📋 List all sessions with metadata
- 💬 View complete message history
- 🔧 Display tool calls and results
- 📊 Show token usage and costs
- 🎬 Track session events (model changes, thinking level changes)
- 🕐 Timestamps for all messages

## Requirements

- Node.js (any recent version)
- OpenClaw installed with session history

## Session File Location

Sessions are stored at: `~/.openclaw/agents/main/sessions/`

## License

MIT
