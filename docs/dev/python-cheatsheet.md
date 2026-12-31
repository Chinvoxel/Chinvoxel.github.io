---
chapter: "01.4"
part: dev
---

# Python 速查

> Python 日常语法速查：异常抛出与 f-string 格式化。

---

## 异常抛出（`raise`）

```python
10 for node in nodes:
   11     # 💡 每一个节点都用 try 包起来，保证一个死掉，不影响下一个
   12     try:
   13         print(f"🔍 正在检查节点：{node['name']}...")
   14
   15         # --- 老大的思路：try 包裹 if，主动抛出异常 ---
   16         if node["config"] is None:
   17             # 💡 发现苗头不对，立刻手动“报警” (raise)
   18             # 这一行一旦执行，代码会立刻跳到下方的 except 块
   19             raise ValueError(f"【{node['name']}】的配置参数丢了！无法执行！")
   20
   21         # 如果 if 没通过（即配置没问题），才会执行到这里
   22         print(f"🤖 节点【{node['name']}】一切正常，正在调用 LLM...")
   23         # 模拟调用大模型...
   24
   25     except ValueError as e:
   26         # --- 老大的思路：except 统一处理异常 ---
   27         print(f"⚠️ 拦截到业务逻辑错误：{e}")
   28         # 这里我们可以把节点状态标记为“跳过”或“失败”
   29         continue  # 💡 关键！这行让循环直接去处理下一个 node，不让程序崩溃
   30
   31     except Exception as e:
   32         # 兜底：处理那些没预料到的系统崩溃（比如网络断了）
   33         print(f"💥 捕获到未知的系统崩溃：{e}")
   34
   35 print("\n🏁 老大汇报：所有节点扫描完毕，流程依然稳健！")
```

---

## 字符串格式化（`f-string`）

```python
  1 def merge_data(data_a, data_b):
    2     # 用 f-string 加个换行符 \n，让两个数据排版更好看
    3     combined = f"{data_a}\n---\n{data_b}"
    4     return combined
```

### 模板字符串基础写法

```python
 result_a = safe_divide(100, 5)
 print(f"✅ 每个成本：{result_a} 元\n")
```
