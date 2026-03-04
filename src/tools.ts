import { readFile, writeFile } from 'node:fs/promises';
const { exec } = require('child_process');
const util = require('util');
import { mkdir, access } from "fs/promises";
import { dirname, resolve } from "path";
import fs from 'fs/promises';
import path from 'path';

// Create a promise-returning version of exec
const execPromise = util.promisify(exec);


export class Tools {
    static async readFile(path: string) {
        try {
            return await readFile(path, { encoding: 'utf8' });
        } catch (error) {
            console.error('Error reading file:', error);
        }
    }

    static async writeNewFile(filePath: string, content: string): Promise<void> {
        try {
            console.log('writing file');
            await writeFile(filePath, content);
        } catch (err) {
            console.error('Error writing file:', err);
        }
    }

    static async runCommand(command: string): Promise<any> {
        try {
            const { stdout, stderr } = await execPromise(command);
            if (stdout) return stdout;
            if (stderr) return stderr;
            return '';
        } catch (error: any) {
            return error?.message;
        }
    }

    static async listFiles(raw: any): Promise<any> {
        const path = raw?.path || '.';
        const res = await walkDir(path);
        return res.files.join('\n')
    }

    static async editFile(path: string, old_str: string, new_str: string): Promise<any> {
        if (!path || old_str === new_str) {
            throw new Error("invalid input params");
        }

        const filePath = resolve(path);
        const fileExists = await access(filePath).then(() => true).catch(() => false);

        if (!fileExists && (old_str === "" || old_str === 'placeholder')) {
            const dir = dirname(filePath);
            if (dir !== ".") {
                await mkdir(dir, { recursive: true });
            }
            await writeFile(filePath, new_str, "utf-8");
            return `Successfully created file ${path}`;
        }

        const content = await readFile(filePath, "utf-8");

        if (!content.includes(old_str) && ( old_str !== "" && old_str !== "placeholder") ) {
            throw new Error("old_str not found in the file");
        }

        const newContent = content.replace(old_str, new_str);
        await writeFile(filePath, newContent, "utf-8");

        return "Successfully edited.";
    }

}


async function walkDir(dir: any) {
    let files: any[] = [];
    let dirs: any[] = [];

    const entries = await fs.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory() && entry.name !== 'node_modules') {
            dirs.push(fullPath);
            // Recurse into subdirectory and add its files/dirs to the main lists
            const subdirContents = await walkDir(fullPath);
            files = files.concat(subdirContents.files);
            dirs = dirs.concat(subdirContents.dirs);
        } else if (entry.isFile()) {
            files.push(fullPath);
        }
    }

    return { dirs, files };
}
