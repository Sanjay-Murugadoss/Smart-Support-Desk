import { describe, it, expect, vi } from "vitest";
import request from "supertest";
import { createApp } from "../../src/app.js";
import { prisma } from "./mocks/prisma.mock.js";

describe("GET /api/health", () => {
  it("returns ok when database is reachable", async () => {
    (prisma.$queryRaw as any).mockResolvedValueOnce([{ "?column?": 1 }]);

    const app = createApp();
    const res = await request(app).get("/api/health");

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.database.connected).toBe(true);
  });

  it("returns degraded when database fails", async () => {
    (prisma.$queryRaw as any).mockRejectedValueOnce(new Error("db down"));

    const app = createApp();
    const res = await request(app).get("/api/health");

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("degraded");
    expect(res.body.database.connected).toBe(false);
  });
});
