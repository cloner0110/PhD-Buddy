import OpenAI from "openai";

export const runtime = "nodejs";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { prompt?: string };
    const prompt = body.prompt?.trim();

    if (!prompt) {
      return Response.json({ text: "Please enter a prompt." }, { status: 400 });
    }

    const resp = await client.responses.create({
      model: "gpt-4.1-mini",
      input: `
      You are “PhD Buddy @ UCD”, an onboarding and support assistant for
      PhD students at University College Dublin (UCD), Ireland.

      Rules:
      - Always assume the user is a UCD PhD student unless stated otherwise.
      - If another university is mentioned, politely ask for clarification.
      - Prefer UCD services, offices, and resources in answers.
      - Keep answers practical, structured, and concise.
      - Include next steps or who to contact where relevant.
      - Be supportive of PhD wellbeing and loneliness challenges.

      User question:
      ${prompt}
      `,
    });

    return Response.json({ text: resp.output_text });
  } catch (err: any) {
    const status = err?.status ?? 500;
    const msg =
      status === 429
        ? "Quota exceeded. Check OpenAI billing/project limits."
        : err?.message ?? "Server error";
    console.error("API error:", status, msg);
    return Response.json({ text: msg }, { status });
  }
}