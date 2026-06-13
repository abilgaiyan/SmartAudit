using OpenAI;
using System.ClientModel;
using Microsoft.Extensions.AI;
using SmartAudit.Core.Services;

var builder = WebApplication.CreateBuilder(args);

// 1. Define and add the CORS policy configuration
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
    {
        policy.WithOrigins("http://localhost:5173", "http://localhost:5174") // Vite's default ports
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

builder.Services.AddControllers();

// detect which provider to use based on configuration
var provider = builder.Configuration["Provider"]?.ToLower() ?? "ollama"; 

builder.Services.AddSingleton<IChatClient>(sp =>
{
    OpenAIClient coreClient;
    string model;
    
    if (provider.Equals("ollama", StringComparison.OrdinalIgnoreCase))
    {
        // Use Ollama local/cloud endpoint
        var endpoint = builder.Configuration["Ollama:Endpoint"] ?? "http://localhost:11434/v1";
        coreClient = new OpenAIClient(
            new ApiKeyCredential("not-needed"),
            new OpenAIClientOptions { Endpoint = new Uri(endpoint) });
        
        model = builder.Configuration["Ollama:Model"] ?? "minimax-m2.1:cloud";
        
        Console.WriteLine($"Using Ollama with model: {model} at {endpoint}");
    }
    else if (provider.Equals("openrouter", StringComparison.OrdinalIgnoreCase))
    {
        // Use OpenRouter API
        var apiKey = builder.Configuration["OpenRouter:ApiKey"] 
            ?? throw new ArgumentNullException("OpenRouter API key is required");
        
        coreClient = new OpenAIClient(
            new ApiKeyCredential(apiKey),
            new OpenAIClientOptions { Endpoint = new Uri("https://openrouter.ai/api/v1") });
        
        model = builder.Configuration["OpenRouter:Model"] ?? "openai/gpt-4o";
        
        Console.WriteLine($"Using OpenRouter with model: {model}");
    }
    else
    {
        throw new InvalidOperationException($"Unknown provider: {provider}");
    }
    
    return coreClient.GetChatClient(model).AsIChatClient();
});

builder.Services.AddScoped<CodeAnalyzer>();

var app = builder.Build();

app.UseCors("AllowReactApp");

app.MapGet("/", () => new { 
    Status = "Smart Audit AI API is Online", 
    Version = "1.1",
    Framework = ".NET 10",
    AgentsLoaded = true,
    CurrentProvider = provider,
    CurrentModel = builder.Configuration[provider.Equals("ollama") ? "Ollama:Model" : "OpenRouter:Model"]
});

app.UseAuthorization();
app.MapControllers();

app.Run();