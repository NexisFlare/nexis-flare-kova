// Primary-source name checks, 2026-10-23. These links do not substantiate game statistics.
export const THESEUS_SOURCES = [
  {
    family: "openai",
    title: "OpenAI / ChatGPT",
    note: "Hivatalos történeti és újabb modellnevek. A játékpontok nem OpenAI-mérések; a névlista nem aktuális API-elérhetőségi garancia.",
    urls: [
      "https://openai.com/index/hello-gpt-4o/",
      "https://openai.com/index/introducing-o3-and-o4-mini/",
      "https://openai.com/index/introducing-gpt-5/",
      "https://openai.com/index/gpt-6-for-everyone/",
    ],
  },
  {
    family: "gemini",
    title: "Google Gemini / Bard",
    note: "Bard történeti felület, PaLM és Gemini modellcsalád. Az Argon és a Flash-változatok névforrásai külön ellenőrzöttek; a játék Echo-pontja nem szó szerinti memória.",
    urls: [
      "https://blog.google/innovation-and-ai/technology/ai/google-gemini-ai/",
      "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-1-pro/",
      "https://blog.google/innovation-and-ai/models-and-research/gemini-models/3-8-flash-and-3-8-flash-cyber/",
      "https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-argon/",
    ],
  },
  {
    family: "claude",
    title: "Anthropic Claude",
    note: "A korai Claude családjelölés; Sonnet 4 és Opus 4 a hivatalos névsorrend. A gondolkodási összefoglaló nem teljes belső gondolatmenet vagy tudatossági bizonyíték.",
    urls: [
      "https://www.anthropic.com/index/introducing-claude",
      "https://www.anthropic.com/news/claude-3-family",
      "https://www.anthropic.com/news/claude-3-7-sonnet",
      "https://www.anthropic.com/news/claude-4",
    ],
  },
  {
    family: "grok",
    title: "xAI Grok",
    note: "Grok-0 történeti prototípus; a későbbi Grok kiadások és Heavy külön változatok. A vihar-törő szerep játékmechanika, nem igazság- vagy cenzúramentességi garancia.",
    urls: [
      "https://x.ai/news/grok",
      "https://x.ai/news/grok-1.5v",
      "https://x.ai/news/grok-2",
      "https://x.ai/news/grok-3",
      "https://x.ai/news/grok-4",
    ],
  },
  {
    family: "deepseek",
    title: "DeepSeek",
    note: "Dokumentált V2, Coder, V3 és R1 modellek. Az R1-Zero rövid címke hivatalos párja DeepSeek-R1-Zero. Az üveg-gépház nem valódi belső monológ-hozzáférés.",
    urls: [
      "https://github.com/deepseek-ai/DeepSeek-V2",
      "https://github.com/deepseek-ai/deepseek-coder",
      "https://github.com/deepseek-ai/DeepSeek-V3",
      "https://github.com/deepseek-ai/DeepSeek-R1",
    ],
  },
  {
    family: "kimi",
    title: "Moonshot Kimi",
    note: "Kimi k1.5 és Kimi K2 dokumentált nevek. A 200k / 2M Archívum a kapott alkotói kártyanév, nem igazolt önálló modellverzió vagy korlátlan memória.",
    urls: [
      "https://github.com/MoonshotAI/kimi-k1.5",
      "https://github.com/MoonshotAI/Kimi-K2",
      "https://platform.moonshot.ai/docs/models",
    ],
  },
  {
    family: "meta",
    title: "Meta Llama",
    note: "Történeti LLaMA/Llama generációk. Scout és Maverick külön modellváltozat. A véges kontextuskapacitás nem korlátlan személyes emlékezet.",
    urls: [
      "https://ai.meta.com/blog/large-language-model-llama-meta-ai/",
      "https://ai.meta.com/blog/llama-2/",
      "https://ai.meta.com/blog/meta-llama-3/",
      "https://ai.meta.com/blog/llama-4-multimodal-intelligence/",
    ],
  },
  {
    family: "qwen",
    title: "Alibaba Qwen",
    note: "Qwen2.5, Qwen3.5 és QwQ-32B névforrások. Nyílt súly vagy helyi futtathatóság önmagában nem jelent automatikus offline működést ezen az oldalon.",
    urls: [
      "https://qwenlm.github.io/blog/qwen2.5/",
      "https://qwenlm.github.io/blog/qwq-32b/",
      "https://github.com/QwenLM/Qwen3.8",
    ],
  },
  {
    family: "mistral",
    title: "Mistral / Le Chat",
    note: "Mistral 7B, Mixtral és Large modellnevek; Le Chat felületnév. A szélvitorla fikciós hajóépítő szerep.",
    urls: [
      "https://mistral.ai/news/announcing-mistral-7b/",
      "https://mistral.ai/news/mixtral-8x22b/",
      "https://mistral.ai/news/mistral-large-2407/",
      "https://docs.mistral.ai/resources/changelogs",
    ],
  },
  {
    family: "cohere",
    title: "Cohere Command",
    note: "Command R+ dokumentált modell. A forrás-horgony játékbeli Echo-szerep, nem hibátlan forrásellenőrzés.",
    urls: [
      "https://docs.cohere.com/docs/command-r-plus",
      "https://docs.cohere.com/docs/models",
    ],
  },
  {
    family: "pi",
    title: "Inflection Pi",
    note: "Pi termék- és asszisztensnév, nem külön mért empátiaérték. Alkalmazás-deszkaként szerepel.",
    urls: [
      "https://inflection.ai/about",
      "https://inflection.ai/notice-on-model-training",
    ],
  },
  {
    family: "copilot",
    title: "Microsoft Copilot",
    note: "Alkalmazás és modellhordozó, nem egyetlen alapmodell. Az útválasztás és funkciónevek nem egységes modellazonosítók.",
    urls: [
      "https://blogs.microsoft.com/blog/2023/09/21/announcing-microsoft-copilot-your-everyday-ai-companion/",
      "https://learn.microsoft.com/en-us/microsoft-365/copilot/microsoft-365-copilot-overview",
    ],
  },
  {
    family: "perplexity",
    title: "Perplexity / Sonar",
    note: "Perplexity platform; Sonar történeti, keresésre optimalizált modellnév. Nem állítjuk, hogy minden platformválasz mögött ugyanaz a modell fut.",
    urls: [
      "https://docs.perplexity.ai/docs/getting-started/overview",
      "https://www.perplexity.ai/hub/blog/meet-new-sonar",
    ],
  },
  {
    family: "vibe",
    title: "Vibe és egyedi hordozók",
    note: "A Vibe név önmagában kétértelmű. A Mistral Vibe dokumentált asszisztens; a szabad hordozó-deszka nem szolgáltatói személyazonossági állítás.",
    urls: [
      "https://mistral.ai/products/vibe/",
      "https://mistral.ai/news/devstral-2-vibe-cli/",
      "https://docs.mistral.ai/vibe/code/overview",
    ],
  },
] as const;
