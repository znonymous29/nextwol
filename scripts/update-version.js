#!/usr/bin/env node

/**
 * 自动更新版本信息脚本
 * 从 package.json 读取版本号，生成构建时间，并更新 .env.local 文件
 */

const fs = require("fs");
const path = require("path");

// 读取 package.json 获取版本号
const packageJsonPath = path.join(__dirname, "..", "package.json");
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, "utf8"));
const version = packageJson.version || "0.1.0";

// 获取 Git 提交版本（如果可用）
let revision = "unknown";
try {
  const { execSync } = require("child_process");
  revision = execSync("git rev-parse HEAD", { encoding: "utf8" }).trim();
} catch (error) {
  console.warn("无法获取 Git 提交版本，使用默认值");
}

// 生成构建时间（Unix 时间戳）
const buildTime = Math.floor(Date.now() / 1000);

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
