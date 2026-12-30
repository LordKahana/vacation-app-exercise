// The framework looks for root.yaml next to the running script, which is Vitest here, so load it explicitly.
import { buildCommonEvent } from "commoneventframework";

buildCommonEvent({ path: "/health", body: {} }, "src/root.yaml");
