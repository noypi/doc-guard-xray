import config from "@/config";

export function getByteSize(text: string): number {
    return new TextEncoder().encode(text).byteLength;
}

export function validateBytes(text: string): boolean {
    return getByteSize(text) <= config.document.MAX_DOC_BYTES;
}
