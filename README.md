# Portfolio 作品集网站

纯 HTML / CSS / JS 的作品集网站，不用安装任何东西。滚动动画用 [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)（从 CDN 加载，免费）。

```
index.html      首页（文字、项目、链接都在这里改）
cha-dao.html    Chá Dào 案例详情页
mybayar-saman.html  MyBayar Saman 案例详情页
css/style.css   样式和配色（两个页面共用）
js/main.js      交互和滚动动画（两个页面共用）
images/         网站用的图：portrait.jpg 是 About 的照片，images/cha-dao/ 和 images/mybayar/ 分别是两个作品的图
video/          MyBayar 原型录影的压缩版（Login、Pay summons、Transaction history、Account）
mybayar/        你放的 MyBayar 原图和原影片，网站不直接用
tea/            Chá Dào 宣传影片：cha-dao-promo-web.mp4 是网站用的压缩版，cha-dao-promo.mp4 是你的原档
files/          简历 PDF（Resume-LimJiaJun.pdf），网站上所有 Resume 按钮都指向它；换新简历就用同名文件覆盖
```

## 怎么打开

- 最简单：直接双击 `index.html` 用浏览器打开。
- 想要自动刷新：用 VS Code 的 **Live Server** 插件，或在这个文件夹里运行 `python -m http.server 5500`，然后打开 http://localhost:5500
- 改了文件但浏览器还显示旧的？按 **Ctrl + F5** 强制刷新。
- 用 `python -m http.server` 预览时，影片不能拖进度条（这个简易服务器不支持）；上线到 Netlify 等平台就正常。

## 配色

现在用的是 **Ink & Lime**（黑底荧光绿）。以后想换，把 `index.html` 第 2 行的 `data-palette="ink"` 改成下面任意一个：

- `paper` — 米白底番茄红，温暖、杂志感
- `cobalt` — 白底钴蓝，干净、专业（瑞士风）
- `midnight` — 深蓝底淡紫，安静、高级
- `sage` — 鼠尾草绿配陶土橙，自然、亲切

想微调颜色？改 `css/style.css` 最上面的颜色变量就行（`--bg` 背景、`--text` 文字、`--accent` 主色、`--accent-2` 辅助色）。整个网站的颜色都来自这几个变量。

## 还没完成的

- **案例详情页：** 两个都完成了（`mybayar-saman.html`、`cha-dao.html`），首页卡片整张都能点进去。
- **影片：** 网站已改用压缩版 `tea/cha-dao-promo-web.mp4`（3.6 MB，原档 12.1 MB，画质几乎一样、去掉了声音）。原档 `tea/cha-dao-promo.mp4` 网站没有用到，上线前可以移出这个文件夹，免得一起上传。
- **LinkedIn / Behance：** 做好之后再加到 Contact 区。

## 照片

About 的照片是 `images/portrait.jpg`（从你的 `internphoto.png` 裁成卡片的 4:5 比例，1040×1300，107 KB）。想换照片，用同名文件覆盖就行，比例最好也是 4:5。

电脑上鼠标移上去，照片会跟着鼠标倾斜，还有一点跟着鼠标走的光。手机和平板没有 hover，照片就保持不动。

## 作品图

`images/` 里的图都是从你的 Figma 文件导出的：

- `mybayar/` — MyBayar 案例页用的图：Figma Page 2 的 4 个新画面、Page 1 的功能画面、moodboard，以及 before 截图。
  **before 截图里的 MyKad 号码、车牌、收据和交易号码都已经遮掉**（只改了网站用的副本，`mybayar/` 文件夹里的原图没动）。
- `cha-dao/` — Chá Dào 案例页用的图：5 个页面全图、茶叶筛选、详情弹窗、冲泡计时器、历史时间轴、颜色和字体变量、Tea Card 组件

想换别的画面，从 Figma 导出同名文件覆盖就行。

## 滚动效果一览（都在 `js/main.js`）

| 区块 | 效果 |
| --- | --- |
| Hero | 标题逐行遮罩出场；滚动时形状视差、内容淡出；圆形徽章跟着滚动旋转 |
| Marquee | 技能跑马灯，滚得越快它越快，往上滚会反向 |
| Work | 作品图框从小展开；MyBayar 的 3 台手机以不同速度移动；Chá Dào 的宣传影片从微微放大缩到位，滚到画面里才播放 |
| About | 大段文字随滚动逐字点亮；照片从中间展开；照片 hover 时跟着鼠标倾斜 |
| Process | 时间轴线随滚动画出来，到哪一步亮哪一步（电脑横向，手机竖向） |
| Contact / Footer | 标题逐行出场；底部大名字逐字升起 |
| MyBayar 案例页 | 封面 3 台手机以不同速度移动；Before → After：鼠标移上去新设计从右边扫过、移开变回旧的；手机和平板没有 hover，改成点一下切换，滚到画面时黄线会自动扫一半示范一次；长画面在手机框里跟着滚动；原型录影滚到画面里才播放 |
| Chá Dào 案例页 | 影片框展开并自动播放；左边的章节标题会停留跟着你读；长截图（5 个页面、时间轴、设计变量）会在框里跟着滚动；茶汤颜色逐个弹出 |

系统开启「减少动态效果」时会自动关掉所有动画，内容直接显示，影片也不会自动播放（保留播放按钮）。

## 响应式断点

- 手机：< 768px（汉堡菜单、单列）
- 平板：768–1023px
- 电脑：≥ 1024px（作品文字分左右两栏、流程横向）

## 上线

网站放在 GitHub Pages：**https://jjunl23.github.io/portfolio/**（repo：https://github.com/JjunL23/portfolio）

改了文件之后，在 `F:\pf` 里运行这三行就会更新网站（1–2 分钟后生效）：

```bash
git add -A
git commit -m "说明改了什么"
git push
```

**下面这些不会被上传**（写在 `.gitignore` 里），留在电脑上就好：

- `mybayar/` — 里面的 before 原图**没有遮 MyKad 号码和车牌**，绝对不要从 `.gitignore` 拿掉。网站用的是 `images/mybayar/` 和 `video/` 里处理过的版本。
- `tea/cha-dao-promo.mp4` — 12 MB 的原档，网站用不到。
- `internphoto.png` — 照片原档（1.9 MB），网站用的是 `images/portrait.jpg`。
