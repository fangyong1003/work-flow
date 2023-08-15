import {defineConfig, loadEnv, splitVendorChunkPlugin} from 'vite';
import vue from '@vitejs/plugin-vue';
import basicSsl from '@vitejs/plugin-basic-ssl';
import {resolve} from 'path';

// https://vitejs.dev/config/
export default defineConfig(({mode}) => {
  let isOpenHttps = false;
  let env = loadEnv(mode, process.cwd());
  return {
    base: env.NODE_ENV === 'production' ? '/' : '/',
    plugins: [
      vue(),
      splitVendorChunkPlugin(),
      isOpenHttps && basicSsl()
    ],
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src')
      }
    },
    server: {
      // 是否开启 https
      https: isOpenHttps,
      // 端口号
      port: 3000,
      // 监听所有地址
      host: '0.0.0.0',
      // host: 'localhost',
      // 服务启动时是否自动打开浏览器
      open: true,
      // 允许跨域
      cors: true,
      // 自定义代理规则
      proxy: {
        '/risk/': {
          changeOrigin: true,
          secure: false,
          target: 'http://credit4-test.znjf33.cn'
          // target: 'http://172.16.33.231:9082'
          // target: '172.16.33.231:9182'
        },
        '/workflow/': {
          changeOrigin: true,
          secure: false,
          target: 'http://workflow-test.znjf33.cn'
        },
        '/contract/*': {
          changeOrigin: true,
          secure: false,
          target: 'https://credit-test.znjf33.cn'
        },
        '/loan/*': {
          changeOrigin: true,
          secure: false,
          target: 'https://credit-test.znjf33.cn'
        },
        '/supply/*': {
          changeOrigin: true,
          secure: false,
          target: 'https://credit-test.znjf33.cn'
        },
        '/user/*': {
          changeOrigin: true,
          secure: false,
          target: 'https://credit-test.znjf33.cn'
        },
        '/oa/*': {
          changeOrigin: true,
          secure: false,
          target: 'https://credit-test.znjf33.cn'
        },
        '/approval/*': {
          changeOrigin: true,
          secure: false,
          target: 'https://credit-test.znjf33.cn'
        },
        '/websocket/*': {
          changeOrigin: true,
          secure: false,
          target: 'https://credit-test.znjf33.cn'
        }
      }
    },
    // esbuild: {
    //   drop: ['console', 'debugger']
    // },
    build: {
      // 设置最终构建的浏览器兼容目标
      target: 'modules',
      // 构建后是否生成 source map 文件
      sourcemap: false,
      //  chunk 大小警告的限制（以 kbs 为单位）
      chunkSizeWarningLimit: 2000,
      // 启用/禁用 gzip 压缩大小报告
      reportCompressedSize: false,
      rollupOptions: {
        output: {
          chunkFileNames: 'js/[name]-[hash].js', // 引入文件名的名称
          entryFileNames: 'js/[name]-[hash].js', // 包的入口文件名称
          assetFileNames: '[ext]/[name]-[hash].[ext]' // 资源文件像 字体，图片等
        }
      }
    },
    css: {
      preprocessorOptions: {
        less: {
          modifyVars: {
            hack: `true; @import (reference) "${resolve('src/assets/css/variables.less')}";`
          },
          javascriptEnabled: true
        }
      }
    }
  };
});
