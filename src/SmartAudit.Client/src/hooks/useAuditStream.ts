import { useState, useCallback } from 'react';

export function useAuditStream() {
    const [auditOutput, setAuditOutput] = useState<string>("");
    const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);

    // Add explicit string types to your method signature!
    const runAudit = useCallback(async (fileName: string, codeSnippet: string, language: string) => {
        setAuditOutput("");
        setIsAnalyzing(true);

        try {
            const response = await fetch('http://localhost:5262/api/audit/stream', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fileName, codeSnippet, language })
            });

            if (!response.ok) throw new Error("Failed to initiate .NET stream connection");

            const reader = response.body?.pipeThrough(new TextDecoderStream()).getReader();
            if (!reader) return;

            while (true) {
                const { value, done } = await reader.read();
                if (done) break;

                const lines = value.split('\n');
                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const tokenValue = line.replace('data: ', '');
                        setAuditOutput((prev) => prev + tokenValue);
                    }
                }
            }
        } catch (error: any) {
            setAuditOutput((prev) => prev + `\n[Fatal Server Error]: ${error.message}`);
        } finally {
            setIsAnalyzing(false);
        }
    }, []);

    return { auditOutput, isAnalyzing, runAudit };
}