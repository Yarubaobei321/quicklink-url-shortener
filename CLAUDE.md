# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

QuickLink 是一个基于 Cloudflare Workers + Workers KV 的高性能 URL 缩短器。项目使用纯 JavaScript 编写，无外部依赖，采用 Base62 编码生成 6 位短码。

## 核心架构

- **单文件 Worker**: `src/index.js` 包含完整的处理逻辑
- **KV 存储**: 使用 Workers KV 存储短码到长 URL 的映射
- **前后端一体**: 同时提供 HTML 界面和 JSON API
- **重定向机制**: 通过 HTTP 301 状态码实现快速重定向

## 常用开发命令

```bash
# 本地开发服务器
npm run dev

# 部署到生产环境  
npm run deploy

# 查看实时日志
npm run tail

# 创建 KV 命名空间（首次部署时需要）
npm run kv:namespace:create
npm run kv:namespace:create:preview
```

## KV 存储结构

- **绑定名称**: `SHORTLINKS_KV`
- **键格式**: 6位 Base62 字符串 (0-9A-Za-z)
- **值格式**: 完整的 URL 字符串
- **TTL 支持**: 可配置过期时间，默认 24 小时

## API 端点

- `GET /`: 返回 HTML 用户界面
- `POST /api/shorten`: 创建短链接，接受 `{url, ttl}` JSON 参数
- `GET /{shortCode}`: 301 重定向到原始 URL

## 环境配置

- `wrangler.toml`: Cloudflare Workers 配置，包含 KV 绑定和域名路由
- 生产域名: `link.huaman-lou.top`
- 开发环境: 使用 `*.workers.dev` 域名

## 短码生成策略

- 使用 `Math.random()` 生成 6 位 Base62 字符串
- 碰撞检测：最多重试 10 次避免重复
- 字符集：`0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz`

## 错误处理重点

- URL 验证使用 `URL()` 构造函数和协议检查
- KV 操作包含完整的异常捕获
- 短码碰撞时自动重试生成
- 404 处理用于无效短码访问

## 调试技巧

查看 KV 中的特定键值：
```bash
npx wrangler kv:key get "shortcode" --binding SHORTLINKS_KV
```

查看所有 KV 命名空间：
```bash
npx wrangler kv:namespace list
```