<template>
  <div id="app">
    <div class="header">
      <h1>Long2Mind</h1>
      <p>粘贴论文 / 文献 / 讲义，一键生成复习大纲</p>
    </div>

    <div class="card">
      <textarea 
        v-model="inputText" 
        placeholder="粘贴你的长文本..."
      ></textarea>
      <button 
        class="btn" 
        @click="generateOutline"
        :disabled="loading || !inputText.trim()"
      >
        {{ loading ? '生成中...' : '生成大纲' }}
      </button>
    </div>

    <div class="card" v-if="outline">
      <div class="result">
        <div class="button-group">
          <h3 style="margin: 0;">生成的大纲</h3>
          <button class="btn copy-btn" @click="copyOutline">
            {{ copySuccess ? '已复制 ✓' : '一键复制' }}
          </button>
        </div>
        <pre>{{ outline }}</pre>
      </div>
    </div>

    <div class="error" v-if="error">
      {{ error }}
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'App',
  data() {
    return {
      inputText: '',
      outline: '',
      loading: false,
      error: '',
      copySuccess: false
    }
  },
  methods: {
    async generateOutline() {
      if (!this.inputText.trim()) return;
      
      this.loading = true;
      this.error = '';
      this.outline = '';
      
      try {
        const response = await axios.post('/api/outline', {
          text: this.inputText
        });
        
        this.outline = response.data.outline;
      } catch (err) {
        this.error = err.response?.data?.error || '生成失败，请重试';
      } finally {
        this.loading = false;
      }
    },
    async copyOutline() {
      try {
        await navigator.clipboard.writeText(this.outline);
        this.copySuccess = true;
        setTimeout(() => {
          this.copySuccess = false;
        }, 2000);
      } catch (err) {
        this.error = '复制失败，请手动复制';
      }
    }
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  padding: 20px;
}

#app {
  max-width: 800px;
  margin: 0 auto;
}

.header {
  text-align: center;
  color: white;
  margin-bottom: 30px;
}

.header h1 {
  font-size: 2.5em;
  margin-bottom: 10px;
}

.header p {
  font-size: 1.1em;
  opacity: 0.9;
}

.card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 20px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
}

textarea {
  width: 100%;
  min-height: 200px;
  padding: 12px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  font-family: monospace;
  resize: vertical;
  transition: border-color 0.3s;
}

textarea:focus {
  outline: none;
  border-color: #667eea;
}

.btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 12px 32px;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
  transition: opacity 0.3s;
  margin-top: 12px;
}

.btn:hover:not(:disabled) {
  opacity: 0.9;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.result {
  margin-top: 20px;
}

.result h3 {
  color: #333;
  margin-bottom: 12px;
}

pre {
  background: #f5f5f5;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 16px;
  white-space: pre-wrap;
  word-wrap: break-word;
  font-family: "Courier New", monospace;
  font-size: 14px;
  line-height: 1.6;
  max-height: 500px;
  overflow-y: auto;
}

.copy-btn {
  background: #4caf50;
  margin-left: 12px;
}

.copy-btn:hover {
  background: #45a049;
}

.button-group {
  display: flex;
  align-items: center;
  gap: 12px;
}

.error {
  background: #ffebee;
  color: #c62828;
  padding: 12px;
  border-radius: 8px;
  margin-top: 12px;
}
</style>
