import { API_BASE_URL } from "./api";

export function getChatUrl() {
    return `${API_BASE_URL}/api/v1/chat`;
}

export function getChatStreamUrl() {
    return `${API_BASE_URL}/api/v1/chat/stream`;
}