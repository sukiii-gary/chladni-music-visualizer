# 让声音显形

一个基于圆形薄板模态响应、Web Audio、Three.js 与 GPU 粒子计算的实时音乐克拉尼可视化网页。运行时不加载任何克拉尼图片、视频、GIF、Sprite Sheet 或预渲染帧。

## 运行

```bash
npm install
npm run dev
```

验证命令：

```bash
npm run typecheck
npm run build
npm run test:sites
```

推荐使用支持 WebGL2、浮点纹理和 Web Audio 的最新版 Chrome、Edge、Safari 或 Firefox。网页在不支持 WebGL 的环境中会显示低粒子数的数学场预览，不影响 UI 和音频操作；正式粒子模拟仍以 WebGL2 GPU 路径为主。

## GitHub Pages 发布

仓库包含 `.github/workflows/deploy-pages.yml`。将项目推送到公开 GitHub 仓库的 `main` 分支后：

1. 打开仓库的 **Settings → Pages**；
2. 在 **Build and deployment → Source** 中选择 **GitHub Actions**；
3. 打开 **Actions → Deploy to GitHub Pages**，等待任务完成；
4. 网站地址通常为 `https://<你的用户名>.github.io/<仓库名>/`。

Vite 使用相对资源路径，因此项目既可部署在 `github.io` 的仓库子路径，也可部署在自定义域名根路径。每次向 `main` 分支推送后，GitHub Actions 会先执行类型检查和测试，再自动更新网页。

## 架构

```text
src/
├── audio/
│   ├── audioEngine.ts       # 解码、播放、音频时钟、示例扫频合成
│   ├── stftWorker.ts        # Worker 内 Hann + radix-2 FFT + 特征提取
│   └── audioFeatures.ts     # 特征时间轴与连续插值
├── physics/
│   ├── circularPlateModes.ts # 18 组 (m,n) 圆板模态与固有频率
│   ├── modalResponse.ts      # 模态频率响应和主模态查询
│   └── chladniField.ts       # 连续模态混合与归一化
├── rendering/
│   ├── ParticleSimulation.ts # GPU ping-pong 状态更新与一次 Points 绘制
│   ├── ParticleMaterial.ts   # 高斯粒子与三套主题
│   ├── postprocessing.ts     # Afterimage、Bloom、暗角
│   ├── CanvasFallback.ts     # 无 WebGL 环境的低密度数学预览
│   └── shaders/              # 解析场梯度、GPU 计算与粒子着色器
└── components/
    └── VisualizerCanvas.tsx
```

## 数学场

预置 18 个圆形薄板降阶模态，覆盖：

- 轴对称 1–4 阶同心环；
- 2、3、4、5、6、8 阶角向分区；
- 多径向节点的花瓣、闭合曲线、放射线和蛛网形态。

每个模态按极坐标写成节点拓扑等价的紧致径向基函数：

```text
ψ_j(r, θ) = sin(β_j r + φ_j) · cos(m_j θ + α_j) · (1 - r²)
```

其中 `(1-r²)` 给出固定圆边界，`m_j` 决定角向节点，`β_j` 与径向阶数对应。当前场为：

```text
F(x, y, t) = Σ a_j(t) ψ_j(x, y)
E(x, y, t) = F(x, y, t)²
```

这是一套为实时逐粒子求值优化的圆板降阶模型：保留了圆板模态的节点圆、节点直径和 `(m,n)` 拓扑，但不是用于材料参数反演或计量级固有频率预测的 FEM 求解器。模态参数和可听域固有频率统一集中在 `circularPlateModes.ts`，渲染层不拥有物理数据。

## GPU 粒子模型

生产路径使用一个 RGBA 浮点纹理存储 `position.xy + velocity.xy`，另一个只读浮点纹理存储 `randomSeed + life/energy`。计算着色器通过两个 FBO 交替写入：

```text
acceleration = -k ∇(F²)
             - damping · velocity
             + tangentFlow
             + transientNoise
             + localRipple
```

- `-∇(F²)` 把粒子拉向 `F≈0` 的节线；
- `tangentFlow` 由场梯度旋转 90° 得到，使砂粒沿节线缓慢流动；
- spectral flux 只短暂增强扩散，噪声不生成最终图案；
- 圆形边界采用柔和反射；
- 模态改变时不重置粒子，粒子会从旧节线连续迁移到新节线；
- 模态系数在渲染侧继续进行约 220–380 ms 的收敛平滑，因此拖动进度条不会硬切图案。

粒子用一个 `THREE.Points` 和一套 `ShaderMaterial` 绘制。片元着色器生成中心明亮、边缘透明的高斯光点，启用 additive blending 且 `depthWrite=false`。后处理顺序为 Render → Afterimage → UnrealBloom → Vignette。

## 音频分析与映射

1. Web Audio API 解码 WAV、MP3、M4A 或浏览器支持的格式；
2. 多声道下混为单声道，并线性重采样到 48 kHz；
3. Worker 中使用 4096 点 Hann 窗和 1024 hop；
4. radix-2 FFT 提取 RMS、低/中/高频能量与 spectral flux；
5. 在每个模态固有频率附近执行高斯加权频谱积分；
6. 每个模态分别执行约 90 ms attack、380 ms release；
7. 播放时按时间连续插值全部 18 个模态，通常只有 2–4 个响应占主导，但不使用 winner-takes-all。

低频更偏向轴对称低阶模态，中频形成主要结构，高频增加高阶节点和细节；RMS 控制曝光与 Bloom，spectral flux 控制短暂扩散。

## 音画同步

`requestAnimationFrame` 只负责发起渲染。音乐时间只来自 `AudioContext.currentTime - startedAt`：

- 掉帧后下一帧直接采样正确音频时刻，不累积漂移；
- 暂停时模态时间保持不动，仅保留极微弱粒子漂浮；
- 跳转后立刻读取目标音频帧，粒子再于数百毫秒内自然收敛；
- 页面隐藏时计算降到约 15 FPS，恢复后重新读取实际音频时间。

## 质量分级

| 档位 | 纹理尺寸 | 粒子数 | 典型设备 |
|---|---:|---:|---|
| Low | 256×256 | 65,536 | 移动端 / 受限设备 |
| Medium | 384×384 | 147,456 | 普通桌面 |
| High | 512×512 | 262,144 | 高性能桌面 |

Auto 会结合短边尺寸、CPU 核数和可用设备内存选择 Low 或 Medium。渲染 DPR 按档位限制为 1–1.65，避免 4K/Retina 屏幕无意义地放大后处理成本。

## 验收音频

`test-fixtures/` 包含两个不依赖网络的测试文件：

- `440hz.wav`：单频输入，应稳定激活 440 Hz 附近的四向花瓣/蛛网模态；
- `60-1800hz-sweep.wav`：连续扫频，应依次经过低阶同心、4–6 向和高阶 8 向模态，过程中不重置粒子。

## 资源与清理

工程不含任何克拉尼图案图片资源。`upload/` 只保存设计参考截图，不会被应用 import，也不会进入运行时 Network。组件卸载时会释放 FBO、DataTexture、BufferGeometry、Material、Composer pass 和 WebGLRenderer。
