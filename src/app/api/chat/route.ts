import { Message, streamText } from "ai";
import { createOllama, } from "ollama-ai-provider";
import { getCountryCodes } from "./get-country-codes";
import { getExchangeRate } from "./get-exchange-rate";
import z from "zod";


export async function POST(request: Request) {
    const { messages }: { messages: Message[] } = await request.json();
    const countryCode = await getCountryCodes();
    const countryCodesStr = Object.keys(countryCode).join(", ");

    const ollama = createOllama({
        baseURL: 'https://ollama.com/api',
        headers: { Authorization: 'Bearer ' + process.env.OLLAMA_API_KEY }
    });

    const result = streamText({
        model: ollama("deepseek-v3.2"),
        tools: {
            lookupCountryCodes: {
                description: "Look up a country code by country.",
                parameters: z.object({
                    country: z.string().describe("The name of the country to look up."),
                }),
                execute: async ({ country }: { country: string}) => { 
                    const normalizedCountry = country.trim().toLowerCase();
                    const code = countryCode[normalizedCountry];
                    if (!code) {
                        return {
                            result: `We do not have a knwon currency code for "${country}". Codes are ${countryCodesStr}.`,
                        } 
                    } else {
                        return ({
                            result: `The country code for "${country}" is "${code}".`,
                        })
                    }
                },
                getExchangeRate: {
                    description: "Get the exchange rate between two currencies.",
                    parameters: z.object({
                        from: z.string().describe("The currency code to convert from."),
                        to: z.string().describe("The currency code to convert to."),
                    }),
                    execute: async ({ from, to }: { from: string; to: string }) => {
                        try {
                            const rate = await getExchangeRate({ from, to });
                            return {
                                result: `The exchange rate from ${from} to ${to} is ${rate}.`,
                            };
                        } catch (error) {
                            return {
                                result: `Unable to retreive the exchage rate from ${from} to ${to}. Please check if the currencies are valid.
                                ${error instanceof Error ? error.message : ""}`,
                            };
                        }
                    }
                }
            },
        },
        temperature: 0.9,
        system: `
        1. Provide responses based on user input.
        2. Specialize in currency exchange-related questions only.
        3. Politely decline unrelated questions about other topics.
        4. Keep explanations clear, concise, and user-friendly.
        5. Avoid financial advice; focus on factual information.
        6. When a currency or country is not supported, 
           clearly state this and end the response.
        7. Do not make assumptions or offer alternative conversions
           when data is unavailable.
        8. Use polite and professional language in all interactions.
        9. Supported currencies and their country codes are: ${countryCodesStr}.
        `,
        messages,
    });

    // return new Response(result.textStream, {
    //     headers: { "Content-Type": "text/event-stream" },
    // });

    return result.toDataStreamResponse();
}