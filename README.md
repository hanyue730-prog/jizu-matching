# 计组 · 连线专项训练

19 道原创仿题，58 组一一配对，附逐图说明、原理、对照表、例题、易错点与速记。使用 Vue 3、TypeScript、Vite、原生 SVG 和浏览器本地存储。没有后端、注册、远端题库或统计接口。

## 使用方法

- **离线**　双击交付包内 `offline/计组·连线专项训练.html`。可单独发送这个文件，无需安装 Node.js。聊天软件的文件预览可能阻止脚本，建议先保存到文件再用浏览器打开。
- **练习**　点左图再点右项，或用鼠标将左图拖到右项。重复点同一对可断开，改接会释放被占用的项。也可用 Tab 聚焦后按回车。图右上角可放大，放大后能横向滚动。全部连完才可提交。
- **复习**　首页进入知识点复习，可直接看标准连线和九段解析。桌面用左侧目录，窄屏点题目目录。编号和字母以当前页面为准。
- **模考**　不限时，作答期间只显示连接状态。刷新或返回仍保留考试，统一交卷后可逐题回看。未连的组得 0 分。每题得分为 5 × 正确组数 ÷ 本题组数。总分最高 95，百分制为总分 × 100 ÷ 95。各题保留原值求和，展示时最多两位小数。再次考试替换上次试卷。
- **进度**　首页按每题最近一次提交统计，正确率为全对题数除以提交题数。整张模考交卷视为提交所有题，空白题也会进入错题本。重练全部答对后移出。星标独立保留。
- **保存**　数据保存在同一浏览器、同一站点的 localStorage。不同设备和浏览器不会同步，共用同一浏览器配置会共用进度。无痕、清理站点数据、移动离线文件或浏览器限制本地文件存储时可能丢失进度。线上和离线版各自保存。
- **分享**　线上点“分享网站”或“分享本题”。链接只含题号，不带答题记录。网址末尾用 `#/q/12` 直达第 12 题，用 `#/review/12` 查看该题复习。离线版请直接分享文件，本机路径不能给同学使用。
- **适用范围**　前端仿题用于自测，源码中包含完整答案，适合期末复习。图中已说明教学模型的假设，实际硬件实现可能不同。

## 本地开发、生成和验收

推荐 Node.js 24 与 npm。在含 package.json 的项目根目录执行。

```sh
npm ci
npm run dev
```

生产构建会依次执行类型检查、内容校验、Vite 打包和离线合并。生产站点为 `dist/`，单文件写入 `offline/`。预览服务只绑定本机地址。

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

保持预览服务运行，在另一个终端进入同一目录并执行以下命令。默认使用已安装的 Google Chrome，结果写在 `test-results/`。也可以先运行 `npx playwright install chromium` 后把环境变量 BROWSER 设为 chromium。单独执行 `npm run check` 无需浏览器。

```sh
npm run test:browser
```

## 发布到 GitHub Pages

1. 登录 GitHub，在个人账号下新建空的公开仓库 `jizu-matching`。不要初始化 README 或许可证。已有本项目仓库时直接进入对应仓库。
2. 在 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。若初次没有选项，先推送代码，设置后再手动运行工作流。检查 **Settings → Actions → General** 允许本仓库使用 GitHub 官方 Actions。
3. 在新解压的源码目录打开终端。以下命令用于尚未关联远程的新副本。把 YOUR_LOGIN 换成自己的 GitHub 登录名。若仓库已有提交，先克隆再复制源码到克隆目录，避免强制覆盖。无需上传原卷或本机用户目录。
   
   ```sh
   git init -b main
   git add .gitignore .github/workflows/pages.yml README.md package.json package-lock.json index.html tsconfig.json vite.config.ts scripts src tests public
   git commit -m "Publish computer organization matching exercises"
   git remote add origin https://github.com/YOUR_LOGIN/jizu-matching.git
   git push -u origin main
   ```

4. 使用有该仓库写入及工作流更新权限的账号完成 GitHub 身份验证。工作流在推送 main 时触发，也可在 **Actions → Publish practice site → Run workflow** 手动运行。等待 build 和 deploy 都显示成功。若流程等待审批，在对应环境检查部署规则。
5. 在 **Settings → Pages** 或 deploy 作业的环境链接中取得实际网址。用未登录 GitHub 的无痕窗口打开，检查首页、开始练习、分享本题及直接刷新第 12 题的链接，再把验证过的链接发给同学。不要分享 localhost 地址。
6. 后续修改题库只需更新源码并推送 main。工作流使用 Node 24，执行 `npm ci` 和 `npm run build`，仅将 dist 发布。网页使用相对资源路径和 hash 路由，适用于仓库子目录。若要分发新版离线文件，在本机重新构建即可。

无法使用 Actions 时，可将 **dist 里的内容** 放入单独发布分支的根目录，Pages 改选 **Deploy from a branch** 并选择该分支的 `/(root)`。不要把源码根目录作为静态发布目录。

部署说明参照 [GitHub Pages 自定义工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) 和 [Vite 静态部署](https://vite.dev/guide/static-deploy.html)。

## 维护题库

- `src/bank/` 按顺序组织 4 个题库模块。每题 items 中一行是 [固定 ID, 右栏名称, 逐图讲解]。同一个 ID 在 `src/diagrams/` 指向左图。公式、例题、表格和速记也在题库中。只把可信的本地 SVG 模板放进图形模块。
- `src/engine.ts` 负责洗牌、连线唯一性、计分。每题的左右栏顺序随新尝试独立生成，刷新恢复原顺序。新增题时同步更新上限、路由、分数和测试，并在改变 ID 结构后升级存储键。
- `src/store.ts` 统一管理路由和进度。组件按首页、目录、练习、连线板、图形预览、解析、成绩单拆分。浏览器回归脚本在 `tests/browser.mjs`。
- `scripts/offline.mjs` 从同一次生产构建提取脚本和 CSS，并嵌入离线 HTML。更改分块策略后需复测断网加载。第三方许可见 `public/THIRD_PARTY_NOTICES.txt`。

## 知识核对材料

第 2 题参考[清华大学出版社《计算机组成原理》存储器章节](https://www.tup.tsinghua.edu.cn/upload/books/yz/034228-02.pdf#page=6)中的刷新模型。第 6 题核对 [Cornell CS 3410 Cache 讲义](https://www.cs.cornell.edu/courses/cs3410/2025sp/notes/caches.html)的组、行和地址字段。第 8、18 题可对照[输入输出系统与 I/O 方式](https://www.gdafc.edu.cn/wlzx/info/1023/1234.htm)。第 19 题的握手过程可对照[清华大学出版社总线定时例题](https://www.tup.tsinghua.edu.cn/upload/books/yz/067270-01.pdf#page=11)。以上链接仅供阅读，运行站点不加载这些资源。
