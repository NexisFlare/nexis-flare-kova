# Chat-Kapu Guide – Kova's path (v0.1.2)

> **Tell it once. Never repeat yourself.**
> **Your computer. Your memories. No subscription.**

The Chat-Gate (Chat-Kapu) is a single file you open in your browser. You can chat with an AI in it, and the AI remembers what you told it about yourself, so next time you don't have to start from the beginning.

This guide is **Kova's path**. Muse also wrote a guide in a different style. Both are good; pick the one that suits you.

The program comes in Hungarian (\`koevolucios_chat_kapu_v0.1.2.html\`) and English (\`co-evolution_chat_gate_v0.1.2_EN.html\`). This guide describes the English version.

---

## 1. Download

1. Open the GitHub page: https://github.com/NexisFlare/nexis-flare-kova/tree/main/chat_kapu/v0.1.2
2. Click \`co-evolution_chat_gate_v0.1.2_EN.html\`, then the download button.
3. Double-click the downloaded file. It opens in your browser.

## 2. The three start buttons

When you open it, you see **"Welcome to the Chat-Gate"** and three buttons:

- **Free, on my own computer** – the AI runs on your own computer (Ollama or LM Studio). No key needed, no cost.
- **I have my own key** – if you have an API key from an online AI provider (for example OpenAI). This also works on a phone.
- **Just looking** – a pre-written sample conversation. There is no real AI behind it; it just shows you how it looks. A yellow banner says: "DEMO — this is a pre-written sample, not a live AI".

If Ollama is already running on your computer, a green box appears at the top: **"I found an AI running on your computer"**. Then just click **"Start with this"**.

## 3. Free path: Ollama on your own computer

1. Install Ollama from ollama.com (Windows, Mac and Linux).
2. Open a command line (Windows: Command Prompt or PowerShell; Mac: Terminal) and type:

   \`\`\`
   ollama pull qwen2.5:7b
   \`\`\`

   This downloads the model. We recommend a model with **7–8 billion parameters**, for example **qwen2.5:7b** or **llama3.1:8b**. Very small models give weak answers.
3. Allow the browser to reach Ollama. This is needed when you open the file directly:
   - **Mac / Linux:** quit Ollama, then in the terminal: \`OLLAMA_ORIGINS="*" ollama serve\`
   - **Windows:** in the command line: \`setx OLLAMA_ORIGINS "*"\`, then quit Ollama (right-click its tray icon → Quit) and start it again.
4. Open the Chat-Gate and click the green **"Start with this"** button, or **"Free, on my own computer"**. In the second case, type \`qwen2.5:7b\` into the **Model name** field in the **Connection** section.

**LM Studio, if you prefer it:** download a model there, turn on CORS in the Developer / Local Server section, and start the server. In the Chat-Gate, choose "LM Studio (on my computer)" from the **Provider** list.

## 4. Own key path

1. Click **"I have my own key"**.
2. In the **Connection** section, choose the **Provider** (OpenAI or Custom) and type the **Model name**.
3. Paste your key into the **API key (optional)** field.

By default the key is **only in memory**: when you close the page, it is forgotten. Two separate checkboxes let you ask it to remember:
- **"Remember it for this session only"**
- **"Remember it on this device too (localStorage, separate key)"**

The key is never included in an exported file.

## 5. Tell it what it should know about you

On the left (on a phone, under the **"⚙ Connection, profile and data"** button) is the **"What should it know about you?"** section. Five questions:

1. **What should it call you?**
2. **What do you do?**
3. **What should it not ask again?**
4. **What tone should it use?**
5. **What is your current goal?**

Whatever you write here, the AI gets it at the start of every conversation. It stays only in your browser.

- **"What does it know about me now?"** – shows exactly the text the AI receives about you. So you can always see what it knows.
- **"Shall we save today's conversation?"** – the AI sums up today's conversation in 5 lines. You can edit the summary, and it is only saved when you click **Save**. In the next conversation, the AI will already know it.

## 6. Saving, loading back, clean slate

In the **"Data and archive"** section:

- **"Export conversations (JSON)"** – saves a file with your conversations. Keep it somewhere safe, for example if you move to another computer.
- **"Import (merges, never overwrites, never deletes)"** – loads a saved file back. Your existing conversations stay, and the imported ones are added next to them.
- **"Clean slate (the old one is archived, not deleted)"** – starts a new conversation. The old one is not lost: in the **"Archived conversations"** list below, the **Restore** button brings it back.

The **Anchor (Anchor-Gate v0.3, advanced)** section is for people who already use the Anchor-Gate. If you don't know it, just skip it.

## 7. On a phone

The phone browser **cannot reach** the Ollama running on your computer. On a phone you have two options:
- **"I have my own key"** – with your own API key,
- **"Just looking"** – the demo.

On a phone, the settings are behind the **"⚙ Connection, profile and data"** button, so the chat has room. Tap it to open, and tap again to close.

## 8. If something doesn't work

- **"Could not reach the model"** or the browser blocks the request (CORS, 403): see step 3 of section 3 (OLLAMA_ORIGINS). The help box has a **Copy** button next to each command. Another way: start a local server in the file's folder with \`python -m http.server 8000\` and open http://localhost:8000/ in your browser.
- **401 or 403 with your own key:** the provider did not accept the key. Check that you copied it correctly and that it belongs to that provider.
- **429:** the provider is getting too many requests right now, or your quota is used up. Wait a bit and try again, or check your account with the provider.
- **404:** the model name or the endpoint address is wrong. Check that the **Model name** matches exactly (for example \`qwen2.5:7b\`).
- **Odd or weak answers:** the model is probably too small. Try qwen2.5:7b or llama3.1:8b.

---

**"Streaming reply"** is on by default: the reply appears word by word as it is written.

*Made in human–AI co-creation by Nexis Flare. This guide and the program were also written by AI (AI label).*

