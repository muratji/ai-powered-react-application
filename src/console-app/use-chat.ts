import { streamText } from "ai";
import { createOllama, } from "ollama-ai-provider";

interface Message {
    role: "user" | "assistant";
    content: string;
}

interface UserChatReturn {
    sendMessage: (
        content: string,
        onToken?: (token: string) => void,
    ) => Promise<void>;
    messages: Message[];
}

const ollama = createOllama({
    baseURL: 'https://ollama.com/api',
    headers: { Authorization: 'Bearer ' + process.env.OLLAMA_API_KEY }
});

export function useChat(): UserChatReturn {
    const messages: Message[] = [{
        role: "assistant",
        content: "You are an AI that provides responses based on users input",
    }];

    async function sendMessage(
        content: string,
        onToken?: (token: string) => void,
    ) {        
        messages.push({ role: "user",  content });
        const result = await streamText({
            model: ollama("deepseek-v3.2"),
            temperature: 0.9,
            messages,
        });

        let assistantResponse = "";
        
        for await (const token of result.textStream) {
            assistantResponse += token;
            onToken?.(`${token}`);
        }
        messages.push({ role: "assistant", content: assistantResponse });

    }

    return {
        sendMessage,
        messages,
    };
}