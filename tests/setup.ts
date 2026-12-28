import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => {
  cleanup();
});

// jsdom rejects capture for the synthetic pointers that tests dispatch, because it
// never registers them as active. Browsers accept capture for real pointers.
Element.prototype.setPointerCapture = () => {};
