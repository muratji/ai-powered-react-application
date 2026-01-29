import { Message, streamText } from "ai";
import { createOllama, } from "ollama-ai-provider";


export async function POST(request: Request) {
    const { messages }: { messages: Message[] } = await request.json();

    const ollama = createOllama({
        baseURL: 'https://ollama.com/api',
        headers: { Authorization: 'Bearer ' + process.env.OLLAMA_API_KEY }
    });

    const result = streamText({
        model: ollama("deepseek-v3.2"),
        temperature: 0.9,
        messages,
    });

    // return new Response(result.textStream, {
    //     headers: { "Content-Type": "text/event-stream" },
    // });

    return result.toDataStreamResponse();
}