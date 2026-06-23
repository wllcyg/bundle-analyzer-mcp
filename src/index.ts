#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import fs from "fs/promises";
import path from "path";

// 初始化 MCP Server
const server = new Server(
  {
    name: "bundle-analyzer-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// 注册工具
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "get_bundle_summary",
        description: "读取 Vite (rollup-plugin-visualizer) 或 Webpack 生成的 stats.json，输出打包总体积和最大的 Top 10 Chunks。用于快速诊断性能瓶颈。",
        inputSchema: {
          type: "object",
          properties: {
            statsPath: {
              type: "string",
              description: "stats.json 文件的绝对路径",
            },
            type: {
              type: "string",
              enum: ["vite", "webpack"],
              description: "构建工具类型 (vite 代表 rollup visualizer 生成的 stats)",
            }
          },
          required: ["statsPath", "type"],
        },
      },
    ],
  };
});

// 监听工具调用
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "get_bundle_summary") {
    const { statsPath, type } = args as { statsPath: string; type: "vite" | "webpack" };

    try {
      const content = await fs.readFile(statsPath, "utf-8");
      const stats = JSON.parse(content);
      
      // TODO: 这里我们将实现核心的数据剥离算法
      // 提取核心逻辑稍后编写
      
      return {
        content: [
          {
            type: "text",
            text: `成功读取 ${type} stats 文件，数据解析模块建设中...`,
          },
        ],
      };
    } catch (error: any) {
      return {
        content: [
          {
            type: "text",
            text: `读取失败: ${error.message}`,
          },
        ],
        isError: true,
      };
    }
  }

  throw new Error(`未知工具: ${name}`);
});

// 启动服务器
async function run() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Bundle Analyzer MCP Server running on stdio");
}

run().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});
