# QuickLink 测试用例

## API 测试命令

### 1. 创建短链接 (基本用法)
```bash
curl -X POST https://huaman-lou.top/api/shorten \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.google.com"}'
```

**预期响应:**
```json
{
  "shortUrl": "https://huaman-lou.top/ABC123",
  "longUrl": "https://www.google.com",
  "shortCode": "ABC123",
  "expiresIn": 86400
}
```

### 2. 创建带自定义TTL的短链接
```bash
curl -X POST https://huaman-lou.top/api/shorten \
  -H "Content-Type: application/json" \
  -d '{"url": "https://github.com", "ttl": 3600}'
```

**预期响应:**
```json
{
  "shortUrl": "https://huaman-lou.top/XYZ789",
  "longUrl": "https://github.com",
  "shortCode": "XYZ789",
  "expiresIn": 3600
}
```

### 3. 测试无效URL
```bash
curl -X POST https://huaman-lou.top/api/shorten \
  -H "Content-Type: application/json" \
  -d '{"url": "invalid-url"}'
```

**预期响应:**
```json
{
  "error": "无效的URL"
}
```

### 4. 测试缺少URL参数
```bash
curl -X POST https://huaman-lou.top/api/shorten \
  -H "Content-Type: application/json" \
  -d '{}'
```

**预期响应:**
```json
{
  "error": "无效的URL"
}
```

## 重定向测试

### 1. 测试有效短链接重定向
```bash
curl -I https://huaman-lou.top/ABC123
```

**预期响应:**
```
HTTP/2 301
location: https://www.google.com
```

### 2. 测试无效短链接
```bash
curl -I https://huaman-lou.top/INVALID
```

**预期响应:**
```
HTTP/2 404
```

### 3. 测试过期短链接
```bash
# 创建1秒过期的短链接
curl -X POST https://huaman-lou.top/api/shorten \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com", "ttl": 1}'

# 等待2秒后测试
sleep 2
curl -I https://huaman-lou.top/[返回的短码]
```

**预期响应:**
```
HTTP/2 404
```

## HTML 界面测试

### 1. 访问主页
```bash
curl https://huaman-lou.top/
```

**预期:** 返回HTML表单页面

### 2. 检查Content-Type
```bash
curl -I https://huaman-lou.top/
```

**预期响应头:**
```
content-type: text/html
```

## 本地开发测试

### 1. 启动本地开发服务器
```bash
npm run dev
```

### 2. 本地API测试
```bash
curl -X POST http://localhost:8787/api/shorten \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.example.com"}'
```

### 3. 本地重定向测试
```bash
curl -I http://localhost:8787/[短码]
```

## 性能测试

### 1. 并发短链接创建测试
```bash
# 使用 GNU parallel 或类似工具
seq 1 100 | parallel -j 10 'curl -X POST https://huaman-lou.top/api/shorten \
  -H "Content-Type: application/json" \
  -d "{\"url\": \"https://example.com/{}\"}" -s'
```

### 2. 重定向性能测试
```bash
# 使用 ab (Apache Bench)
ab -n 1000 -c 10 https://huaman-lou.top/ABC123
```

## 错误处理测试

### 1. 测试恶意输入
```bash
curl -X POST https://huaman-lou.top/api/shorten \
  -H "Content-Type: application/json" \
  -d '{"url": "javascript:alert(1)"}'
```

**预期响应:**
```json
{
  "error": "无效的URL"
}
```

### 2. 测试超长URL
```bash
# 生成超长URL
LONG_URL="https://example.com/"$(printf 'a%.0s' {1..10000})

curl -X POST https://huaman-lou.top/api/shorten \
  -H "Content-Type: application/json" \
  -d "{\"url\": \"$LONG_URL\"}"
```

### 3. 测试无效HTTP方法
```bash
curl -X DELETE https://huaman-lou.top/api/shorten
```

**预期响应:**
```
HTTP/2 404
```

## 自动化测试脚本

### Bash测试脚本
```bash
#!/bin/bash

echo "=== QuickLink API 测试 ==="

# 测试1: 创建短链接
echo "测试1: 创建短链接"
RESPONSE=$(curl -s -X POST https://huaman-lou.top/api/shorten \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.google.com"}')

echo "响应: $RESPONSE"

# 提取短码
SHORT_CODE=$(echo $RESPONSE | grep -o '"shortCode":"[^"]*"' | cut -d'"' -f4)
echo "短码: $SHORT_CODE"

# 测试2: 重定向测试
echo "测试2: 重定向测试"
REDIRECT_RESPONSE=$(curl -s -I https://huaman-lou.top/$SHORT_CODE)
echo "重定向响应: $REDIRECT_RESPONSE"

# 测试3: 无效URL测试
echo "测试3: 无效URL测试"
ERROR_RESPONSE=$(curl -s -X POST https://huaman-lou.top/api/shorten \
  -H "Content-Type: application/json" \
  -d '{"url": "invalid"}')

echo "错误响应: $ERROR_RESPONSE"

echo "=== 测试完成 ==="
```

## KV 数据验证

### 使用 wrangler 检查 KV 数据
```bash
# 查看所有键
npx wrangler kv:key list --binding SHORTLINKS_KV

# 查看特定键值
npx wrangler kv:key get "ABC123" --binding SHORTLINKS_KV

# 手动添加测试数据
npx wrangler kv:key put "TEST01" "https://test.example.com" --binding SHORTLINKS_KV

# 删除测试数据
npx wrangler kv:key delete "TEST01" --binding SHORTLINKS_KV
```

## 监控和日志

### 实时查看 Worker 日志
```bash
npm run tail
```

### 过滤特定事件
```bash
npx wrangler tail --format pretty --grep "error"
```

这些测试用例涵盖了 QuickLink 的所有主要功能，包括正常流程、错误处理、性能测试和安全验证。