using Microsoft.AspNetCore.Mvc;
using SmartAudit.Core.Models;
using SmartAudit.Core.Services;

namespace SmartAudit.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuditController(CodeAnalyzer analyzer) : ControllerBase
{
    [HttpPost("stream")]
    [Produces("text/event-stream")] // Tells the JS browser client to read this as a steady stream
    public async Task GetAuditStream([FromBody] AuditRequest request, CancellationToken cancellationToken)
    {
        Response.Headers.ContentType = "text/event-stream";
        Response.Headers.CacheControl = "no-cache";
        Response.Headers.Connection = "keep-alive";

        try
        {
            // Add a debug log to confirm the request arrived safely
            Console.WriteLine($"[SmartAudit API]: Received audit request for {request.FileName} ({request.Language})");

            var tokenStream = analyzer.StreamAuditAsync(request);

            await foreach (var token in tokenStream.WithCancellation(cancellationToken))
            {
                await Response.WriteAsync($"data: {token}\n\n", cancellationToken);
                await Response.Body.FlushAsync(cancellationToken);
            }
        }
        catch (Exception ex)
        {
            // This forces the exact line number and problem to show up in your terminal!
            Console.ForegroundColor = ConsoleColor.Red;
            Console.WriteLine($"[CRITICAL ERROR IN STREAMING]: {ex.Message}");
            Console.WriteLine(ex.StackTrace);
            Console.ResetColor();
            
            // Let the client know what broke internally
            await Response.WriteAsync($"data: [Internal Server Error]: {ex.Message}\n\n", cancellationToken);
        }
    }
}
