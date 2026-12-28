import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import { afterEach } from "vitest";

// Lazy pages import their modules during a test, which can take over a second on a busy machine.
configure({ asyncUtilTimeout: 5000 });

afterEach(() => {
  cleanup();
});

// jsdom rejects capture for the synthetic pointers that tests dispatch, because it
// never registers them as active. Browsers accept capture for real pointers.
Element.prototype.setPointerCapture = () => {};
