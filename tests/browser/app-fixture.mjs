import { test as base } from "@playwright/test";
import { withStaticServer } from "../helpers.mjs";

export { expect } from "@playwright/test";

// ES modules require an HTTP origin. Release the server after each test.
export const test = base.extend({
  appBase: async ({}, use) => withStaticServer(use)
});
