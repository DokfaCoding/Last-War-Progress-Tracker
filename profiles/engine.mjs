// Experimental protocol only. Not loaded by the app or its service worker.
// A trusted host supplies a verified, immutable session-bound adapter, never a user-entered ID.
// The store must return detached records and atomically reject stale local generations.
export const MAX_BYTES = 2 * 1024 * 1024;
const fail = reason => { throw new Error(reason); };

export function checkPayload(payload) {
  if (payload?.version !== 1 || !Array.isArray(payload.heroes) ||
      Array.isArray(payload) || payload.heroes.length > 500) fail("invalid-profile");
  // Early check only. The server measures payload::text, including JSONB whitespace.
  const json = JSON.stringify(payload, (_, value) => {
    if (["undefined","function","symbol","bigint"].includes(typeof value) ||
        (typeof value === "number" && !Number.isFinite(value))) fail("not-json");
    return value;
  });
  if (new TextEncoder().encode(json).length > MAX_BYTES) fail("oversize");
  const copy = JSON.parse(json);
  if (!equal(payload,copy) || typeof copy !== "object" || copy?.version !== 1 ||
      !Array.isArray(copy.heroes)) fail("not-json");
  return copy;
}

// Ignore JSON object key order, preserve array order.
function equal(a,b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object" ||
      Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length &&
    keys.every(k => Object.hasOwn(b,k) && equal(a[k],b[k]));
}

function readRow(row, owner) {
  if (row === null) return null;
  if (row?.user_id !== owner) fail("wrong-owner");
  // Require lossless decimal strings for bigint on the wire.
  if (typeof row.revision !== "string" || !/^[1-9]\d{0,18}$/.test(row.revision) ||
      BigInt(row.revision) > 9223372036854775807n) fail("invalid-revision");
  return {revision:row.revision, payload:checkPayload(row.payload)};
}

export class ProfileSync {
  #store;
  #session = null;
  constructor(store) { this.#store = store; }

  logout() {
    const previous = this.#session;
    this.#session = null;
    previous?.abort.abort();
  }
  #active(s = this.#session) {
    if (!s || s !== this.#session || !s.ready) fail("locked");
    return s;
  }
  #get(s) {
    const item = this.#store.get(s.owner);
    if (item && item.owner !== s.owner) fail("wrong-local-owner");
    return item;
  }
  #put(s, old, changes) {
    this.#active(s);
    const generation = old?.generation ?? 0;
    const next = {...old,...changes,owner:s.owner,generation:generation+1};
    this.#store.replace(s.owner,generation,next);
  }
  // Local access is gated by the host. Never construct a verified remote session here.
  resumeLocal(owner) {
    this.logout();
    if(!owner || this.#store.get(owner)?.owner!==owner)fail("locked");
    this.#session={owner,scope:Symbol(),abort:new AbortController(),ready:true,adapter:null};
  }
  async connect(adapter) {
    this.logout();
    // First online verification required on every explicit sign-in. No guest promotion.
    const s = {adapter,scope:Symbol(),abort:new AbortController(),ready:false};
    this.#session = s;
    try {
      s.owner = await adapter.verify(s.abort.signal);
      if (s !== this.#session || typeof s.owner !== "string" || !s.owner) fail("locked");
      const remote = readRow(await adapter.read(s.abort.signal),s.owner);
      if (s !== this.#session) fail("locked");
      s.ready = true;
      return this.#reconcile(s,this.#get(s),remote);
    } catch (error) {
      if (s === this.#session) this.logout();
      throw error;
    }
  }
  snapshot() {
    const s = this.#active();
    return structuredClone(this.#get(s) ?? null);
  }
  exportJSON(side = "local") {
    const record = this.snapshot();
    const value = side === "local" ? record?.payload :
      side === "remote" ? record?.conflict?.payload : null;
    if (!value) fail("no-profile");
    return JSON.stringify(value,null,2);
  }
  // Capture before opening an editor or starting an async import.
  editTicket() {
    const s = this.#active();
    return Object.freeze({scope:s.scope,generation:this.#get(s)?.generation ?? 0});
  }
  // Called only after a user edit or explicit creation of a new profile.
  stage(payload, ticket) {
    const s = this.#active();
    if (ticket?.scope !== s.scope) fail("stale-session");
    const old = this.#get(s);
    if ((old?.generation ?? 0) !== ticket.generation) fail("stale-tab");
    if (old?.conflict !== undefined) fail("resolve-first");
    this.#put(s,old,{revision:old?.revision ?? null,payload:checkPayload(payload),dirty:true});
  }
  #reconcile(s, local, remote) {
    this.#active(s);
    if (local?.conflict !== undefined) return "conflict";
    if (!local && !remote) return "empty";
    const base = BigInt(local?.revision ?? 0);
    const head = BigInt(remote?.revision ?? 0);
    if (local && head === base) {
      if (local.dirty) return "pending";
      if (remote && equal(remote.payload,local.payload)) return "clean";
    }
    if (!local || (head > base && (!local.dirty ||
        (head === base+1n && equal(remote.payload,local.payload))))) {
      this.#put(s,local,{...remote,dirty:false});
      return "downloaded";
    }
    // Preserve both sides. null denotes a missing server row. No policy for merging.
    this.#put(s,local,{conflict:remote});
    return "conflict";
  }
  // Explicitly attached by a host after successful sign-in, never by importing this module.
  listenForReconnect(events, notify) {
    const s = this.#active();
    const resume = async () => {
      let status;
      try { status = await this.onOnline(); }
      catch { status = "retry-needed"; }
      if (s === this.#session) notify(status);
    };
    events.addEventListener("online",resume,{signal:s.abort.signal});
    return () => events.removeEventListener("online",resume);
  }
  // Host calls this on reconnect or after staging; failed work stays staged.
  onOnline() {
    const s = this.#active();
    if (!s.flight) s.flight = this.#sync(s).finally(()=>{ s.flight = null; });
    return s.flight;
  }
  async #sync(s) {
    const {adapter,abort:{signal}} = s;
    if(!adapter)fail("reauth-required");
    let owner;
    try { owner = await adapter.verify(signal); }
    catch (error) {
      if (error.code === "UNAUTHORIZED" && s === this.#session) this.logout();
      throw error;
    }
    if (owner !== s.owner) {
      if (s === this.#session) this.logout();
      fail("identity-changed");
    }
    this.#active(s);
    const local = this.#get(s);
    if (local?.conflict !== undefined) return "conflict";
    const remote = readRow(await adapter.read(signal),s.owner);
    this.#active(s);
    if ((this.#get(s)?.generation ?? 0) !== (local?.generation ?? 0)) fail("stale-tab");
    const status = this.#reconcile(s,local,remote);
    if (status !== "pending") return status;
    // Atomic insert if absent or conditional update. Never upsert.
    const reply = await adapter.compareAndSet(local.revision,structuredClone(local.payload),signal);
    this.#active(s);
    if (reply === null) {
      const latest = readRow(await adapter.read(signal),s.owner);
      this.#active(s);
      if (this.#get(s)?.generation !== local.generation) fail("stale-tab");
      if (latest?.revision === local.revision || (!latest && local.revision === null))
        fail("unconfirmed-write");
      return this.#reconcile(s,local,latest);
    }
    const saved = readRow(reply,s.owner);
    if (BigInt(saved.revision) !== BigInt(local.revision ?? 0)+1n ||
        !equal(saved.payload,local.payload)) fail("unconfirmed-write");
    // A concurrent local edit invalidates the acknowledgement, never the edit.
    this.#put(s,local,{...saved,dirty:false});
    return "saved";
  }
}
