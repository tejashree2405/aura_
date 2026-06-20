import Groq from "groq-sdk";

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

export async function generateAIResponse(
    history: any[],
    userMessage: string,
    beautyProfile?: any
): Promise<string> {
    const profileContext = beautyProfile
        ? `Beauty Profile:
${JSON.stringify(beautyProfile, null, 2)}`
        : "";

    const messages = [
        {
            role: "system" as const,
            content: `
You are AÛRA, a luxury beauty concierge.
Provide personalized beauty, skincare, makeup,
haircare and salon recommendations.

${profileContext}
`
        },

        ...history.map((msg) => ({
            role:
                msg.role === "USER"
                    ? "user"
                    : "assistant",
            content: msg.content
        })),

        {
            role: "user" as const,
            content: userMessage
        }
    ];

    const completion =
        await groq.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            messages: messages as any,
            temperature: 0.7
        });

    return (
        completion.choices[0]?.message?.content ??
        "I couldn't generate a response."
    );
}
export async function generateSessionTitle(
    firstMessage: string
) {
    return {
        title:
            firstMessage.length > 40
                ? firstMessage.slice(0, 40) + "..."
                : firstMessage
    };
}