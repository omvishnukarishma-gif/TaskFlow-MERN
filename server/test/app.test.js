import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { app } from "../src/app.js";
import { Task } from "../src/models/Task.js";
import { User } from "../src/models/User.js";

let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

beforeEach(async () => {
  await Task.deleteMany({});
  await User.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe("API foundation", () => {
  it("reports the API health status", async () => {
    const response = await request(app).get("/api/v1/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
  });
});

describe("authentication API", () => {
  it("registers, authenticates, identifies, and logs out a user", async () => {
    const client = request.agent(app);
    const registration = await client.post("/api/v1/auth/register").send({
      name: "Ada Lovelace",
      email: "Ada@example.com",
      password: "correct-horse-battery",
    });

    expect(registration.status).toBe(201);
    expect(registration.body.user).toMatchObject({
      name: "Ada Lovelace",
      email: "ada@example.com",
    });
    expect(registration.body.user).not.toHaveProperty("passwordHash");
    expect(registration.headers["set-cookie"][0]).toContain("HttpOnly");

    const savedUser = await User.findOne({ email: "ada@example.com" }).select(
      "+passwordHash",
    );
    expect(savedUser.passwordHash).not.toBe("correct-horse-battery");

    const currentUser = await client.get("/api/v1/auth/me");
    expect(currentUser.status).toBe(200);
    expect(currentUser.body.user.id).toBe(registration.body.user.id);

    const logout = await client.post("/api/v1/auth/logout");
    expect(logout.status).toBe(204);
    expect((await client.get("/api/v1/auth/me")).status).toBe(401);

    const login = await client.post("/api/v1/auth/login").send({
      email: "ada@example.com",
      password: "correct-horse-battery",
    });
    expect(login.status).toBe(200);
    expect(login.body.user.email).toBe("ada@example.com");
  });

  it("validates registration and rejects duplicate accounts and bad credentials", async () => {
    const invalid = await request(app)
      .post("/api/v1/auth/register")
      .send({ name: "A", email: "not-an-email", password: "short" });
    expect(invalid.status).toBe(400);

    const account = {
      name: "Grace Hopper",
      email: "grace@example.com",
      password: "a-secure-password",
    };
    expect((await request(app).post("/api/v1/auth/register").send(account)).status).toBe(
      201,
    );
    expect((await request(app).post("/api/v1/auth/register").send(account)).status).toBe(
      409,
    );
    expect(
      (
        await request(app)
          .post("/api/v1/auth/login")
          .send({ email: account.email, password: "incorrect" })
      ).status,
    ).toBe(401);
  });

  it("requires authentication for the current-user endpoint", async () => {
    const response = await request(app).get("/api/v1/auth/me");
    expect(response.status).toBe(401);
    expect(response.body.error).toBe("Authentication required");
  });

  it("rejects malformed JSON and requests from an unapproved origin", async () => {
    const malformed = await request(app)
      .post("/api/v1/auth/register")
      .set("Content-Type", "application/json")
      .send('{"name":');
    expect(malformed.status).toBe(400);
    expect(malformed.body.error).toBe("Invalid request");

    const forbiddenOrigin = await request(app)
      .post("/api/v1/auth/register")
      .set("Origin", "https://untrusted.example")
      .send({
        name: "Blocked User",
        email: "blocked@example.com",
        password: "a-secure-password",
      });
    expect(forbiddenOrigin.status).toBe(403);
  });

  it("rejects passwords that exceed bcrypt's supported byte length", async () => {
    const response = await request(app)
      .post("/api/v1/auth/register")
      .send({
        name: "Long Password",
        email: "long-password@example.com",
        password: "é".repeat(40),
      });

    expect(response.status).toBe(400);
  });
});

describe("task API", () => {
  async function createAccount(name, email) {
    const client = request.agent(app);
    const response = await client.post("/api/v1/auth/register").send({
      name,
      email,
      password: "a-secure-password",
    });
    expect(response.status).toBe(201);
    return client;
  }

  it("creates, filters, reads, updates, and deletes an owned task", async () => {
    const client = await createAccount("Taylor User", "taylor@example.com");
    const created = await client.post("/api/v1/tasks").send({
      title: "Prepare assessment",
      description: "Finish the MERN task flow",
      dueDate: "2026-12-20",
      priority: "High",
    });

    expect(created.status).toBe(201);
    expect(created.body.task).toMatchObject({
      title: "Prepare assessment",
      priority: "High",
      status: "Pending",
    });
    expect(created.body.task).not.toHaveProperty("user");

    const list = await client.get("/api/v1/tasks?status=Pending&priority=High");
    expect(list.status).toBe(200);
    expect(list.body.tasks).toHaveLength(1);
    expect(list.body.pagination).toMatchObject({ page: 1, limit: 20, total: 1 });

    const updated = await client
      .patch(`/api/v1/tasks/${created.body.task.id}`)
      .send({ status: "In Progress", title: "Finish assessment" });
    expect(updated.status).toBe(200);
    expect(updated.body.task).toMatchObject({
      title: "Finish assessment",
      status: "In Progress",
    });

    const detail = await client.get(`/api/v1/tasks/${created.body.task.id}`);
    expect(detail.body.task.id).toBe(created.body.task.id);

    expect((await client.delete(`/api/v1/tasks/${created.body.task.id}`)).status).toBe(
      204,
    );
    expect((await client.get("/api/v1/tasks")).body.tasks).toHaveLength(0);
  });

  it("prevents a different user from reading or changing a task", async () => {
    const owner = await createAccount("Owner User", "owner@example.com");
    const otherUser = await createAccount("Other User", "other@example.com");
    const created = await owner.post("/api/v1/tasks").send({
      title: "Private task",
    });
    const taskUrl = `/api/v1/tasks/${created.body.task.id}`;

    expect((await otherUser.get(taskUrl)).status).toBe(404);
    expect((await otherUser.patch(taskUrl).send({ title: "Stolen" })).status).toBe(
      404,
    );
    expect((await otherUser.delete(taskUrl)).status).toBe(404);
    expect((await otherUser.get("/api/v1/tasks")).body.tasks).toHaveLength(0);
    expect((await owner.get(taskUrl)).status).toBe(200);
  });

  it("rejects invalid task data and unauthenticated access", async () => {
    const unauthenticated = await request(app)
      .post("/api/v1/tasks")
      .send({ title: "No session" });
    expect(unauthenticated.status).toBe(401);

    const client = await createAccount("Jordan User", "jordan@example.com");
    expect(
      (await client.post("/api/v1/tasks").send({ title: "", priority: "Urgent" }))
        .status,
    ).toBe(400);

    const created = await client
      .post("/api/v1/tasks")
      .send({ title: "Valid task" });
    expect(
      (
        await client
          .patch(`/api/v1/tasks/${created.body.task.id}`)
          .send({ user: "000000000000000000000001" })
      ).status,
    ).toBe(400);
    expect(
      (
        await client.post("/api/v1/tasks").send({
          title: "Bad date",
          dueDate: "2026-02-31",
        })
      ).status,
    ).toBe(400);
  });
});

describe("dashboard API", () => {
  it("counts only the signed-in user's tasks", async () => {
    const owner = await request.agent(app);
    const other = await request.agent(app);
    await owner.post("/api/v1/auth/register").send({
      name: "Dashboard Owner",
      email: "dashboard-owner@example.com",
      password: "a-secure-password",
    });
    await other.post("/api/v1/auth/register").send({
      name: "Another User",
      email: "dashboard-other@example.com",
      password: "a-secure-password",
    });

    await owner.post("/api/v1/tasks").send({ title: "Pending task" });
    await owner.post("/api/v1/tasks").send({
      title: "Active task",
      status: "In Progress",
    });
    await owner.post("/api/v1/tasks").send({
      title: "Finished task",
      status: "Completed",
    });
    await other.post("/api/v1/tasks").send({ title: "Other user's task" });

    const response = await owner.get("/api/v1/dashboard/summary");
    expect(response.status).toBe(200);
    expect(response.body.summary).toEqual({
      total: 3,
      pending: 1,
      inProgress: 1,
      completed: 1,
    });
    expect((await request(app).get("/api/v1/dashboard/summary")).status).toBe(401);
  });
});
