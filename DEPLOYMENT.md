# QuickLink 部署指南

## 项目文件结构
```
SHORTLINKS/
├── src/
│   └── index.js          # 主要Worker脚本
├── wrangler.toml         # Cloudflare配置文件
├── package.json          # 项目依赖配置
├── DEPLOYMENT.md         # 部署说明文档
└── requirements.md       # 项目需求文档
```

## 部署步骤

### 1. 安装依赖
```bash
npm install
```

### 2. 登录Cloudflare
```bash
npx wrangler login
```

### 3. 创建KV命名空间
```bash
# 生产环境
npx wrangler kv:namespace create SHORTLINKS_KV

# 预览环境
npx wrangler kv:namespace create SHORTLINKS_KV --preview
```

将返回的命名空间ID复制到 `wrangler.toml` 中对应的 `id` 和 `preview_id` 字段。

### 4. 配置自定义域名
在 `wrangler.toml` 中已配置域名 `huaman-lou.top`，确保：
- 域名已在Cloudflare中托管
- DNS记录正确指向Cloudflare

### 5. 本地开发测试
```bash
npm run dev
```

### 6. 部署到生产环境
```bash
npm run deploy
```

## 环境变量说明

- `ENVIRONMENT`: 运行环境标识
- `DEFAULT_TTL`: 默认过期时间（秒），默认86400（24小时）

## KV存储配置

KV命名空间绑定名: `SHORTLINKS_KV`
- 键: 6位Base62短码
- 值: 原始长URL
- TTL: 可配置过期时间

## 域名配置

### 自定义域名设置
1. 在Cloudflare Dashboard中添加域名
2. 更新 `wrangler.toml` 中的路由配置
3. 确保DNS记录正确

### Workers Dev域名
开发时可使用 `*.workers.dev` 域名进行测试。

## 性能优化建议

1. **缓存策略**: Workers自动处理边缘缓存
2. **KV读取**: 使用适当的TTL减少存储成本
3. **错误处理**: 实现了完整的错误捕获和处理
4. **并发处理**: Workers自动扩展，无需手动配置

## 监控和日志

### 查看实时日志
```bash
npm run tail
```

### KV使用情况
可在Cloudflare Dashboard中监控KV存储使用情况和性能指标。

## 安全考虑

1. **URL验证**: 严格验证输入URL格式
2. **短码碰撞**: 实现碰撞检测和重试机制
3. **速率限制**: 可根据需要添加IP限制
4. **HTTPS强制**: 自动重定向到HTTPS

## 故障排除

### 常见问题
1. **KV权限错误**: 确保命名空间ID正确配置
2. **域名解析**: 检查DNS记录和Cloudflare设置
3. **Worker超时**: 检查网络连接和KV响应时间

### 调试命令
```bash
# 查看Workers状态
npx wrangler status

# 检查KV命名空间
npx wrangler kv:namespace list

# 查看特定KV键值
npx wrangler kv:key get "shortcode" --binding SHORTLINKS_KV
```

## 成本估算

基于Cloudflare Workers定价：
- **Workers请求**: 前100,000次/天免费
- **KV存储**: 前1GB免费
- **KV读取**: 前1000万次/月免费
- **KV写入**: 前100万次/月免费

对于大多数个人和小型项目，完全在免费额度内。