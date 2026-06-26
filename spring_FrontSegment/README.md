# Soil AI 前端

简约多模块界面，对接 Spring Boot 后端。

## 启动

```bash
# 后端
cd ../proeduct/wwl_ai
./mvnw spring-boot:run

# 前端
npm install
npm run dev
```

访问 http://localhost:5173

## 历史记录接口（与后端一致）

后端 `HitstoryController` 返回 **messageid 字符串列表**：

| 模块 | 列表接口 | 上下文接口 | 返回 |
|------|----------|------------|------|
| 对话机器人 | `GET /ai/history/chat` | `GET /ai/history/chat/{messageid}` | 列表：messageid 数组；上下文：`[{ role, content }]` |
| 智能客服 | `GET /ai/history/service` | `GET /ai/history/service/{messageid}` | 同上 |
| ChatPDF | `GET /ai/history/pdf` | `GET /ai/history/pdf/{messageid}` | 同上 |

- 新建会话：前端生成 UUID 作为 `messageid`
- 首次发消息后，后端 `InMemoryHistory.save(type, messageid)` 自动写入历史
- 切换会话：使用不同 `messageid` 请求，后端 `ChatMemory.CONVERSATION_ID` 区分上下文

## 对话接口

| 模块 | 方法 | 路径 | 参数 |
|------|------|------|------|
| 对话机器人 | GET | `/ai/chat` | `prompt`, **`messageid`** |
| 智能客服 | GET | `/ai/service/chat` | `prompt`, **`messageid`** |
| ChatPDF | GET | `/ai/pdf/chat` | `prompt`, `fileId`, **`messageid`** |

开发模式 Vite 代理：`/ai` → `http://localhost:8080`
