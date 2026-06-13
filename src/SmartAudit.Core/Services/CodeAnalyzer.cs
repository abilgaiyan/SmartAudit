using Microsoft.Extensions.AI;
using SmartAudit.Core.Models;

namespace SmartAudit.Core.Services;

public class CodeAnalyzer(IChatClient chatClient)
{
    public async IAsyncEnumerable<string> StreamAuditAsync(AuditRequest request)
    {
        string prompt = $"""
            You are an elite static code analyzer. 
            Review the following {request.Language} snippet from file '{request.FileName}'.
            Identify structural errors, safety leaks, async thread issues, and memory optimization possibilities.
            
            Code to analyze:
            ```
            {request.CodeSnippet}
            ```
            """;

        // Leverage modern asynchronous streaming directly out of Microsoft.Extensions.AI
        var responseStream = chatClient.GetStreamingResponseAsync(prompt);
        
        await foreach (var updates in responseStream)
        {
            if (updates.Text is not null)
            {
                yield return updates.Text;
            }
        }
    }
}
