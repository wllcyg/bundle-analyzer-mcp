export interface BundleSummary {
  totalSize: number;
  totalChunks: number;
  topChunks: { name: string; size: number }[];
}

export function parseViteStats(statsJson: any): BundleSummary {
  // 这里目前是预留的壳子，方便后面我们接入真实的 rollup-plugin-visualizer 数据
  // 目前先写一段通用的 Mock 解析逻辑以便 TDD 测试跑通
  
  const chunks = statsJson.children || [];
  
  let totalSize = 0;
  const chunkList: { name: string; size: number }[] = [];

  for (const chunk of chunks) {
    const size = chunk.renderedLength || chunk.size || 0;
    totalSize += size;
    chunkList.push({ name: chunk.name || "unknown", size });
  }

  // 降序排序并取前 10
  const topChunks = chunkList.sort((a, b) => b.size - a.size).slice(0, 10);

  return {
    totalSize,
    totalChunks: chunkList.length,
    topChunks,
  };
}
