const http = require('http');
const fs = require('fs');
const path = require('path');
const https = require('https');

const PORT = 3000;

// 智谱 GLM API Key - 需要替换成你的
const GLM_API_KEY = process.env.GLM_API_KEY || '414fb5c57cbc44089b9374e2778e3041.RUibsYHzgZtCEcCU';

const server = http.createServer(async (req, res) => {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // API endpoint
  if (req.url === '/api/outline' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', async () => {
      try {
        const data = JSON.parse(body);
        const { text } = data;

        if (!text) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'text 参数缺失' }));
          return;
        }

        // Call DeepSeek API
        const prompt = `你是一个学习助手。
请将以下内容整理为清晰的层级大纲，用于复习或写论文。

要求：
- 一级标题用「一、二、三」
- 二级用「1. 2. 3.」
- 三级用「•」
- 不要废话，直接输出结构

内容：
${text}`;

        const apiData = JSON.stringify({
          model: 'glm-4-flash',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.3
        });

        const options = {
          hostname: 'open.bigmodel.cn',
          path: '/api/paas/v4/chat/completions',
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${GLM_API_KEY}`,
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(apiData)
          }
        };

        const apiReq = https.request(options, (apiRes) => {
          let responseData = '';
          apiRes.on('data', chunk => { responseData += chunk; });
          apiRes.on('end', () => {
            try {
              const result = JSON.parse(responseData);
              if (result.error) {
                console.error('DeepSeek API error:', JSON.stringify(result.error));
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: result.error.message || JSON.stringify(result.error) }));
                return;
              }
              const outline = result.choices[0].message.content;
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ outline }));
            } catch (error) {
              console.error('Parse error:', responseData);
              res.writeHead(500, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ error: 'AI 调用失败: ' + responseData.substring(0, 200) }));
            }
          });
        });

        apiReq.on('error', (error) => {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'API 请求失败' }));
        });

        apiReq.write(apiData);
        apiReq.end();

      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: '请求格式错误' }));
      }
    });
    return;
  }

  // Serve static files
  let filePath = path.join(__dirname, 'public', req.url === '/' ? 'index.html' : req.url);
  
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not Found');
      return;
    }
    
    // Determine content type
    const ext = path.extname(filePath);
    const contentTypes = {
      '.html': 'text/html',
      '.js': 'text/javascript',
      '.css': 'text/css',
      '.json': 'application/json',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.gif': 'image/gif',
      '.svg': 'image/svg+xml'
    };
    
    res.writeHead(200, { 'Content-Type': contentTypes[ext] || 'text/plain' });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log('按 Ctrl+C 停止服务器');
});
