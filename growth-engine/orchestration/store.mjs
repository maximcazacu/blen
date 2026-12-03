
import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { findingSchema, signalSchema, taskSchema } from "./model.mjs";

// The audit has a 15-minute watchdog, so a 20-minute lease can only outlive an interrupted run.
const leaseMs = 20 * 60 * 1000;

export function openHistory(filename) {
  const db = new DatabaseSync(filename);
  db.exec("PRAGMA busy_timeout=10000; PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON");
  db.exec(
    "CREATE TABLE IF NOT EXISTS runs (day TEXT PRIMARY KEY, token TEXT NOT NULL, started INTEGER NOT NULL, state TEXT NOT NULL, report TEXT);" +
    "CREATE TABLE IF NOT EXISTS attempts (token TEXT PRIMARY KEY, day TEXT NOT NULL, started INTEGER NOT NULL, state TEXT NOT NULL, finished INTEGER, report TEXT);" +
    "CREATE TABLE IF NOT EXISTS findings (id TEXT PRIMARY KEY, first_seen TEXT NOT NULL, last_seen TEXT NOT NULL, occurrences INTEGER NOT NULL, status TEXT NOT NULL, record TEXT NOT NULL);" +
    "CREATE TABLE IF NOT EXISTS signals (id TEXT PRIMARY KEY, record TEXT NOT NULL);" +
    "CREATE TABLE IF NOT EXISTS tasks (id TEXT PRIMARY KEY, record TEXT NOT NULL);"
  );
  function transaction(operation) {
    db.exec("BEGIN IMMEDIATE");
    try {
      const result = operation();
      db.exec("COMMIT");
      return result;
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }

  return {
    claim(day, now = Date.now()) {
      return transaction(() => {
        const previous = db.prepare("SELECT * FROM runs WHERE day=?").get(day);
        const running = db.prepare("SELECT * FROM runs WHERE state='running'").all();
        if (running.some(entry => now - entry.started < leaseMs)) return { state: "running" };
        if (previous?.state === "completed") return { state: "skipped", report: JSON.parse(previous.report) };
        for (const entry of running) {
          db.prepare("UPDATE runs SET state='failed' WHERE token=?").run(entry.token);
          db.prepare("UPDATE attempts SET state='failed',finished=? WHERE token=?").run(now, entry.token);
        }
        const token = randomUUID();
        db.prepare("INSERT INTO attempts(token,day,started,state) VALUES(?,?,?,'running')").run(token, day, now);
        db.prepare(
          "INSERT INTO runs(day,token,started,state) VALUES(?,?,?,'running') " +
          "ON CONFLICT(day) DO UPDATE SET token=excluded.token,started=excluded.started,state='running',report=NULL"
        ).run(day, token, now);
        return { state: "pending", token };
      });
    },
    finish(day, token, report, findings, inspected) {
      transaction(() => {
        const current = db.prepare("SELECT * FROM runs WHERE day=?").get(day);
        if (current?.token !== token || current.state !== "running") throw new Error("Run lease is unavailable");
        const seen = new Set();
        for (const finding of findings) {
          const item = findingSchema.parse(finding);
          const id = [item.stage, item.code, item.path].join(":");
          if (seen.has(id)) continue;
          seen.add(id);
          db.prepare(
            "INSERT INTO findings VALUES (?,?,?,1,'open',?) ON CONFLICT(id) DO UPDATE SET " +
            "occurrences=occurrences+(last_seen<>excluded.last_seen),last_seen=excluded.last_seen,status='open',record=excluded.record"
          ).run(id, day, day, JSON.stringify(item));
        }
        for (const row of db.prepare("SELECT id,record FROM findings WHERE status='open'").all()) {
          const old = JSON.parse(row.record);
          // A clean automated rerun creates a verification candidate for the original scenario.
          if (!seen.has(row.id) && inspected[old.stage]?.includes(old.path)) {
            db.prepare("UPDATE findings SET status='verification_required' WHERE id=?").run(row.id);
          }
        }
        const value = JSON.stringify(report);
        db.prepare("UPDATE runs SET state=?,report=? WHERE token=?").run(report.state, value, token);
        db.prepare("UPDATE attempts SET state=?,finished=?,report=? WHERE token=?")
          .run(report.state, Date.now(), value, token);
      });
    },
    reports() {
      return db.prepare("SELECT report FROM runs WHERE report IS NOT NULL ORDER BY day").all()
        .map(row => JSON.parse(row.report));
    },
    findings() {
      return db.prepare("SELECT * FROM findings ORDER BY status, last_seen DESC, id").all()
        .map(({ record, ...info }) => ({ ...info, ...JSON.parse(record) }));
    },
    tasks() {
      return db.prepare("SELECT record FROM tasks ORDER BY id").all().map(row => JSON.parse(row.record));
    },
    addSignal(rawSignal, rawTask) {
      transaction(() => {
        const signal = signalSchema.parse(rawSignal);
        const record = JSON.stringify(signal);
        const old = db.prepare("SELECT record FROM signals WHERE id=?").get(signal.id);
        if (old && old.record !== record) throw new Error("Signal ID already exists with different evidence");
        db.prepare("INSERT OR IGNORE INTO signals VALUES (?,?)").run(signal.id, record);
        if (rawTask) {
          const task = taskSchema.parse(rawTask);
          db.prepare("INSERT OR IGNORE INTO tasks VALUES (?,?)").run(task.id, JSON.stringify(task));
        }
      });
    },
    close() { db.close(); },
  };
}
