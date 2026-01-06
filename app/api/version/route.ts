import { NextResponse } from "next/server";
import { readFileSync } from "fs";
import { join } from "path";

// 强制动态渲染，因为使用了 request.url
export const dynamic = "force-dynamic";

interface VersionInfo {
  version: string;
  buildTime: number;
  revision?: string;
  hasUpdate?: boolean;
  latestVersion?: string;
  updateUrl?: string;
}

/**
 * 获取当前版本信息
 */
export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const checkUpdate = url.searchParams.get("check") === "true";

    // 从环境变量获取版本信息
    const version =
      process.env.NEXT_PUBLIC_VERSION ||
      process.env.npm_package_version ||
      "0.1.0";
    const buildTime = process.env.NEXT_PUBLIC_BUILDTIME
      ? parseInt(process.env.NEXT_PUBLIC_BUILDTIME, 10)
      : Date.now();
    const revision = process.env.NEXT_PUBLIC_REVISION || undefined;

    const versionInfo: VersionInfo = {
      version,
      buildTime,
      revision,
    };

    // 如果需要检查更新
    if (checkUpdate) {
      try {
        const updateInfo = await checkForUpdate(version);
        versionInfo.hasUpdate = updateInfo.hasUpdate;
        versionInfo.latestVersion = updateInfo.latestVersion;
        versionInfo.updateUrl = updateInfo.updateUrl;
      } catch (error) {
        console.warn("检查更新失败:", error);
        // 检查更新失败不影响版本信息返回
      }
    }

    return NextResponse.json(versionInfo);
  } catch (error: any) {
    console.error("获取版本信息失败:", error);
    return NextResponse.json(
      { error: error.message || "获取版本信息失败" },
      { status: 500 },
    );
  }
}

/**
 * 检查是否有新版本
 * 支持从 GitHub Releases 或 Docker Hub 检查
 */
async function checkForUpdate(currentVersion: string): Promise<{
  hasUpdate: boolean;
  latestVersion?: string;
  updateUrl?: string;
}> {
  // 默认使用 GitHub API 检查
  // 可以通过环境变量配置仓库地址
  const repoOwner = process.env.GITHUB_REPO_OWNER || "fly1029";
  const repoName = process.env.GITHUB_REPO_NAME || "nextwol";

  try {
    // 尝试从 GitHub Releases 获取最新版本
    const githubUrl = `https://api.github.com/repos/${repoOwner}/${repoName}/releases/latest`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const response = await fetch(githubUrl, {
      headers: {
        Accept: "application/vnd.github.v3+json",
        "User-Agent": "NextWOL/1.0",
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`GitHub API 返回错误: ${response.status}`);
    }

    const data = await response.json();
    const latestVersion = data.tag_name?.replace(/^v/, "") || data.name;

    if (!latestVersion) {
      return { hasUpdate: false };
    }

    // 比较版本号
    const hasUpdate = compareVersions(latestVersion, currentVersion) > 0;

    return {
      hasUpdate,
      latestVersion,
      updateUrl:
        data.html_url ||
        `https://github.com/${repoOwner}/${repoName}/releases/latest`,
    };
  } catch (error) {
    // 如果 GitHub API 失败，尝试从 package.json 读取（如果有）
    console.warn("GitHub API 检查失败，尝试其他方式:", error);
    return { hasUpdate: false };
  }
}

/**
 * 比较版本号
 * 返回: 1 表示 v1 > v2, -1 表示 v1 < v2, 0 表示相等
 */
function compareVersions(v1: string, v2: string): number {
  const parts1 = v1.split(".").map(Number);
  const parts2 = v2.split(".").map(Number);

  const maxLength = Math.max(parts1.length, parts2.length);

  for (let i = 0; i < maxLength; i++) {
    const part1 = parts1[i] || 0;
    const part2 = parts2[i] || 0;

    if (part1 > part2) return 1;
    if (part1 < part2) return -1;
  }

  return 0;
}
