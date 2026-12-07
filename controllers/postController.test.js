const test = require("node:test");
const assert = require("node:assert/strict");
const Module = require("node:module");

const pool = { query: null };
const originalLoad = Module._load;
let getPosts;
try {
  Module._load = function (request, parent, isMain) {
    if (parent?.filename.endsWith("/controllers/postController.js")) {
      if (request === "../db/dbconnect") return { psPool: pool };
      if (request === "../utilities/utilities") return { getImageUrl: async (name) => `url:${name}` };
      if (request === "jsonwebtoken") return {};
    }
    return originalLoad.call(this, request, parent, isMain);
  };
  ({ getPosts } = require("./postController"));
} finally {
  Module._load = originalLoad;
}

function response() {
  return {
    status(code) { this.code = code; return this; },
    json(data) { this.body = data; return this; },
  };
}

test("post queries use a bounded page and category cursor parameters", async () => {
  let query;
  pool.query = async (sql, params) => {
    query = { sql, params };
    return { rows: [{ id: 8, image: "image.jpg" }] };
  };
  const res = response();
  await getPosts({ query: { cat: "Science", before: "9" } }, res);
  assert.match(query.sql, /c\.name = \$1 and p\.id < \$2.*limit 10$/i);
  assert.deepEqual(query.params, ["Science", 9]);
  assert.equal(res.code, 200);
  assert.deepEqual(res.body, [{ id: 8, image: "image.jpg", imageurl: "url:image.jpg" }]);
});

test("first page has no filters and invalid cursors do not query", async () => {
  let calls = 0;
  pool.query = async (sql, params) => {
    calls++;
    assert.match(sql, /order by p\.id desc limit 10$/i);
    assert.deepEqual(params, []);
    return { rows: [] };
  };
  const first = response();
  await getPosts({ query: {} }, first);
  assert.deepEqual(first.body, []);
  for (const before of ["0", "1.5", "2147483648", ["5"]]) {
    const invalid = response();
    await getPosts({ query: { before } }, invalid);
    assert.equal(invalid.code, 400);
  }
  assert.equal(calls, 1);
});

test("uses the first parameter for a cursor without a category", async () => {
  pool.query = async (sql, params) => {
    assert.match(sql, /where p\.id < \$1 order by p\.id desc limit 10$/i);
    assert.deepEqual(params, [42]);
    return { rows: [] };
  };
  const res = response();
  await getPosts({ query: { before: "42" } }, res);
  assert.equal(res.code, 200);
});

test("reports a database failure instead of returning a successful response", async () => {
  pool.query = async () => { throw new Error("database unavailable"); };
  const originalError = console.error;
  console.error = () => {};
  try {
    const res = response();
    await getPosts({ query: {} }, res);
    assert.equal(res.code, 500);
    assert.equal(res.body, "Error fetching posts");
  } finally {
    console.error = originalError;
  }
});
