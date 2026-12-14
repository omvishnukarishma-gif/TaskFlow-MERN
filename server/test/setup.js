process.env.NODE_ENV = "test";
process.env.MONGODB_URI ??= "mongodb://127.0.0.1:27017/taskflow-test";
process.env.JWT_SECRET ??=
  "unit-test-secret-that-is-at-least-thirty-two-characters";
