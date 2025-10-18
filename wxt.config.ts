import { defineConfig } from 'wxt'
import { ReplaceUnsafeWindowPlugin } from './vite-plugin-replace'; // 导入自定义插件



// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: '全屏显示SC，yrt自用版，固定显示10s，基于B站SC助手',
    permissions: ['storage', 'tabs'],
    host_permissions: ['*://*.bilibili.com/*'],
    icons: {
      16: 'icons/icon-16.png',
      32: 'icons/icon-32.png',
      48: 'icons/icon-48.png',
    }
  },
  runner: {
    startUrls: ['https://live.bilibili.com/7777'],
  },
  hooks: {
    build: {
      manifestGenerated(_, manifest) {
        manifest.web_accessible_resources = [
          {
            resources: ['*.css'],
            matches: ['https://live.bilibili.com/*'],
          },
          {
            resources: ['bilibili-web-show-ip-location.user.js', 'hook-vue3-proxy.js'],
            matches: ['https://bilibili.com/*', 'https://*.bilibili.com/*'],
          },
        ]
      },
    },
  },
  vite: () => ({
    plugins: [
      ReplaceUnsafeWindowPlugin({
        regex: /\bunsafeWindow\b/g, // 要替换的正则
        replacement: 'window', // 替换成的新字符串
      })
    ],
  }),
})
