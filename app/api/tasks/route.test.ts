import { beforeAll, describe, expect, it } from "vitest";

let POST: (request: Request) => Promise<Response>;
beforeAll(async () => {
  process.env.DB_FILE = ":memory:"; // before the route opens its shared DB
  ({ POST } = await import("./route"));
});

const post = (body: string) =>
  POST(new Request("http://localhost/api/tasks", { method: "POST", headers: { "content-type": "application/json" }, body }));

describe("POST /api/tasks — estimateHours (TASK-7, AC 2)", () => {
  it("R1: 201 for an accepted estimate", async () => {
    const res = await post(JSON.stringify({ title: "x", estimateHours: 8 }));
    expect(res.status).toBe(201);
    expect((await res.json()).estimateHours).toBe(8);
  });

  it("R2: 422 for a fraction", async () => {
    const res = await post(JSON.stringify({ title: "x", estimateHours: 1.5 }));
    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({ error: "estimateHours must be a whole number 1..40" });
  });

  it("R3: 422, not 500, for a non-numeric string", async () => {
    const res = await post(JSON.stringify({ title: "x", estimateHours: "abc" }));
    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({ error: "estimateHours must be a whole number 1..40" });
  });

  it("R4: 201 without an estimate", async () => {
    const res = await post(JSON.stringify({ title: "x" }));
    expect(res.status).toBe(201);
    expect((await res.json()).estimateHours).toBeNull();
  });

  it("R5: 2.0 in raw JSON is a whole number", async () => {
    const res = await post('{"title":"x","estimateHours":2.0}');
    expect(res.status).toBe(201);
    expect((await res.json()).estimateHours).toBe(2);
  });
});
