#!/usr/bin/env node

/**
 * OpenClaw Session History Viewer
 * 
 * This script reads and displays message history from OpenClaw session files.
 * OpenClaw stores sessions as JSONL (JSON Lines) files, not accessible via CLI.
 * 
 * Usage:
 *   node view-session.js [session-id]
 *   node view-session.js --list
 *   node view-session.js --latest
 */

const fs = require('fs');
const path = require('path');
const os = require('os');

const SESSIONS_DIR = path.join(os.homedir(), '.openclaw/agents/main/sessions');
const SESSIONS_JSON = path.join(SESSIONS_DIR, 'sessions.json');

function listSessions() {
    if (!fs.existsSync(SESSIONS_JSON)) {
        console.error('No sessions found at:', SESSIONS_JSON);
        process.exit(1);
    }

    const sessionsData = JSON.parse(fs.readFileSync(SESSIONS_JSON, 'utf8'));

    console.log('\n📋 Available Sessions:\n');

    Object.entries(sessionsData).forEach(([key, session]) => {
        const date = new Date(session.updatedAt).toLocaleString();
        const model = session.model || 'unknown';
        const provider = session.modelProvider || 'unknown';

        console.log(`Session: ${session.sessionId}`);
        console.log(`  Key: ${key}`);
        console.log(`  Model: ${provider}/${model}`);
        console.log(`  Updated: ${date}`);
        console.log(`  Tokens: ${session.totalTokens || 0}`);
        console.log('');
    });
}

function getLatestSession() {
    const sessionsData = JSON.parse(fs.readFileSync(SESSIONS_JSON, 'utf8'));

    let latest = null;
    let latestTime = 0;

    Object.values(sessionsData).forEach(session => {
        if (session.updatedAt > latestTime) {
            latestTime = session.updatedAt;
            latest = session;
        }
    });

    return latest?.sessionId;
}

function viewSession(sessionId) {
    const sessionFile = path.join(SESSIONS_DIR, `${sessionId}.jsonl`);

    if (!fs.existsSync(sessionFile)) {
        console.error(`Session file not found: ${sessionFile}`);
        console.log('\nRun with --list to see available sessions');
        process.exit(1);
    }

    const lines = fs.readFileSync(sessionFile, 'utf8').trim().split('\n');

    console.log(`\n💬 Session History: ${sessionId}\n`);
    console.log(`Total messages: ${lines.length}\n`);
    console.log('─'.repeat(80));

    lines.forEach((line, index) => {
        try {
            const entry = JSON.parse(line);

            if (entry.type === 'session') {
                // Session start metadata
                console.log(`\n[${new Date(entry.timestamp).toLocaleTimeString()}] 🎬 Session started`);
                console.log(`   ID: ${entry.id}`);
                console.log(`   Working directory: ${entry.cwd || 'N/A'}`);
            } else if (entry.type === 'model_change') {
                // Model change event
                console.log(`\n[${new Date(entry.timestamp).toLocaleTimeString()}] 🔄 Model changed to: ${entry.provider}/${entry.model}`);
            } else if (entry.type === 'thinking_level_change') {
                // Thinking level change
                console.log(`\n[${new Date(entry.timestamp).toLocaleTimeString()}] 🧠 Thinking level changed to: ${entry.level}`);
            } else if (entry.type === 'message') {
                const msg = entry.message;
                const timestamp = new Date(entry.timestamp).toLocaleTimeString();

                if (msg.role === 'user') {
                    console.log(`\n[${timestamp}] 👤 USER:`);
                    msg.content.forEach(c => {
                        if (c.type === 'text') {
                            console.log(c.text.replace(/\[message_id:.*?\]/g, '').trim());
                        }
                    });
                } else if (msg.role === 'assistant') {
                    console.log(`\n[${timestamp}] 🤖 ASSISTANT (${msg.model || 'unknown'}):`);
                    msg.content.forEach(c => {
                        if (c.type === 'text') {
                            console.log(c.text);
                        } else if (c.type === 'thinking') {
                            console.log(`💭 [Thinking: ${c.thinking.substring(0, 100)}...]`);
                        } else if (c.type === 'toolCall') {
                            console.log(`🔧 Tool: ${c.name}(${JSON.stringify(c.arguments).substring(0, 50)}...)`);
                        }
                    });

                    if (msg.usage) {
                        console.log(`   📊 Tokens: ${msg.usage.totalTokens} | Cost: $${msg.usage.cost?.total?.toFixed(6) || '0'}`);
                    }
                } else if (msg.role === 'toolResult') {
                    console.log(`\n[${timestamp}] ⚙️  TOOL RESULT (${msg.toolName}):`);
                    msg.content.forEach(c => {
                        if (c.type === 'text') {
                            const text = c.text.substring(0, 200);
                            console.log(text + (c.text.length > 200 ? '...' : ''));
                        }
                    });
                }
            } else if (entry.type === 'custom' && entry.customType === 'model-snapshot') {
                console.log(`\n[${new Date(entry.timestamp).toLocaleTimeString()}] 🔄 Model snapshot: ${entry.data.provider}/${entry.data.modelId}`);
            }

            console.log('─'.repeat(80));

        } catch (e) {
            console.error(`Error parsing line ${index + 1}:`, e.message);
        }
    });

    console.log(`\n✅ End of session\n`);
}

// Main
const args = process.argv.slice(2);

if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
    console.log(`
OpenClaw Session History Viewer

Usage:
  node view-session.js [session-id]    View specific session
  node view-session.js --list          List all sessions
  node view-session.js --latest        View latest session
  node view-session.js --help          Show this help

Examples:
  node view-session.js 4220409f-4b0a-461f-bc10-b95f827b3bd6
  node view-session.js --latest
  `);
    process.exit(0);
}

if (args[0] === '--list') {
    listSessions();
} else if (args[0] === '--latest') {
    const sessionId = getLatestSession();
    if (!sessionId) {
        console.error('No sessions found');
        process.exit(1);
    }
    console.log(`Viewing latest session: ${sessionId}\n`);
    viewSession(sessionId);
} else {
    viewSession(args[0]);
}
