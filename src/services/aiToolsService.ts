import { api } from "./api";
import { ToolName } from "../types";

export const aiToolsService = {
  async run(tool: ToolName, input: Record<string, string | undefined>) {
    const res = await api.post<{ data: { result: string } }>("/ai/tools/run", { tool, input });
    return res.data.data.result;
  },
};
