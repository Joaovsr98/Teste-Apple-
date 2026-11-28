import {readFileSync} from "node:fs";
import {defineConfig} from "vite";

// Agent docs live once at the repository root and are emitted into the build,
// so the deployed studio still serves /AGENTS.md and /integration.md without duplicate sources.
export const AGENT_FILES={"AGENTS.md":"AGENTS.md","integration.md":"docs/INTEGRATION.md"};

export default defineConfig({
  plugins:[{
    name:"vn-motion-agent-docs",
    generateBundle(){for(const [fileName,source] of Object.entries(AGENT_FILES))this.emitFile({type:"asset",fileName,source:readFileSync(source,"utf8")})}
  }]
});
