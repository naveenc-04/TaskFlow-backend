// Run while the backend is running. It only touches the task it creates.
const assert = require("node:assert");
const BASE = "http://localhost:5000/api/tasks";

async function call(method, path = "", body) {
  const res = await fetch(BASE + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}

(async () => {
  let r = await call("POST", "", { title: "SMOKE TEST", priority: "High" });
  assert.strictEqual(r.status, 201, "create failed");
  const id = r.data.task._id;
  try {
    r = await call("GET");
    assert.ok(r.data.some((t) => t._id === id), "read failed");
    r = await call("PUT", `/${id}`, { status: "Completed" });
    assert.strictEqual(r.data.task.status, "Completed", "update failed");
    r = await call("PUT", `/${id}`, { status: "Wrong" });
    assert.strictEqual(r.status, 400, "validation failed");
  } finally {
    r = await call("DELETE", `/${id}`);
    assert.strictEqual(r.status, 200, "delete failed");
  }
  console.log("All CRUD and validation checks passed");
})().catch((e) => { console.error(e.message); process.exitCode = 1; });
