import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["packages/*/src/**/*.test.ts"],
    environment: "node",
    testTimeout: 20000,
    // 沙箱环境：线程池 + 单 worker，避免子进程 spawn 限制
    pool: "threads",
    maxWorkers: 1,
    minWorkers: 1,
  },
});
