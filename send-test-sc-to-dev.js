// 脚本用于向开发服务器发送测试SC数据
const { execSync } = require('child_process');

// 测试数据
const testData = {
  cmd: 'SUPER_CHAT_MESSAGE',
  data: {
    background_bottom_color: '#E2B52B',
    background_color: '#FFF1C5',
    background_color_end: '#EEBE5C',
    background_color_start: '#EAB400',
    message: '开发服务器测试SC消息',
    price: 100,
    time: 300,
    medal_info: {
      medal_name: '测试勋章',
      medal_level: 10,
      medal_color: '#1a544b'
    },
    user_info: {
      uname: '测试用户'
    },
    id: Date.now()
  }
};

console.log('向开发服务器发送测试SC数据...');

// 构建一个简单的HTML页面，用于注入到开发服务器
const htmlContent = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>开发服务器SC测试</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      margin: 20px;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      border: 1px solid #ddd;
      border-radius: 8px;
    }
    h1 {
      color: #EAB400;
      text-align: center;
    }
    .info {
      background-color: #f5f5f5;
      padding: 15px;
      border-radius: 4px;
      margin-bottom: 20px;
    }
    code {
      background-color: #eee;
      padding: 2px 5px;
      border-radius: 3px;
    }
    .btn {
      background-color: #EAB400;
      color: #72110E;
      border: none;
      padding: 10px 20px;
      border-radius: 4px;
      cursor: pointer;
      font-size: 16px;
      font-weight: bold;
    }
    .btn:hover {
      background-color: #EEBE5C;
    }
    .data-display {
      background-color: #f0f0f0;
      padding: 15px;
      border-radius: 4px;
      font-family: monospace;
      white-space: pre-wrap;
      word-break: break-all;
      margin-bottom: 20px;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>开发服务器SC测试</h1>
    <div class="info">
      <p>此页面将模拟向B站直播页面发送SC消息，用于测试扩展的全屏SC显示功能。</p>
      <p>请确保开发服务器正在运行：<code>http://localhost:3000</code></p>
    </div>
    
    <h2>测试数据</h2>
    <div class="data-display" id="data-display">${JSON.stringify(testData, null, 2)}</div>
    
    <button class="btn" id="send-btn">发送测试SC</button>
    <button class="btn" id="custom-btn">自定义SC</button>
  </div>

  <script>
    // 测试数据对象
    const testData = ${JSON.stringify(testData)};
    
    // 发送测试SC
    function sendTestSC(data) {
      // 模拟B站直播页面的SC消息事件
      // 由于我们在浏览器环境中，我们将通过事件方式模拟
      
      console.log('发送测试SC数据:', data);
      
      // 创建自定义事件
      const scEvent = new CustomEvent('bilibili:sc:message', {
        detail: data
      });
      
      // 触发事件
      window.dispatchEvent(scEvent);
      
      // 同时也尝试通过window对象直接传递数据
      if (!window.__bilibili_fullscreen_sc_test) {
        window.__bilibili_fullscreen_sc_test = [];
      }
      window.__bilibili_fullscreen_sc_test.push(data);
      
      alert('测试SC已发送！请检查开发服务器界面');
    }
    
    // 自定义SC
    function customSC() {
      const message = prompt('请输入SC消息:', testData.data.message);
      if (message !== null) {
        const price = parseInt(prompt('请输入SC价格:', testData.data.price));
        if (!isNaN(price)) {
          const customData = JSON.parse(JSON.stringify(testData));
          customData.data.message = message;
          customData.data.price = price;
          customData.data.id = Date.now();
          
          // 更新显示
          document.getElementById('data-display').textContent = JSON.stringify(customData, null, 2);
          
          sendTestSC(customData);
        }
      }
    }
    
    // 添加事件监听
    document.getElementById('send-btn').addEventListener('click', () => {
      sendTestSC(testData);
    });
    
    document.getElementById('custom-btn').addEventListener('click', customSC);
    
    // 自动执行发送，方便测试
    setTimeout(() => {
      console.log('自动发送测试SC，用于开发环境测试');
      sendTestSC(testData);
    }, 1000);
    
    // 定期发送测试SC，模拟连续收到SC的场景
    let count = 1;
    setInterval(() => {
      const intervalData = JSON.parse(JSON.stringify(testData));
      intervalData.data.message = "自动测试SC " + count++;
      intervalData.data.id = Date.now();
      intervalData.data.price = 50 + (count % 200);
      
      sendTestSC(intervalData);
    }, 5000);
  </script>
</body>
</html>
`;

// 写入到dev目录下，以便开发服务器可以访问
const fs = require('fs');
const path = require('path');
const outputPath = path.join(__dirname, 'dev', 'sc-test.html');

fs.writeFileSync(outputPath, htmlContent);
console.log(`已创建测试页面: ${outputPath}`);
console.log(`请在浏览器中访问: http://localhost:3000/dev/sc-test.html`);

// 提示开发服务器已在运行
console.log('\n开发服务器正在运行: http://localhost:3000');
console.log('测试SC数据将通过事件和window对象传递给扩展代码');
console.log('请确保扩展代码监听了bilibili:sc:message事件或检查window.__bilibili_fullscreen_sc_test数组');