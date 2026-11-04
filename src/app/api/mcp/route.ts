// File: src/app/api/mcp/route.ts
// mcp-handler 2.x er jonno. Protita user-er URL: https://tomar-site.com/api/mcp?key=<tar_nijer_token>
import { createMcpHandler } from "mcp-handler";
import { z } from "zod"; // zod 4
import { saveApplication } from "@/lib/mcp/saveApplication";
import { findUserIdByToken } from "@/lib/db/mcpSettings";
import {
  STATUS_OPTIONS,
  JOB_NATURE_OPTIONS,
  JOB_TYPE_OPTIONS,
  CURRENCY_OPTIONS,
  SALLARY_TYPE_OPTIONS,
} from "@/lib/constants/applicationOptions";

// Tool-er input-er chehara. 2.x-e z.object(...) hishebe dite hoy.
const addApplicationSchema = z.object({
  companyName: z.string().describe("Company name"),
  jobUrl: z.string().describe("Full URL of the job post"),
  position: z.string().optional().describe("Job title, e.g. Frontend Developer"),
  status: z
    .enum(STATUS_OPTIONS)
    .default("applied")
    .describe("Application stage. Use 'applied' unless the user says otherwise"),
  jobNature: z.enum(JOB_NATURE_OPTIONS).optional(),
  jobType: z.enum(JOB_TYPE_OPTIONS).optional(),
  location: z.string().optional().describe("The company location. e.g. Dhaka, Bangladesh"),
  engagementWay: z
    .string()
    .optional()
    .describe("Where the job was found: LinkedIn, Wellfound, company site, referral..."),
  minSalary: z.number().optional(),
  maxSalary: z.number().optional(),
  currency: z.enum(CURRENCY_OPTIONS).optional(),
  sallaryType: z.enum(SALLARY_TYPE_OPTIONS).optional(),
  dateApplied: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
    .describe(
      "The application date in YYYY-MM-DD format. ALWAYS send this. Use today's date from your context as the default. Only use a different date if the user explicitly says they applied on a specific different date (e.g. 'I applied last Monday').",
    ),
  additionalDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
    .optional()
    .describe("Interview or follow-up date, format YYYY-MM-DD"),
  additionalTime: z
    .string()
    .regex(/^\d{2}:\d{2}(:\d{2})?$/, "Use HH:MM (24 hour)")
    .optional()
    .describe("Interview or follow-up time, 24 hour format HH:MM"),
  additionalNote: z.string().optional().describe("Short useful note, e.g. tech stack"),
});

const toolDescription = [
  "Save a job application to the user's job tracker.",
  "Read the job page first, then call this tool.",
  "Only fill fields you are sure about from the job page. If something is not mentioned, leave it out. Never guess.",
  "Note: jobNature is the employment kind (full-time, internship, unpaid...). jobType is the work place (remote/on-site/hybrid).",
  "Use status 'applied' unless the user clearly says the application is at another stage.",
  "If the job is unpaid, do not send any salary fields.",
  "Always send dateApplied using today's date from your context (YYYY-MM-DD). Only use a different date if the user explicitly says they applied on a different date.",
  "Only send additionalDate/additionalTime if the user explicitly gives an interview or follow-up date.",
].join(" ");

// Ei user-er jonno MCP handler banay, jeno tool-er bhitore userId pawa jay
function buildHandler(userId: string) {
  return createMcpHandler((server) => {
    server.registerTool(
      "add_application",
      {
        title: "Add job application",
        description: toolDescription,
        inputSchema: addApplicationSchema,
      },
      async (input) => {
        try {
          const { result, sheet } = await saveApplication(userId, input);

          if (result === "duplicate") {
            return {
              content: [
                {
                  type: "text" as const,
                  text: "This job URL is already saved in the tracker. Nothing was added.",
                },
              ],
            };
          }

          // Sheet connect na thakle sheet-er kotha-i bolbo na
          let sheetText = "";
          if (sheet === "updated") sheetText = " Google Sheet updated.";
          if (sheet === "failed") {
            sheetText =
              " BUT the Google Sheet update failed. Tell the user to check their sheet connection in Settings.";
          }

          return {
            content: [
              {
                type: "text" as const,
                text: `Saved ${input.position ?? "application"} at ${input.companyName} in the tracker.${sheetText}`,
              },
            ],
          };
        } catch (error) {
          console.error("add_application error:", error);
          return {
            content: [
              {
                type: "text" as const,
                text: `Failed to save: ${error instanceof Error ? error.message : "unknown error"}`,
              },
            ],
            isError: true,
          };
        }
      },
    );
  });
}

// URL-er key theke user chini. Key na mille request bondho.
async function guarded(req: Request) {
  const key = new URL(req.url).searchParams.get("key");
  const userId = key ? await findUserIdByToken(key) : null;

  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  return buildHandler(userId)(req);
}

export { guarded as GET, guarded as POST };
