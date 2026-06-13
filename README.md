```markdown
# 🔍 SmartAudit AI: Full-Stack Automated Code Reviewer

An enterprise-grade static code analysis platform that orchestrates **Browser-Side AI acceleration** with a high-throughput **.NET backend pipeline** to stream deep architectural diagnostics on source code snippets.

---

## 💡 What We Built (In Simple Terms)

Imagine we are writing an important document, and we want an automated assistant to instantly check it for spelling, grammar, and structural flow mistakes before we send it out. 

**SmartAudit** does exactly that—but for **software code**. 

### How it works for a user:
1. **Instant Typing Detection:** As a developer pastes code into our web dashboard, a miniature, lightweight AI running *directly inside their internet browser* instantly analyzes the text. Without talking to any server, it recognizes if the code is written in C#, JavaScript, or Python.
2. **Deep Diagnostic Engine:** Once the user clicks "Run Server Audit", the code is securely sent to our robust backend processing engine. 
3. **Real-Time Streaming Feedback:** The backend passes the code to a powerhouse Artificial Intelligence engine (which can run entirely offline on your computer for absolute data privacy, or hook into massive cloud data centers). The AI reviews the code for security holes, threading bugs, and hidden memory waste, typing out a beautiful, styled diagnostic report letter-by-character on your screen in real time.

---

## 🏗️ Architectural Core Ecosystem

This monorepository bridges modern browser mechanics with enterprise-scale compilation safety, split across three core layers:

* **Frontend:** React SPA built with **Vite** and **TypeScript**. It mitigates UI-thread locking by spinning up a background **HTML5 Web Worker** dedicated entirely to executing machine learning token parsing using **Hugging Face's `Transformers.js` over WebGPU**.
* **Streaming Protocol:** Connects to the backend via HTTP POST, reading chunked binary buffers natively through a `TextDecoderStream` reader to parse Server-Sent Events (SSE).
* **Backend Bridge:** An **ASP.NET Core API (.NET 10)** leveraging Clean Architecture. It maps input contracts to model processing services asynchronously, executing modern **Server-Sent Events (SSE)** to stream string tokens downstream over raw HTTP response streams.
* **AI Abstraction Layer:** Powered entirely by the **`Microsoft.Extensions.AI`** ecosystem. By binding core analytics logic to the abstract `IChatClient` contract, the application remains completely infrastructure-agnostic—allowing seamless configuration hot-swaps between local offline LLMs (**Ollama**) and enterprise cloud models (**OpenRouter**).

---

## 🗂️ Repository Structural Anatomy

```text
SmartAudit/
├── SmartAudit.sln                 # Global .NET Solution file
├── Directory.Build.props          # Centralized compilation exclusions (Excludes node_modules)
├── Directory.Packages.props       # Centralized NuGet Package Version Management
│
└── src/
    ├── SmartAudit.Client/         # React SPA (TypeScript + Vite)
    │   ├── src/
    │   │   ├── components/        # Isolated UI Views (Markdown Terminal Renderer)
    │   │   ├── hooks/             # Custom network SSE consumption streams
    │   │   └── workers/           # Background thread executing Hugging Face models
    │   └── package.json
    │
    ├── SmartAudit.Core/           # Agnostic Domain Business Logic Class Library
    │   ├── Models/                # Strongly-typed immutable Request/Response records
    │   └── Services/              # Core CodeAnalyzer orchestrating abstract IChatClient
    │
    └── SmartAudit.WebApi/         # ASP.NET Core REST API Host
        ├── Controllers/           # SSE Stream HTTP Endpoints
        ├── Program.cs             # Composition Root / Poly-Provider DI Registry
        └── appsettings.json       # Structural infrastructure engine configurations

```

---

## 🛠️ Infrastructure Agnostic Providers (.NET 10 Code Highlight)

By utilizing `Microsoft.Extensions.AI`, swapping the entire AI backing cluster from a completely offline network to an edge provider requires absolutely zero refactoring in our domain layer.

```csharp
// Program.cs Configuration Mapping Snippet
builder.Services.AddSingleton<IChatClient>(sp =>
{
    OpenAIClient coreClient;
    var provider = builder.Configuration["Provider"]?.ToLower() ?? "ollama"; 

    if (provider.Equals("ollama"))
    {
        // OpenAI-compatible local translation route
        var endpoint = builder.Configuration["Ollama:Endpoint"] ?? "http://localhost:11434/v1";
        coreClient = new OpenAIClient(
            new ApiKeyCredential("not-needed"),
            new OpenAIClientOptions { Endpoint = new Uri(endpoint) });
            
        var model = builder.Configuration["Ollama:Model"] ?? "llama3.2";
        return coreClient.GetChatClient(model).AsIChatClient();
    }
    else // OpenRouter Enterprise Routing
    {
        coreClient = new OpenAIClient(
            new ApiKeyCredential(builder.Configuration["OpenRouter:ApiKey"]),
            new OpenAIClientOptions { Endpoint = new Uri("[https://openrouter.ai/api/v1](https://openrouter.ai/api/v1)") });
            
        var model = builder.Configuration["OpenRouter:Model"] ?? "openai/gpt-4o";
        return coreClient.GetChatClient(model).AsIChatClient();
    }
});

```

---

## 🚀 Step-by-Step Local Workspace Launch

### Prerequisites

* Ensure you have [.NET 10 SDK](https://dotnet.microsoft.com/) installed.
* Ensure you have [Node.js (v18+)](https://nodejs.org/) installed.
* *(Optional)* For local processing, make sure [Ollama](https://ollama.com/) is running with your chosen model active (`ollama pull llama3.2`).

### 1. Fire up the Backend API

Navigate to the WebApi host folder, restore dependencies, and execute the runtime profile:

```bash
cd src/SmartAudit.WebApi
dotnet run

```

The server will boot up and start listening for connections on: `http://localhost:5262`

### 2. Launch the Client Portal

Open a new terminal session, change directory to the React client path, fetch packages, and open the Vite local dev server:

```bash
cd src/SmartAudit.Client
npm install
npm run dev

```

Open your browser and navigate to the visible link (typically `http://localhost:5173`). Paste a piece of C# code, and experience rich, asynchronous, distributed AI diagnostics streaming instantly!

```

```