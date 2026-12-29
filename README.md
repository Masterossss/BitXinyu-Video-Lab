# BitXinyu Video Lab

用 FFmpeg 和 Node.js 提取参考帧，按时间窗口检查动效，并对照输出与参考片段。

Local tools for frame extraction, motion analysis and side-by-side review of footage you own or have permission to use.

## 快速开始

准备 Node.js、ffmpeg 和 ffprobe，确保都能从终端启动。将自有测试素材命名为 source.mp4，在仓库根目录运行以下命令。

```sh
node skills/bitxinyu-video-analysis/scripts/prepare-evidence.cjs source.mp4 evidence --interval 4
```

使用新的输出目录保存采样结果。review-overview.cjs 用于制作对照预览，verify-recreation.cjs 用于核对输出规格和指定帧。仓库还包含插件描述与[分析流程](skills/bitxinyu-video-analysis/SKILL.md)。未收录参考视频、音乐或个人项目素材。
