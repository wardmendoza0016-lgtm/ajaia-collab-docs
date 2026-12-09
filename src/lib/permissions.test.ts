import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { canEdit, resolveAccess } from "./permissions";

describe("resolveAccess", () => {
  it("gives the owner owner access, even with a stray share row", () => {
    assert.equal(resolveAccess("alice", "alice", "view"), "owner");
  });
  it("returns the share permission for a collaborator", () => {
    assert.equal(resolveAccess("alice", "bob", "edit"), "edit");
    assert.equal(resolveAccess("alice", "bob", "view"), "view");
  });
  it("denies users with no share", () => {
    assert.equal(resolveAccess("alice", "carol", undefined), null);
    assert.equal(resolveAccess("alice", "carol", null), null);
  });
});

describe("canEdit", () => {
  it("allows owner and edit, blocks view and none", () => {
    assert.equal(canEdit("owner"), true);
    assert.equal(canEdit("edit"), true);
    assert.equal(canEdit("view"), false);
    assert.equal(canEdit(null), false);
  });
});