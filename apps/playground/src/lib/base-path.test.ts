import { describe, expect, it } from "vitest";
import { toAppPath, toPublicPath } from "./base-path.js";

describe("public base path", () => {
  it.each([
    ["/", "/frilcraft/"],
    ["/components/flip-card", "/frilcraft/components/flip-card"],
    ["/?tag=drag", "/frilcraft/?tag=drag"],
    ["/previews/flip-card.svg", "/frilcraft/previews/flip-card.svg"],
  ])("maps %s to %s", (appPath, publicPath) => {
    expect(toPublicPath(appPath, "/frilcraft/")).toBe(publicPath);
    expect(toPublicPath(appPath, "/")).toBe(appPath);
  });

  it("reads routes below the base, with or without its trailing slash", () => {
    expect(toAppPath("/frilcraft/", "/frilcraft/")).toBe("/");
    expect(toAppPath("/frilcraft", "/frilcraft/")).toBe("/");
    expect(toAppPath("/frilcraft/components/flip-card/", "/frilcraft/")).toBe("/components/flip-card/");
    expect(toAppPath("/components/flip-card", "/")).toBe("/components/flip-card");
  });
});
