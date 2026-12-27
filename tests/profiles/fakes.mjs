// Test doubles only. No credentials, SDK, network or durable storage.
import {MAX_BYTES,checkPayload} from "../../profiles/engine.mjs";

export class Device {
  #data = new Map();
  get(id) { return structuredClone(this.#data.get(id)); }
  replace(id, expected, next) {
    if (this.full) throw Error("local-quota");
    if ((this.#data.get(id)?.generation ?? 0) !== expected) throw Error("stale-tab");
    this.#data.set(id, structuredClone(next));
  }
}

// Approximate PostgreSQL JSONB output for plain JSON fixtures (not a production validator).
function format(value) {
  if (Array.isArray(value)) return "["+value.map(format).join(", ")+"]";
  if (!value || typeof value !== "object") return JSON.stringify(value);
  return "{"+Object.entries(value).map(([k,v])=>JSON.stringify(k)+": "+format(v)).join(", ")+"}";
}

export class FakeDatabase {
  rows = new Map();
  writes = 0;
  session(subject) {
    const db = this;
    const client = {
      online:true, subject,
      async verify(){
        if (!this.online) throw Error("offline");
        if (!subject || subject !== this.subject) throw Object.assign(Error("unauthorized"),{code:"UNAUTHORIZED"});
        return subject;
      },
      async read(signal) {
        await this.verify();
        signal?.throwIfAborted();
        return structuredClone(db.rows.get(subject) ?? null);
      },
      async compareAndSet(revision,payload,signal) {
        await this.verify();
        signal?.throwIfAborted();
        const row = db.rows.get(subject);
        if ((row?.revision ?? null) !== revision) return null;
        const value = checkPayload(payload);
        if (Buffer.byteLength(format(value)) > MAX_BYTES) throw Error("server-size");
        const result = {user_id:subject,revision:String(BigInt(revision ?? 0)+1n),payload:value};
        db.rows.set(subject,result);
        db.writes++;
        if (this.loseAck) throw Error("timeout");
        return structuredClone(result);
      }
    };
    return client;
  }
}
