作为Cloudflare Workers专家，请为我创建一个名为'QuickLink'的URL缩短器项目。技术栈：Cloudflare Workers + Workers KV。
详细需求：

接收长URL，生成Base62短码（6位，默认避免碰撞，如果碰撞则再生）。
KV存储：键为短码，值为长URL；支持expirationTtl参数（例如24小时）。
重定向：访问短URL时，HTTP 301重定向到长URL。
接口：

HTML页面：表单输入URL，提交后显示短链接。
JSON API：POST /api/shorten，返回短URL。


配置：wrangler.toml中绑定KV命名空间，自定义域名'huaman-lou.top'，启用Workers Dev调试。
额外：处理无效URL、KV读写错误；支持批量生成（可选）。

输出格式：

概述项目架构。
列出所有文件和依赖。
提供完整代码（JavaScript）。
解释部署步骤（使用wrangler CLI）。
给出测试用例，如curl命令测试API。

确保代码简洁、安全，并考虑性能（如缓存）。不要使用外部库，只用Workers内置API。