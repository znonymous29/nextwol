#!/usr/bin/env node

/**
 * 自动更新版本信息脚本
 * 从 package.json 读取版本号，生成构建时间，并更新 .env.local 文件
 */

const fs = require("fs");
const path = require("path");

// 读取 package.json 获取版本号（优先使用 package.json 中的版本号）
const packageJsonPath = path.join(__dirname, "..", "package.json");
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, "utf8"));
const packageVersion = packageJson.version || "0.1.0";

// 版本号验证：确保是有效的版本号格式（x.y.z），而不是分支名
function isValidVersion(version) {
  // 检查是否符合语义化版本号格式（x.y.z）
  return /^\d+\.\d+\.\d+/.test(version);
}

// 优先使用 package.json 中的版本号，只有在环境变量是有效版本号时才使用
let version = packageVersion;
if (
  process.env.NEXT_PUBLIC_VERSION &&
  isValidVersion(process.env.NEXT_PUBLIC_VERSION)
) {
  version = process.env.NEXT_PUBLIC_VERSION;
} else if (process.env.VERSION && isValidVersion(process.env.VERSION)) {
  version = process.env.VERSION;
}

// 获取 Git 提交版本（优先使用环境变量，然后是 Git）
let revision = "unknown";
if (process.env.NEXT_PUBLIC_REVISION || process.env.REVISION) {
  revision = process.env.NEXT_PUBLIC_REVISION || process.env.REVISION;
} else {
  try {
    const { execSync } = require("child_process");
    revision = execSync("git rev-parse HEAD", {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"], // 静默 stderr，避免显示 git: not found 错误
    }).trim();
  } catch (error) {
    // Git 不可用或不在 Git 仓库中，静默使用默认值
    // 在 Docker 构建环境中这是正常的
  }
}

// 生成构建时间（优先使用环境变量）
const buildTime =
  process.env.NEXT_PUBLIC_BUILDTIME ||
  process.env.BUILDTIME ||
  Math.floor(Date.now() / 1000);

// .env.local 文件路径
const envLocalPath = path.join(__dirname, "..", ".env.local");

// 读取现有的 .env.local 文件（如果存在）
let envContent = "";
if (fs.existsSync(envLocalPath)) {
  envContent = fs.readFileSync(envLocalPath, "utf8");
}

// 更新或添加版本信息
const lines = envContent.split("\n");
const newLines = [];
let versionUpdated = false;
let buildTimeUpdated = false;
let revisionUpdated = false;

for (const line of lines) {
  if (line.startsWith("NEXT_PUBLIC_VERSION=")) {
    newLines.push(`NEXT_PUBLIC_VERSION=${version}`);
    versionUpdated = true;
  } else if (line.startsWith("NEXT_PUBLIC_BUILDTIME=")) {
    newLines.push(`NEXT_PUBLIC_BUILDTIME=${buildTime}`);
    buildTimeUpdated = true;
  } else if (line.startsWith("NEXT_PUBLIC_REVISION=")) {
    newLines.push(`NEXT_PUBLIC_REVISION=${revision}`);
    revisionUpdated = true;
  } else if (line.trim() !== "") {
    newLines.push(line);
  }
}

// 如果不存在，添加新的环境变量
if (!versionUpdated) {
  newLines.push(`NEXT_PUBLIC_VERSION=${version}`);
}
if (!buildTimeUpdated) {
  newLines.push(`NEXT_PUBLIC_BUILDTIME=${buildTime}`);
}
if (!revisionUpdated) {
  newLines.push(`NEXT_PUBLIC_REVISION=${revision}`);
}

// 写入 .env.local 文件
const finalContent = newLines.join("\n") + "\n";
fs.writeFileSync(envLocalPath, finalContent, "utf8");

console.log("✅ 版本信息已更新:");
console.log(`   NEXT_PUBLIC_VERSION=${version}`);
console.log(`   NEXT_PUBLIC_BUILDTIME=${buildTime}`);
console.log(`   NEXT_PUBLIC_REVISION=${revision.substring(0, 7)}`);
