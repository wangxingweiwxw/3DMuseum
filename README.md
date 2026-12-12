# 万物有迹 · 3DMuseum

从一页绘本，走进万物的故事。四馆各 11 页绘本，并提供可选择主角、步行游览和观察展品的 Three.js 展厅。

- 山西博物院：四层展厅与十件立体展品。
- 上海自然博物馆：五层连续步行动线、恐龙与动物展示。
- 贾湖遗址博物馆：庭院式展区与遗址发现。
- 盐城市博物馆：历史主题展区与制盐互动。

网站：https://3dmuseum.chipai.cc

[20 秒实机演示](media/demo-20s.mp4)

## 本地开发

使用 Node.js 22.12 或更高版本：

```sh
npm ci
npm test
npm run build
npm start
```

打开 http://127.0.0.1:4174 。修改 `index.html` 和 `assets/js`、`assets/css` 后重新构建。WASD / 方向键移动，点击地面或选择展品自动寻路，靠近后按 E 观察。手机端使用触控按钮。图鉴默认收起，绘本和 3D 可随时切换，发现记录保存在浏览器本地。

## Cloudflare 部署

部署采用 Cloudflare 当前 Pages 命令所引导的 Workers + Static Assets 方式：`3dmuseum` 托管 `dist` 静态资源并绑定 `3dmuseum.chipai.cc`，Worker 提供 `/api/health`。页面和模型由静态资源服务直接返回，仅 `/api/*` 优先运行 Worker。配置见 `wrangler.jsonc`；这是统一部署，不依赖旧版独立 Pages 项目。

```sh
npx wrangler login
npm run deploy
```

当前使用 Wrangler 直接部署；推送 GitHub 后需运行上述部署命令更新线上内容。`deploy:pages` 和 `deploy:worker` 都指向同一完整部署。登录信息仅由 Wrangler 在本机保存，不进入仓库。

Three.js 核心文件必须保留在 `assets/vendor/three/runtime/`。不要改回 `build/`：一些源码打包工具会排除此目录，从而导致首页可用但所有 3D 展厅失败。构建会检查核心依赖及 Draco 解码器是否存在。

## 素材与许可

仓库保留原有 MIT 代码许可，第三方模型、馆藏照片、绘本和演示配乐不因该许可变为 MIT 素材。各资源来源与使用条件见 `assets/museum` 下的 `SOURCES.md`、`ANIMAL-SOURCES.md` 和相关数据清单；Three.js 许可见 `assets/vendor/three/LICENSE`。演示配乐来自用户提供的 `water.mp3`。

部分绘本及动物模型为 AI 辅助生成；部分展品为程序化示意形体。建筑与布展是知识探索用途的艺术化空间，并非测绘级复原。原始文件校验信息描述原素材，本仓库使用 WebP 图片和 Draco 压缩模型。项目无需登录，也没有运行时大模型对话。

## 加载优化（2026-12-12）

沿用知乎部署版的全部 WebP 图片和 Draco 模型，308 个素材文件与该版本一致。场馆改为首次进入时初始化，避免上海馆同时创建其他三馆及下载它们的参考图。生产构建通过 esbuild 合并、压缩脚本，3D 模块仍在进入展厅后按需下载。带内容哈希的脚本可长期缓存；模型与图片缓存一小时，并允许后台刷新。

构建产物在 `dist/assets/app`，源代码继续保留在 `assets/js`。Draco 解码器路径在构建时转换为相对站点的稳定 URL，避免脚本合并后模型解码失败。
