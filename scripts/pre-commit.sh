#!/bin/bash

# Git pre-commit hook: 在提交前自动更新版本信息

# 获取脚本所在目录
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

# 运行版本更新脚本
node "$SCRIPT_DIR/update-version.js"

# 将 .env.local 添加到暂存区（如果被修改）
if [ -f "$PROJECT_ROOT/.env.local" ]; then
  git add "$PROJECT_ROOT/.env.local"
fi

exit 0

