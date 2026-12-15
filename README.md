# 五子连珠 · 云境

**[玩经典模式](https://kxdds.github.io/wuzilianzhu/#classic)　·　[玩现代模式](https://kxdds.github.io/wuzilianzhu/#modern)　·　[下载离线单文件](https://github.com/kxdds/wuzilianzhu/releases/latest/download/wuzilianzhu.html)　·　[看 21 秒实机演示](https://github.com/kxdds/wuzilianzhu/releases/latest/download/demo.mp4)**

先点一颗彩球，再点一个能走到的空格。让五颗或更多同色球横、竖或斜着连起来，就能消除。没连成线，棋盘会添三颗新球。每得一分，右柱就向左柱的高度靠近一点。超过左柱，皇冠就归你了。

不计时，不需要账号。支持鼠标、触屏和键盘，也可以下载一个 HTML 文件，断网玩。

## 经典模式

九行九列，七色彩球。红猫守着纪录，蓝猫跟着得分上升。第一次挑战 100 分，每消一颗得 2 分。赢了皇冠还能继续玩，下一局再来挑战自己的最高分。

[![经典模式实机画面，左柱守擂 100 分，右柱已经追到 90 分](开发/预览/classic.webp)](https://kxdds.github.io/wuzilianzhu/#classic)

## 现代模式

从月下桃源到枫林、雪镇和莲池，玩过 12 关，或者直接开启无尽棋局。让花苞绽放，解冻冰珠，利用彩虹珠完成交叉连线。消除时星光会汇入月灵的青玉柱，破纪录后就能看到皇冠飞过棋盘。

[![现代模式实机画面，月灵超过日灵，金色皇冠飞向右柱](开发/预览/modern.webp)](https://kxdds.github.io/wuzilianzhu/#modern)

第一关可以把第二行中间的红珠移到棋盘正中央。试试在消除后用「穿云」摆好下一条线。法术不会打断连消，下次消除就能拿到双倍分数。

| 法术 | 消耗 | 用法 |
| --- | ---: | --- |
| 穿云 | 1 点灵力 | 越过障碍，把一颗珠子移到任意空格 |
| 幻彩 | 2 点灵力 | 将普通珠变成可以代替其他颜色的彩虹珠 |
| 绽莲 | 3 点灵力 | 选一个中心，清除周围 3 × 3 格里的珠子 |

## 分享与存档

- [直接进入经典模式](https://kxdds.github.io/wuzilianzhu/#classic) 的链接适合发给喜欢传统玩法的家人。普通[游戏入口](https://kxdds.github.io/wuzilianzhu/)会记住上次玩的模式。
- 想离线玩，下载 `wuzilianzhu.html` 后用浏览器打开。也可以直接打开仓库里的 [五子连珠.html](五子连珠.html)。
- 进度只保存在当前浏览器。在线和离线的存档分开，换设备或版本可在「设置」中导出和导入存档。
- 卡住时点「提示」，走错了点「悔棋」。在「设置」里还可以给每种颜色加上独特符号，或减少动态效果。

## 开发与验证

[开发说明](开发/README.md) · [美术素材和生成提示词](开发/ART.md) · [发行版本](https://github.com/kxdds/wuzilianzhu/releases)

游戏使用原生 JavaScript、Canvas、WebGL 和 Web Audio。无法使用 WebGL 时会自动切换到 Canvas。直接打开 `开发/index.html` 即可调试源码。用 Node.js 22 或更新版本可以重新生成单文件并运行测试，无需安装 npm 依赖。

```sh
git clone https://github.com/kxdds/wuzilianzhu.git
cd wuzilianzhu
node 开发/build.mjs
node --test 开发/tests/*.test.js
```

`main` 分支包含源码、素材、测试与离线版。GitHub Pages 从 `gh-pages` 分支提供同一份游戏。

## 许可

项目采用 [MIT 许可证](LICENSE)。场景、题字、法术图标和灵狐等使用生成式图像工具创作，源图和压缩版均随仓库提供。棋盘、彩球、双柱动画和音效由代码生成。
