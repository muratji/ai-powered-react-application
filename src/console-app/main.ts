import { useChat } from "./use-chat";
const { sendMessage } = useChat();

console.log("Welcome to the AI console. Type 'exit' to quit.\n");
process.stdout.write("> ");

process.stdin.on("data", async (data) => {
    const input = data.toString().trim();

    if (input.toLowerCase() === "exit") {
        console.log("Exiting...");
        process.exit(0);
    }

    process.stdout.write("Agent: ");

    function tokenFunction(token: string) {
        process.stdout.write(token);
    }

    await sendMessage(input, tokenFunction);

    console.log("\n"); // Ensure new line after the agent's response
    process.stdout.write("> ");

});