---
chapter: "02.4"
part: ai
---

# 大模型 HTTP API 调用示例（Python）

> 通过标准 HTTP POST 请求调用兼容 OpenAI 格式的大模型接口（以 DeepSeek 为例）。请通过环境变量 `DEEPSEEK_API_KEY` 注入您自己的 API Key。

---

## 调用脚本示例
```python
import requests
import json
import os

def chat_with_llm(prompt, api_key):
    """
    【大模型实战】通过标准的 HTTP POST 请求调用大模型
    这里以 DeepSeek (或兼容 OpenAI 格式的 API) 为例
    """
    print(f"🤖 收到老大指令：【{prompt}】")
    print("📡 正在向大模型服务器发送 POST 请求...\n")
    
    # 1. 设置 API 地址 (这里以 DeepSeek 的官方 API 为例)
    # 如果用 OpenAI，就是 https://api.openai.com/v1/chat/completions
    url = "https://api.deepseek.com/chat/completions"
    
    # 2. 准备请求头 (Headers) -> 相当于给服务器看我们的“VIP 通行证”
    headers = {
        "Content-Type": "application/json", # 告诉服务器咱们发的是 JSON 数据
        "Authorization": f"Bearer {api_key}" # 塞入老大的专属秘钥
    }
    
    # 3. 准备请求体 (Payload) -> 就是咱们给大模型下达的任务书
    # 这个结构是全网通用的 OpenAI 格式标准！
    payload = {
        "model": "deepseek-chat", # 指定用哪个脑子
        "messages": [
            # System 设定 Agent 的人设
            {"role": "system", "content": "你是一个幽默的文案大师，回答尽量简短。"},
            # User 也就是老大您的指令
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.7 # 0.0 最严谨，1.0 最放飞自我
    }
    
    try:
        # 4. 发射！注意：向大模型发指令必须用 POST，并且用 json=payload 传数据
        # 咱们刚才学 JSON 的时候说过了，这里 requests 库会自动把 payload 字典转成 JSON 字符串发过去
        response = requests.post(url, headers=headers, json=payload, timeout=30)
        
        # 5. 检查回信
        if response.status_code == 200:
            # 成功了！把服务器回的 JSON 字符串翻译成咱们的字典
            result_dict = response.json()
            
            # 💡 扒开层层包装，拿到大模型真正说的那句话
            # 结构解析：去 'choices' 列表拿第 0 个选项，去 'message' 字典拿 'content'
            reply = result_dict["choices"][0]["message"]["content"]
            return True, reply
            
        else:
            # 如果报错了（比如 Key 不对，欠费了）
            # 服务器也会回一段 JSON 告诉你死因，咱们也把它打印出来
            error_msg = response.json()
            return False, f"调用失败！状态码 {response.status_code}，原因：{error_msg}"
            
    except requests.exceptions.Timeout:
        return False, "请求超时，连接已断开"
    except Exception as e:
        return False, f"网络请求异常：{e}"

# --- 实战演习 ---
if __name__ == "__main__":
    print("[LLM API] 启动连通性测试")
    
    # 通过环境变量注入真实 API Key（请勿硬编码提交）
    # 如改用其他兼容 OpenAI 协议的模型服务，替换上方 url 与 model 即可
    MY_SECRET_KEY = os.getenv("DEEPSEEK_API_KEY", "sk-xxxx")  # 请通过环境变量 DEEPSEEK_API_KEY 注入真实 Key
    
    # 准备给大模型的指令
    my_prompt = "用一句话推销一杯冰美式咖啡。"
    
    if not MY_SECRET_KEY or MY_SECRET_KEY.startswith("sk-xxxx"):
        print("\n未检测到有效的 DEEPSEEK_API_KEY 环境变量")
        print("请先执行 export DEEPSEEK_API_KEY=你的真实密钥 后重试")
    else:
        is_success, response_text = chat_with_llm(my_prompt, MY_SECRET_KEY)
        
        print("-" * 40)
        if is_success:
            print(f"模型响应：\n\n{response_text}")
        else:
            print(f"调用失败：\n{response_text}")
```
