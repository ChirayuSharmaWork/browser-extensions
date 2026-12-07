const API_KEY = "AIzaSyBzDyfUGU1cw7J8rlblvWMWXhveAjwAchU";

// Helper function to summarize any text with Gemini
async function summarizeText(rawText) {
  const summaryDiv = document.getElementById("summary");

  if (!rawText || rawText.trim().length === 0) {
    throw new Error("Could not find readable text to summarize.");
  }

  const trimmedText = rawText.slice(0, 15000);

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `Summarize the following webpage content in exactly one clear, concise paragraph:\n\n${trimmedText}`
              }
            ]
          }
        ]
      })
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || "API request failed");
  }

  summaryDiv.textContent = data.candidates[0].content.parts[0].text;
}

// 1. Runs when popup opens: summarizes text if you just copied after clicking "Copy Text"
window.addEventListener("DOMContentLoaded", async () => {
  const { copiedData: pageText } = await chrome.storage.local.get("copiedData");
  if (!pageText) return;

  await chrome.storage.local.remove("copiedData");
  const summaryDiv = document.getElementById("summary");
  summaryDiv.textContent = "Summarizing copied text...";

  try {
    await summarizeText(pageText);
  } catch (err) {
    summaryDiv.textContent = `Error: ${err.message}`;
  }
});

// 2. Arms the webpage to capture your next Cmd + C
document.getElementById("copyBtn").addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const summaryDiv = document.getElementById("summary");

  await chrome.storage.local.remove("copiedData");
  summaryDiv.textContent = "Copy the text on the page (Cmd+C), then reopen this extension.";

  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      document.addEventListener(
        "copy",
        () => {
          const copiedData = window.getSelection().toString();
          chrome.storage.local.set({ copiedData });
        },
        { once: true }
      );
    }
  });
});

// 3. Summarizes the entire visible webpage immediately
document.getElementById("summarizeBtn").addEventListener("click", async () => {
  const btn = document.getElementById("summarizeBtn");
  const summaryDiv = document.getElementById("summary");

  btn.disabled = true;
  summaryDiv.textContent = "Scanning page and summarizing...";

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    const [{ result: pageText }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => document.body.innerText
    });

    await summarizeText(pageText);
  } catch (err) {
    summaryDiv.textContent = `Error: ${err.message}`;
  } finally {
    btn.disabled = false;
  }
});