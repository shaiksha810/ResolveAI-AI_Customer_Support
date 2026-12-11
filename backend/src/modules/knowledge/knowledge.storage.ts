import { randomUUID } from "node:crypto";

import {
    mkdir,
    writeFile,
    readFile,
    unlink
} from "node:fs/promises";

import path from "node:path";


const STORAGE_DIRECTORY = path.resolve(
    "storage",
    "knowledge"
);


function getFilePath(storageKey: string): string {

    if (!/^[a-f0-9-]{36}\.pdf$/i.test(storageKey)) {
        throw new Error("Invalid storage key");
    }

    return path.join(
        STORAGE_DIRECTORY,
        storageKey
    );

}


export async function savePDF(
    buffer: Buffer
): Promise<string> {

    await mkdir(STORAGE_DIRECTORY, {
        recursive: true
    });

    const storageKey = `${randomUUID()}.pdf`;

    await writeFile(
        getFilePath(storageKey),
        buffer,
        { flag: "wx" }
    );

    return storageKey;

}


export async function readPDF(
    storageKey: string
): Promise<Buffer> {

    return readFile(getFilePath(storageKey));

}

export async function deletePDF(
    storageKey: string
): Promise<void> {

    try {

        await unlink(getFilePath(storageKey));

    } catch (error) {

        if (
            error instanceof Error &&
            "code" in error &&
            error.code === "ENOENT"
        ) {
            return;
        }

        throw error;
    }

}