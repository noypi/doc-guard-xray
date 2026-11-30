import { API_BASE_URL } from "./api";

export function getActuatorHealthUrl() {
    return `${API_BASE_URL}/actuator/health`;
}