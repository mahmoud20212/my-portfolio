const endpoint = "/api/portfolio-chat";

let sessionId;

function getSessionId() {
    if (sessionId) return sessionId;
    try {
        sessionId = localStorage.getItem("chatSessionId");
        if (!sessionId) {
            sessionId = crypto.randomUUID();
            localStorage.setItem("chatSessionId", sessionId);
        }
    } catch {
        // Private browsing may block storage. Keep the ID for this page.
        sessionId ||= crypto.randomUUID();
    }
    return sessionId;
}

export async function sendMessage(message) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);
    try {
        const response = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message, sessionId: getSessionId() }),
            signal: controller.signal,
        });
        if (!response.ok) throw new Error("Chat request failed");
        const { reply } = await response.json();
        if (typeof reply !== "string" || !reply.trim()) throw new Error("Missing chat reply");
        return reply.trim();
    } finally {
        clearTimeout(timeout);
    }
}
