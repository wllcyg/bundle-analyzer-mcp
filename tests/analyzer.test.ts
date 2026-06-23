import { describe, it, expect } from "vitest";
import { parseViteStats } from "../src/analyzer.js";

describe("Bundle Analyzer Engine", () => {
  it("should parse vite stats and return top chunks correctly", () => {
    // 模拟一段简化的 rollup-plugin-visualizer raw-data 结构
    const mockStats = {
      name: "root",
      children: [
        { name: "vendor.js", renderedLength: 1024000 }, // 1000KB
        { name: "index.js", renderedLength: 512000 },   // 500KB
        { name: "utils.js", renderedLength: 10240 },    // 10KB
        { name: "small.js", renderedLength: 1024 }      // 1KB
      ]
    };

    const summary = parseViteStats(mockStats);

    expect(summary.totalChunks).toBe(4);
    // 1000 + 500 + 10 + 1 = 1511 KB (1547264 bytes)
    expect(summary.totalSize).toBe(1547264);
    
    // 验证 Top Chunks 排序
    expect(summary.topChunks.length).toBe(4);
    expect(summary.topChunks[0].name).toBe("vendor.js");
    expect(summary.topChunks[1].name).toBe("index.js");
  });

  it("should handle empty stats gracefully", () => {
    const summary = parseViteStats({});
    expect(summary.totalChunks).toBe(0);
    expect(summary.totalSize).toBe(0);
    expect(summary.topChunks.length).toBe(0);
  });
});
