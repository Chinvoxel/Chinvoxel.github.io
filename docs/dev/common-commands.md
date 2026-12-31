---
chapter: "01.2"
part: dev
---

# 常用命令与速查

> 日常查阅用的终端命令、正则片段与常用工具速查，非提示词。

---

## 网络与出口 IP

### 浏览器 Network 过滤

```text
/api/ -ts -json
```

### 查看真实出口 IP 与地区

```bash
curl ifconfig.me
curl ipinfo.io
```

---

## 构建与产物检查

### 查看打包 `dist` 大小

```bash
du -sh dist/
```

---

## 常用正则片段

### 匹配 `about-` 前缀图片文件名

```regex
about-[^'"\s]+\.(png|jpg|jpeg)
```

---

## Gemini CLI / Figma MCP

用轻量级方法还原设计：仅获取指定节点（页面）的视觉快照（缩略图）。这样既能看到设计效果进行还原，又不会因为加载海量代码数据而撑爆上下文。

![Figma MCP 示意](./assets/Figma-MCP示意.png)

---

## 音视频与图片处理

### 视频探测与压缩

资源探测：

```bash
ffprobe
```

视频处理与压缩：

```bash
ffmpeg
```

### 图片压缩

直接用本机 `cwebp` 转 WebP。

---

## Vue 3 生态备忘

- **Vxe-Table**：虚拟滚动表格

![Vxe-Table](./assets/Vxe-Table示意.png)
