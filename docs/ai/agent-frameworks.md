---
chapter: "02.3"
part: ai
---

# Agent 框架与参考资料

> 主流 AI Agent 框架调研、Python 后端选型考量、参考布局网站与界面截图。

---

## 参考布局网站
<https://chat.geekai.me/video>

---

## 主流的 Agent 框架

<https://modelengine.csdn.net/690c50635511483559e2ad32.html>

当前主流的 AI Agent 开发框架：LangGraph、AutoGen、CrewAI、OpenAI Agents SDK、Google Agent Development Kit (ADK)、MetaGPT 和PydanticAI。

---

## 后端改用 Python 的选型考量

- 打算直接上 LangGraph/LangChain，做复杂的状态图、多步推理、工具编排，并且希望跟官方文档、示例一致。

- RAG/向量 要做得很重：自定义 embedding、复杂检索策略、多路召回等，Python 生态更成熟。

- 需要本地/私有化模型、微调、数据处理管道，和 numpy/pandas/ML 库深度结合。

---

## 可优化点

- [ ] 视频模板：'把“热点在画布上的位置”从当前自动环形，升级成按模板真实图层坐标定位'  这是什么意思
---

## 参考界面与布局截图

![image-20260228171557424](./assets/video-pro参考-1.png)

![image-20260228171619767](./assets/video-pro参考-2.png)

![image-20260228171641920](./assets/video-pro参考-3.png)

---

## Skill 搭建灵感：X（Twitter）多语种 AI 热点挖掘

> 使用 Grok Build 封装定时抓取、时间快照追踪与 Dashboard 的自动化监控 Skill 需求备忘。

```text
Grok Build 才是 X 爆款挖掘神器。

直接把下面的需求丟給它，叫它做成一個 Skill：

1. 首次回補 2026 年 7 月以來的 AI 熱門貼文，之後每天自動增量搜尋 2. 500 讚以上列為成熟爆款，同時找出互動成長最快，以及各語言圈排名前段的貼文 3. 掃描英文、中文、日文、韓文、阿拉伯文等語言，不要只盯著英文圈 4. 原文、作者、連結和發布時間存進 SQLite，原始資料不覆寫 5. 讚數、轉發、引用和回覆另外保存成時間快照，觀察貼文怎麼一路漲上去 6. 用 Post ID 去重，並處理貼文編輯、刪除和帳號轉為受保護狀態 7. 做一個 Dashboard，可以按語言、時間、模型、互動速度和總熱度查詢

每天跑一次適合整理已經形成的熱門話題。

真的想提早抓到準備爆的內容，就改成每六小時跑一次，再於每天晚上重新整理完整排名。

連阿拉伯語圈正在熱議、但英文圈還沒注意到的 AI 話題，都可能先被你挖出來。
```
