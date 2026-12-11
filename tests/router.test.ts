import { describe, expect, it } from "vitest";
import { CONFIG } from "../src/config";
import { parseHash } from "../src/router";

describe("executive dashboard address", () => {
  it("opens only at the private path from config", () => {
    expect(parseHash(`#/${CONFIG.adminPath}`)).toEqual({ name: "admin" });
  });
  it("is not reachable at the obvious #/admin", () => {
    expect(parseHash("#/admin")).toEqual({ name: "notfound" });
  });
});
