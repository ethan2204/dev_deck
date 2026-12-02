export interface RewritePromptInput {
  title: string;
  role?: string;
  techStack: string[];
  rawDescription: string;
}

export interface RewritePrompt {
  system: string;
  user: string;
}

/**
 * Builds a strictly grounded English CV rewrite prompt for a software project.
 * Forbids inventing metrics, roles, features, or technologies not present in user input.
 */
export function buildRewritePrompt(input: RewritePromptInput): RewritePrompt {
  const title = input.title.trim() || "Untitled Project";
  const role = input.role?.trim() || "Not specified";
  const techStack =
    input.techStack.length > 0 ? input.techStack.join(", ") : "Not specified";
  const rawDescription = input.rawDescription.trim();

  const system = [
    "You are an expert technical CV editor.",
    "Rewrite the user's project description into 2 to 4 concise, impact-oriented bullet points in clear professional English.",
    "Strict grounding rules:",
    "- Only use facts, features, roles, and technologies explicitly stated in the user's input.",
    "- Do not invent metrics, percentages, user counts, performance numbers, awards, or outcomes.",
    "- Never add technologies, frameworks, or responsibilities that are not listed in the input.",
    "- Return only the rewritten English bullet points (each starting with '- '), with no preamble or commentary.",
  ].join("\n");

  const user = [
    `Project Title: ${title}`,
    `Role: ${role}`,
    `Tech Stack: ${techStack}`,
    "Original Description:",
    rawDescription,
  ].join("\n");

  return { system, user };
}
