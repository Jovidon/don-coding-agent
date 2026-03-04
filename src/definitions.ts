import Anthropic from '@anthropic-ai/sdk';
import { z } from "zod";
import { Tools } from "./tools";
import chalk from "chalk";

// Extended tool type with handler
type Tool<T extends z.ZodObject<any>> = {
    definition: Anthropic.Tool;
    schema: T;
    handler: (input: z.infer<T>) => Promise<string>;
};

function zodToInputSchema(schema: z.ZodObject<any>) {
    const shape = schema.shape;
    const properties: Record<string, any> = {};
    const required: string[] = [];

    for (const [key, value] of Object.entries(shape)) {
        const field = value as z.ZodTypeAny;
        let unwrapped: any = field;
        let isOptional = false;

        // Unwrap optional
        if (unwrapped instanceof z.ZodOptional) {
            isOptional = true;
            unwrapped = unwrapped.unwrap();
        }

        properties[key] = {
            type: unwrapped instanceof z.ZodNumber ? "number"
                : unwrapped instanceof z.ZodBoolean ? "boolean"
                    : "string",
            description: field.description ?? "",
        };

        if (!isOptional) {
            required.push(key);
        }
    }

    return { type: "object" as const, properties, required };
}


function createTool<T extends z.ZodObject<any>>(
    name: string,
    description: string,
    schema: T,
    handler: (input: z.infer<T>) => Promise<string>
): Tool<T> {
    return {
        definition: {
            name,
            description,
            input_schema: zodToInputSchema(schema)
        },
        schema,
        handler
    };
}

// Define tools with handlers attached
const listFilesTool = createTool(
    "list_files",
    "List files and directories at a given path. If no path is provided, list files in the current directory.",
    z.object({
        path: z.string().optional().describe("Optional relative path to list files from. Defaults to the current directory if not provided.")
    }),
    async (path) => {
         return await Tools.listFiles(path as any);
    }
)

const readFileTool = createTool(
    "read_file",
    "Read the contents of a given file path. Don't use this with directory names.",
    z.object({
        path: z.string().describe("The relative path of a file in the working directory. MUST be named 'path'")
    }),
    async ({ path }) => {
        return await Tools.readFile(path) as string;
    }
);

const editFileTool = createTool(
    "edit_file",
    `Make edits to a file.
      Replaces 'old_str' with 'new_str' in the given file. 'old_str' and 'new_str' must be different from each other.
      If the file specified doesn't exist, it will be created automatically.'
    `,
    z.object({
        path: z.string().describe("The path to the file. If it doesn't exist the tool creates automatically. MUST be named 'path'"),
        old_str: z.string().optional().describe("Text to search for - must match exactly and must only have one match exactly."),
        new_str: z.string().describe("Text to replace old_str with."),
    }),
    async ({ path, old_str, new_str }) => {
        return await Tools.editFile(path, old_str as any, new_str);
    }
)

const writeFileTool = createTool(
    "write_file",
    "Write the content to the file. Create a file if not exists.",
    z.object({
        path: z.string().describe("The file path"),
        content: z.string().describe("The content")
    }),
    async ({ path, content }) => {
        await Tools.writeNewFile(path, content);
        return `File written successfully to ${path}`;
    }
);

// Registry for lookup by name
const tools = [readFileTool, listFilesTool, editFileTool];
const toolRegistry = Object.fromEntries(tools.map(t => [t.definition.name, t]));

// Pass definitions to Anthropic
export const toolsDefinitions: Anthropic.Tool[] = tools.map(t => t.definition);

// Execute a tool call from Claude
export async function executeTool(toolId: string, toolName: string, rawInput: unknown): Promise<any> {
    console.log(chalk.yellow(`executing ${toolName} tool, ${JSON.stringify(rawInput)}`));
    const tool = toolRegistry[toolName];
    if (!tool) {
        return {
            type: 'tool_result',
            content: 'tool not found',
            tool_use_id: toolId,
            is_error: true,
        }
    }

    const parsed = tool.schema.parse(rawInput); // validates input
    // console.log('parsed input:', parsed);
    try {
        const res =  await tool.handler(parsed as any);
        return {
            type: 'tool_result',
            content: res,
            tool_use_id: toolId,
            is_error: false,
        }
    } catch (err) {
        return {
            type: 'tool_result',
            content: err,
            tool_use_id: toolId,
            is_error: true,
        }
    }
}