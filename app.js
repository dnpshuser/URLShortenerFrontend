const isLocal = ["localhost", "127.0.0.1"].includes(window.location.hostname);
// const API_BASE_URL = isLocal
//   ? "http://localhost:8080"
//   : "https://urlshortenerbackend-zqh0.onrender.com";

const API_BASE_URL = "https://urlshortenerbackend-zqh0.onrender.com";

const form = document.getElementById("shorten-form");
const longUrlInput = document.getElementById("longUrl");
const prefixInput = document.getElementById("prefix");
const submitBtn = document.getElementById("submit-btn");
const clearBtn = document.getElementById("clear-btn");

const statusPanel = document.getElementById("status-panel");
const statusMessage = document.getElementById("status-message");
const shortUrlBox = document.getElementById("short-url-box");
const shortUrlLink = document.getElementById("short-url-link");
const copyBtn = document.getElementById("copy-btn");

function showStatus(type, message, jsonPayload, shortUrl = null, code = null) {
  statusPanel.classList.remove("hidden");
  statusMessage.className = `status-message ${type}`;
  statusMessage.textContent = message;

  if (shortUrl) {
    shortUrlBox.classList.remove("hidden");
    shortUrlLink.href = shortUrl;
    shortUrlLink.textContent = "short.url?" + code;
    copyBtn.textContent = "Copy";
  } else {
    shortUrlBox.classList.add("hidden");
    shortUrlLink.removeAttribute("href");
    shortUrlLink.textContent = "";
  }
}

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const longUrl = longUrlInput.value.trim();
  const prefix = prefixInput.value.trim();

  if (!longUrl || !isValidHttpUrl(longUrl)) {
    showStatus(
      "error",
      "Please enter a valid http:// or https:// URL.",
      { error: "Invalid longUrl on client" }
    );
    longUrlInput.focus();
    return;
  }

  const requestBody = {
    longUrl,
    prefix: prefix === "" ? null : prefix
  };

  submitBtn.disabled = true;
  submitBtn.textContent = "Shortening...";

  try {
    const response = await fetch(`${API_BASE_URL}/api/shorten`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(requestBody)
    });

    let data;
    try {
      data = await response.json();
    } catch {
      data = { error: "Backend returned non-JSON response" };
    }

    if (!response.ok) {
      showStatus(
        "error",
        data.error || `Request failed with status ${response.status}`,
        data
      );
      return;
    }

    // Supports common response shapes: { shortUrl } or { code }
    const resolvedShortUrl =
      data.shortUrl || (data.code ? `${API_BASE_URL}/url/${data.code}` : null);

    showStatus(
      "success",
      data.message || "Short URL created.",
      data,
      resolvedShortUrl,
      data.code
    );
  } catch (err) {
    showStatus(
      "error",
      `Could not reach backend at ${API_BASE_URL}. Is your Java server running?`,
      { error: err.message }
    );
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Shorten URL";
  }
});

clearBtn.addEventListener("click", () => {
  form.reset();
  statusPanel.classList.add("hidden");
  longUrlInput.focus();
});

copyBtn.addEventListener("click", async () => {
  const textToCopy = shortUrlLink.href;
  if (!textToCopy) return;

  try {
    await navigator.clipboard.writeText(textToCopy);
    copyBtn.textContent = "Copied!";
    setTimeout(() => {
      copyBtn.textContent = "Copy";
    }, 1500);
  } catch {
    copyBtn.textContent = "Copy failed";
  }
});