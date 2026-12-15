# 五子连珠

**[玩经典模式](https://kxdds.github.io/wuzilianzhu/#classic)　·　[玩现代模式](https://kxdds.github.io/wuzilianzhu/#modern)　·　[下载离线单文件](https://github.com/kxdds/wuzilianzhu/releases/latest/download/wuzilianzhu.html)　·　[看四套新皮肤实机演示](https://github.com/kxdds/wuzilianzhu/releases/latest/download/demo.mp4)**

先点一颗彩球，再点一个能走到的空格。让五颗或更多同色球横、竖或斜着连起来，就能消除。没连成线，棋盘会添三颗新球。每得一分，右柱就向左柱的高度靠近一点。超过左柱，皇冠就归你了。

不计时，不需要账号。支持鼠标、触屏和键盘，也可以下载一个 HTML 文件，断网玩。

## 经典模式

九行九列，七色彩球。红猫守着纪录，蓝猫跟着得分上升。第一次挑战 100 分，每消一颗得 2 分。赢了皇冠还能继续玩，下一局再来挑战自己的最高分。

[![经典模式实机画面，左柱守擂 100 分，右柱已经追到 90 分](开发/预览/classic.webp)](https://kxdds.github.io/wuzilianzhu/#classic)

## 现代模式

点右上角的「换肤」就能给同一局换套风景。棋盘、球面、双柱和消除特效一起改变，得分、落点和悔棋记录都会保留。首次打开默认使用「原木午后」，以后会记住上次的选择。

点下面的实机画面，直接进入你喜欢的主题。

| [原木午后](https://kxdds.github.io/wuzilianzhu/#modern/wood) | [深空轨道](https://kxdds.github.io/wuzilianzhu/#modern/orbit) |
| :---: | :---: |
| [![胡桃木棋盘，木雕狐狸和小熊争冠](开发/预览/wood.webp)](https://kxdds.github.io/wuzilianzhu/#modern/wood) | [![星图棋盘和玻璃珠，带行星环的双塔](开发/预览/orbit.webp)](https://kxdds.github.io/wuzilianzhu/#modern/orbit) |
| **[海风假日](https://kxdds.github.io/wuzilianzhu/#modern/coast)** | **[水墨远山](https://kxdds.github.io/wuzilianzhu/#modern/ink)** |
| [![海滨旅行海报，珐琅棋盘和灯塔](开发/预览/coast.webp)](https://kxdds.github.io/wuzilianzhu/#modern/coast) | [![宣纸棋盘、矿石彩珠和飞檐石塔](开发/预览/ink.webp)](https://kxdds.github.io/wuzilianzhu/#modern/ink) |

也能切回初版的[云境](https://kxdds.github.io/wuzilianzhu/#modern/cloud)，看看桃源月夜、霜枫夕照、雪中灯市和莲池晓雾。[初版双柱争冠演示](https://github.com/kxdds/wuzilianzhu/releases/download/v1.0.0/demo.mp4)里记录了经典双柱和日月灵狐交接皇冠的瞬间。

### 闯关与无尽棋局

12 关里有会绽放的花苞、需要解冻的冰珠，还有能补齐交叉连线的彩虹珠。想一直玩下去，可以点关名，直接选「无尽棋局」。

第一关可以把第二行中间的红珠移到棋盘正中央。试试在消除后用「穿云」摆好下一条线。法术不会打断连消，下次消除就能拿到双倍分数。

| 法术 | 消耗 | 用法 |
| --- | ---: | --- |
| 穿云 | 1 点灵力 | 越过障碍，把一颗珠子移到任意空格 |
| 幻彩 | 2 点灵力 | 将普通珠变成可以代替其他颜色的彩虹珠 |
| 绽莲 | 3 点灵力 | 选一个中心，清除周围 3 × 3 格里的珠子 |

## 分享与存档

- [直接进入经典模式](https://kxdds.github.io/wuzilianzhu/#classic) 的链接适合发给喜欢传统玩法的家人。普通[游戏入口](https://kxdds.github.io/wuzilianzhu/)会记住上次玩的模式。想分享某套皮肤，在「换肤」里选好后复制地址栏链接。链接只指定外观和模式，棋局仍保存在各自的浏览器里。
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

`main` 分支包含源码、素材、测试与离线版。GitHub Pages 从 `gh-pages` 分支提供同一款游戏，首页内含小幅预览，高清图按当前模式和皮肤加载。运行 `node 开发/build.mjs --pages` 可在 `开发/output/pages/` 生成网页版。

## 许可

项目采用 [MIT 许可证](LICENSE)。场景、题字、云境法术图标、木雕和灵狐等使用生成式图像工具创作，源图和压缩版均随仓库提供。棋盘、彩球、双柱动画和音效由代码生成。
