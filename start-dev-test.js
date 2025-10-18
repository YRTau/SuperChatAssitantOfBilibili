// 简单脚本用于启动dev环境测试页面
const { execSync } = require('child_process');

console.log('启动dev环境测试页面...');

try {
  // 使用vite直接运行dev目录
  execSync('npx vite dev --config vite.config.js', { 
    stdio: 'inherit',
    cwd: __dirname
  });
} catch (error) {
  console.error('启动失败，尝试备用方法...');
  
  // 备用方法：复制index.html到根目录
  const fs = require('fs');
  try {
    fs.copyFileSync('./dev/index.html', './test-index.html');
    console.log('已创建测试页面：./test-index.html');
    console.log('请手动在浏览器中打开或使用简单的HTTP服务器提供此文件');
  } catch (copyError) {
    console.error('创建测试页面失败:', copyError.message);
  }
}