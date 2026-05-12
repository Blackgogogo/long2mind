const axios = require('axios');

module.exports = async (req, res) => {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { text } = req.body;

  if (!text || typeof text !== 'string') {
    return res.status(400).json({ error: 'text 参数缺失或格式错误' });
  }

  const apiKey = process.env.DEEPSEEK_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: 'DEEPSEEK_API_KEY 未配置' });
  }

  try {
    const prompt = `你是一个学习助手。
请将以下内容整理为清晰的层级大纲，用于复习或写论文。

要求：
- 一级标题用「一、二、三」
- 二级用「1. 2. 3.」
- 三级用「•」
- 不要废话，直接输出结构

内容：
${text}`;

    const response = await axios.post(
      'https://api.deepseek.com/v1/chat/completions',
      {
        model: 'deepseek-chat',
        messages: [
          { role: 'user', content: prompt }
        ],
        temperature: 0.3
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const outline = response.data.choices[0].message.content;

    res.status(200).json({ outline });

  } catch (error) {
    console.error('DeepSeek API error:', error.response?.data || error.message);
    
    if (error.response?.status === 401) {
      return res.status(500).json({ error: 'DeepSeek API Key 无效' });
    }
    
    res.status(500).json({ error: 'AI 服务调用失败，请重试' });
  }
};
