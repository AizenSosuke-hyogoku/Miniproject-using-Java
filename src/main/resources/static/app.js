const authPanel = document.querySelector("#authPanel");
const chatPanel = document.querySelector("#chatPanel");
const authStatus = document.querySelector("#authStatus");
const chatStatus = document.querySelector("#chatStatus");
const signedInAs = document.querySelector("#signedInAs");
const roomTitle = document.querySelector("#roomTitle");
const messages = document.querySelector("#messages");
const roomInput = document.querySelector("#roomInput");
const messageInput = document.querySelector("#messageInput");

let stompClient = null;
let currentUser = null;
let currentRoom = "general";
let roomSubscription = null;

document.querySelector("#loginForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await login(form.get("username"), form.get("password"));
});

document.querySelector("#registerForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
        displayName: form.get("displayName"),
        username: form.get("username"),
        password: form.get("password")
    };

    try {
        await request("/api/auth/register", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(payload)
        });
        setStatus(authStatus, "Account created. Signing you in.");
        await login(payload.username, payload.password);
    } catch (error) {
        setStatus(authStatus, error.message, true);
    }
});

document.querySelector("#logoutButton").addEventListener("click", async () => {
    if (stompClient) {
        stompClient.disconnect();
    }
    await fetch("/logout", {method: "POST"});
    currentUser = null;
    stompClient = null;
    roomSubscription = null;
    showAuth();
});

document.querySelector("#roomForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    await joinRoom(roomInput.value);
});

document.querySelector("#messageForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const content = messageInput.value.trim();
    if (!content || !stompClient || !stompClient.connected) {
        return;
    }

    stompClient.send("/app/chat.send", {}, JSON.stringify({
        room: currentRoom,
        content
    }));
    messageInput.value = "";
});

async function login(username, password) {
    try {
        const body = new URLSearchParams({username, password});
        const response = await fetch("/login", {
            method: "POST",
            headers: {"Content-Type": "application/x-www-form-urlencoded"},
            body
        });

        if (!response.ok) {
            throw new Error("Invalid username or password.");
        }

        await bootstrapChat();
    } catch (error) {
        setStatus(authStatus, error.message, true);
    }
}

async function bootstrapChat() {
    currentUser = await request("/api/auth/me");
    signedInAs.textContent = `Signed in as ${currentUser.displayName}`;
    showChat();
    connectSocket();
}

function connectSocket() {
    setStatus(chatStatus, "Connecting...");
    const socket = new SockJS("/ws");
    stompClient = Stomp.over(socket);
    stompClient.debug = null;

    stompClient.connect({}, async () => {
        setStatus(chatStatus, "Connected.");
        await joinRoom(currentRoom);
    }, () => {
        setStatus(chatStatus, "Connection lost. Refresh and login again.", true);
    });
}

async function joinRoom(room) {
    currentRoom = normalizeRoom(room || "general");
    roomInput.value = currentRoom;
    roomTitle.textContent = `#${currentRoom}`;
    messages.replaceChildren();

    if (roomSubscription) {
        roomSubscription.unsubscribe();
    }

    const history = await request(`/api/messages?room=${encodeURIComponent(currentRoom)}`);
    if (history.length === 0) {
        renderEmptyState();
    } else {
        history.forEach(renderMessage);
    }

    if (stompClient && stompClient.connected) {
        roomSubscription = stompClient.subscribe(`/topic/rooms/${currentRoom}`, (frame) => {
            renderMessage(JSON.parse(frame.body));
        });
    }

    setStatus(chatStatus, `Room: ${currentRoom}`);
    scrollToLatest();
}

function renderMessage(message) {
    document.querySelector(".empty-state")?.remove();

    const item = document.createElement("article");
    item.className = message.senderUsername === currentUser.username ? "message mine" : "message";

    const meta = document.createElement("div");
    meta.className = "message-meta";

    const sender = document.createElement("strong");
    sender.textContent = message.senderDisplayName;

    const time = document.createElement("span");
    time.textContent = new Date(message.sentAt).toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"});

    const body = document.createElement("p");
    body.className = "message-body";
    body.textContent = message.content;

    meta.append(sender, time);
    item.append(meta, body);
    messages.append(item);
    scrollToLatest();
}

function renderEmptyState() {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.innerHTML = "<strong>No messages yet</strong><span>Send the first message in this room.</span>";
    messages.append(empty);
}

async function request(url, options = {}) {
    const response = await fetch(url, options);
    if (!response.ok) {
        let message = response.statusText || "Request failed";
        try {
            const body = await response.json();
            message = body.message || message;
        } catch {
            const text = await response.text();
            message = text || message;
        }
        throw new Error(message);
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}

function showAuth() {
    chatPanel.classList.add("hidden");
    authPanel.classList.remove("hidden");
    setStatus(authStatus, "Login or create an account to start chatting.");
}

function showChat() {
    authPanel.classList.add("hidden");
    chatPanel.classList.remove("hidden");
}

function setStatus(element, message, isError = false) {
    element.textContent = message;
    element.classList.toggle("error", isError);
}

function normalizeRoom(room) {
    return room.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "-") || "general";
}

function scrollToLatest() {
    messages.scrollTop = messages.scrollHeight;
}

bootstrapChat().catch(showAuth);
