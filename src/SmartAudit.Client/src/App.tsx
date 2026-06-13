import React, { useState, useEffect, useRef } from 'react';
import { useAuditStream } from './hooks/useAuditStream';
import AuditTerminal from './components/AuditTerminal'; // Import your clean new component!

export default function App() {
    const [code, setCode] = useState("// Paste your C# / JS code here...");
    const [detectedLanguage, setDetectedLanguage] = useState("Unknown");
    const [workerStatus, setWorkerStatus] = useState("Idle");
    const { auditOutput, isAnalyzing, runAudit } = useAuditStream();
    
    const workerRef = useRef<Worker | null>(null);

    useEffect(() => {
        workerRef.current = new Worker(
            new URL('./workers/classifier.worker.js', import.meta.url), 
            { type: 'module' }
        );

        workerRef.current.onmessage = (event) => {
            const { status, message, prediction, confidence } = event.data;
            if (status === 'loading') setWorkerStatus(message);
            if (status === 'complete') {
                setWorkerStatus(`Local AI Confidence: ${(confidence * 100).toFixed(0)}%`);
                setDetectedLanguage(prediction);
            }
        };

        return () => workerRef.current?.terminate();
    }, []);

    const handleCodeChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const text = e.target.value;
        setCode(text);
        
        if (text.trim().length > 10 && workerRef.current) {
            workerRef.current.postMessage({ text });
        }
    };

    return (
        <div style={{ padding: '2rem', fontFamily: 'sans-serif', backgroundColor: '#121212', color: '#fff', minHeight: '100vh' }}>
            <h2>SmartAudit AI Portal</h2>
            <div style={{ marginBottom: '1rem', color: '#aaa' }}>
                <span>Status: <strong>{workerStatus}</strong></span> | 
                <span> Detected Context: <strong style={{ color: '#4CAF50' }}>{detectedLanguage}</strong></span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <div>
                    <h3>Source Input</h3>
                    <textarea 
                        value={code} 
                        onChange={handleCodeChange}
                        style={{ width: '100%', height: '400px', backgroundColor: '#1e1e1e', color: '#fff', fontFamily: 'monospace', padding: '1rem', border: '1px solid #333', borderRadius: '4px', resize: 'none' }}
                    />
                    <button 
                        onClick={() => runAudit("demo_file.cs", code, detectedLanguage)} 
                        disabled={isAnalyzing}
                        style={{ marginTop: '1rem', padding: '0.75rem 1.5rem', cursor: 'pointer', backgroundColor: '#007ACC', color: '#fff', border: 'none', fontWeight: 'bold', borderRadius: '4px' }}
                    >
                        {isAnalyzing ? "Analyzing solution..." : "Run Server Audit"}
                    </button>
                </div>

                <div>
                    <h3>AI Diagnostic Log Stream</h3>
                    {/* Replace the old green raw div with your elegant Markdown Terminal component */}
                    <AuditTerminal output={auditOutput} />
                </div>
            </div>
        </div>
    );
}