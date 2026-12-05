#!/bin/bash
# 書き出し係（com.koh.autojobs）をMacに登録する。声の係（worker.sh）から1回だけ呼ばれる。
A="$HOME/Movies/_auto"; NODE="$HOME/Movies/超知能/tools/node/bin/node"
L="$HOME/Library/LaunchAgents"; P="$L/com.koh.autojobs.plist"; mkdir -p "$L" "$A/jobs/inbox"
cat > "$P" <<PL
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
 <key>Label</key><string>com.koh.autojobs</string>
 <key>ProgramArguments</key><array><string>$NODE</string><string>$A/bin/jobs.mjs</string></array>
 <key>WatchPaths</key><array><string>$A/jobs/inbox</string></array>
 <key>StartInterval</key><integer>60</integer>
 <key>RunAtLoad</key><true/>
 <key>StandardOutPath</key><string>$A/jobs/launchd.log</string>
 <key>StandardErrorPath</key><string>$A/jobs/launchd.log</string>
</dict></plist>
PL
U=$(id -u)
launchctl bootout gui/$U "$P" 2>/dev/null
launchctl bootstrap gui/$U "$P" && launchctl enable gui/$U/com.koh.autojobs
launchctl print gui/$U/com.koh.autojobs > "$A/jobs/install_result.txt" 2>&1
date > "$A/jobs/.installed"
