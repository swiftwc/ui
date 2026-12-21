import { smokeTest } from "../smoke/smoke.ts";

smokeTest("examples", "examples", {
  focus: true,
  skip: [
    "welcome/", // unfinished: still imports helpers the shared main.mts no longer exports (add it back when the app is done)
  ],
});
