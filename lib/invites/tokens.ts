import { createHash } from "crypto";
import { nanoid } from "nanoid";

export function createInviteSlug() {
  return nanoid(10);
}

export function createManageToken() {
  return nanoid(24);
}

export function hashManageToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
