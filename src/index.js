const BASE62_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

function generateShortCode() {
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += BASE62_CHARS[Math.floor(Math.random() * BASE62_CHARS.length)];
  }
  return result;
}

function isValidUrl(string) {
  try {
    const url = new URL(string);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch (_) {
    return false;
  }
}

function getHTMLPage() {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>QuickLink - URL 缩短器</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .container {
            background: white;
            padding: 2rem;
            border-radius: 10px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            width: 100%;
            max-width: 500px;
        }
        h1 {
            text-align: center;
            color: #333;
            margin-bottom: 2rem;
            font-size: 2.5rem;
        }
        .form-group {
            margin-bottom: 1.5rem;
        }
        label {
            display: block;
            margin-bottom: 0.5rem;
            color: #555;
            font-weight: 500;
        }
        input[type="url"], input[type="number"] {
            width: 100%;
            padding: 0.75rem;
            border: 2px solid #ddd;
            border-radius: 5px;
            font-size: 1rem;
            transition: border-color 0.3s;
        }
        input[type="url"]:focus, input[type="number"]:focus {
            outline: none;
            border-color: #667eea;
        }
        button {
            width: 100%;
            padding: 0.75rem;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            border-radius: 5px;
            font-size: 1rem;
            cursor: pointer;
            transition: transform 0.2s;
        }
        button:hover {
            transform: translateY(-2px);
        }
        .result {
            margin-top: 2rem;
            padding: 1rem;
            background: #f8f9fa;
            border-radius: 5px;
            display: none;
        }
        .result.show {
            display: block;
        }
        .short-url {
            font-size: 1.1rem;
            color: #667eea;
            word-break: break-all;
            margin-bottom: 1rem;
        }
        .copy-btn {
            background: #28a745;
            width: auto;
            padding: 0.5rem 1rem;
            font-size: 0.9rem;
        }
        .error {
            color: #dc3545;
            background: #f8d7da;
            border: 1px solid #f5c6cb;
            padding: 0.75rem;
            border-radius: 5px;
            margin-top: 1rem;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🔗 QuickLink</h1>
        <form id="shortenForm">
            <div class="form-group">
                <label for="url">输入要缩短的URL:</label>
                <input type="url" id="url" name="url" placeholder="https://example.com" required>
            </div>
            <div class="form-group">
                <label for="ttl">过期时间 (小时，可选):</label>
                <input type="number" id="ttl" name="ttl" min="1" max="8760" placeholder="24">
            </div>
            <button type="submit">生成短链接</button>
        </form>
        
        <div id="result" class="result">
            <div class="short-url" id="shortUrl"></div>
            <button class="copy-btn" onclick="copyToClipboard()">复制链接</button>
        </div>
        
        <div id="error" class="error" style="display: none;"></div>
    </div>

    <script>
        document.getElementById('shortenForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const url = document.getElementById('url').value;
            const ttl = document.getElementById('ttl').value;
            const resultDiv = document.getElementById('result');
            const errorDiv = document.getElementById('error');
            
            resultDiv.classList.remove('show');
            errorDiv.style.display = 'none';
            
            try {
                const response = await fetch('/api/shorten', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        url: url,
                        ttl: ttl ? parseInt(ttl) * 3600 : undefined
                    })
                });
                
                const data = await response.json();
                
                if (response.ok) {
                    document.getElementById('shortUrl').textContent = data.shortUrl;
                    resultDiv.classList.add('show');
                } else {
                    throw new Error(data.error || '生成短链接失败');
                }
            } catch (error) {
                errorDiv.textContent = error.message;
                errorDiv.style.display = 'block';
            }
        });
        
        function copyToClipboard() {
            const shortUrl = document.getElementById('shortUrl').textContent;
            navigator.clipboard.writeText(shortUrl).then(() => {
                const btn = document.querySelector('.copy-btn');
                const originalText = btn.textContent;
                btn.textContent = '已复制!';
                setTimeout(() => {
                    btn.textContent = originalText;
                }, 2000);
            });
        }
    </script>
</body>
</html>`;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    console.log(`Request URL: ${request.url}, Path: ${path}, Method: ${request.method}`);

    if (request.method === 'GET' && path === '/') {
      return new Response(getHTMLPage(), {
        headers: { 'Content-Type': 'text/html' },
      });
    }

    if (request.method === 'POST' && path === '/api/shorten') {
      try {
        const body = await request.json();
        const { url: longUrl, ttl } = body;

        if (!longUrl || !isValidUrl(longUrl)) {
          return new Response(JSON.stringify({ error: '无效的URL' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' },
          });
        }

        let shortCode;
        let attempts = 0;
        const maxAttempts = 10;

        do {
          shortCode = generateShortCode();
          const existing = await env.SHORTLINKS_KV.get(shortCode);
          if (!existing) break;
          attempts++;
        } while (attempts < maxAttempts);

        if (attempts >= maxAttempts) {
          return new Response(JSON.stringify({ error: '生成短码失败，请重试' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
          });
        }

        const expirationTtl = ttl || parseInt(env.DEFAULT_TTL) || 86400;
        
        try {
          await env.SHORTLINKS_KV.put(shortCode, longUrl, {
            expirationTtl: expirationTtl,
          });
          console.log(`Stored: ${shortCode} -> ${longUrl}`);
        } catch (kvError) {
          console.error('KV storage error:', kvError);
          return new Response(JSON.stringify({ error: 'KV存储失败' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
          });
        }

        // 根据环境动态生成短链接URL
        const baseUrl = env.CUSTOM_DOMAIN || url.origin;
        const shortUrl = `${baseUrl}/${shortCode}`;

        return new Response(JSON.stringify({
          shortUrl,
          longUrl,
          shortCode,
          expiresIn: expirationTtl
        }), {
          headers: { 'Content-Type': 'application/json' },
        });

      } catch (error) {
        return new Response(JSON.stringify({ error: '请求处理失败' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    if ((request.method === 'GET' || request.method === 'HEAD') && path.length > 1) {
      const shortCode = path.slice(1);
      console.log(`Extracted shortCode: '${shortCode}' from path: '${path}'`);
      
      if (shortCode.length >= 6 && /^[0-9A-Za-z]+$/.test(shortCode)) {
        console.log(`Attempting to lookup shortCode: ${shortCode}, length: ${shortCode.length}`);
        try {
          const longUrl = await env.SHORTLINKS_KV.get(shortCode);
          console.log(`Looking up: ${shortCode}, Found: ${longUrl}`);
          
          if (longUrl) {
            return new Response(null, {
              status: 301,
              headers: { 'Location': longUrl },
            });
          }
        } catch (error) {
          console.error('KV读取错误:', error);
        }
      }
      
      return new Response('短链接未找到或已过期', { status: 404 });
    }

    return new Response('未找到页面', { status: 404 });
  },
};