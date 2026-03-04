import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import chalk from "chalk";
import dotenv from 'dotenv';
import Anthropic from '@anthropic-ai/sdk';
import { executeTool, toolsDefinitions } from './definitions';

dotenv.config();

class Agent {
    private client: Anthropic;
    private rl: readline.Interface;

    constructor() {
        this.rl = readline.createInterface({ input, output });
        this.client =  new Anthropic({
            apiKey: process.env.ANTHROPIC_API_KEY,
        });
    }

    async getMessage() {
        try {
            let userInput: string = await this.rl.question(chalk.blue("You: "));
            return {
                userInput,
                hasInput: userInput.length > 0
            }
        } catch (err) {}

        return {
            userInput: '',
            hasInput: false
        }
    }

    async run() {
        console.log(chalk.yellow('Chat with don ✨'));
        const conversation = [];
        let read_user_input = true;
        while (true) {
            if (read_user_input) {
                const { userInput, hasInput } = await this.getMessage();
                if (!hasInput) break;

                if (userInput.toLowerCase() === "exit") {
                    console.log(chalk.green("Don ✨: Goodbye!"));
                    break;
                }

                const userMessage = {
                    role: "user",
                    content: [
                        {
                            type: "text",
                            text: userInput,
                        }
                    ]
                }

                conversation.push(userMessage);
            }

            const message = await this.runInference(conversation);
            conversation.push({
                role: 'assistant',
                content: message?.content
            })
            // console.log(chalk.red(JSON.stringify(conversation)))
            let tool_results = [];
            for (const content of message?.content) {
                if (content.type === "text") {
                    console.log(chalk.green(`Don ✨: ${content.text}`))
                } else if (content.type === "tool_use") {
                    const result = await executeTool(content.id, content.name, content.input);
                    // console.log('tool exec result=> ', result);
                    tool_results.push(result);
                }
            }
            if (!tool_results.length) {
                read_user_input = true;
                continue;
            }

            read_user_input = false;
            conversation.push({
                role: 'user',
                content: tool_results
            })
        }
        this.rl.close();
    }

    async runInference(conversation: any): Promise<any> {
       return this.client.messages.create({
            model: 'claude-haiku-4-5',
            max_tokens: 1024,
            messages: conversation,
            tools: toolsDefinitions
        })
    }
}


(async () => {
    const agent = new Agent();
    await agent.run();
})();