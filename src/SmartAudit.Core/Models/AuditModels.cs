namespace SmartAudit.Core.Models;

public sealed record AuditRequest(string FileName, string CodeSnippet, string Language);

public sealed record AuditMetric(string RuleName, string Severity, string Description);