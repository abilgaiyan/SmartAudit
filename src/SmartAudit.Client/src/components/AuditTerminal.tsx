import ReactMarkdown from 'react-markdown';

interface AuditTerminalProps {
    output: string;
}

export default function AuditTerminal({ output }: AuditTerminalProps) {
    return (
        <div style={{ 
            backgroundColor: '#1e1e1e', 
            padding: '1.5rem', 
            height: '400px', 
            overflowY: 'auto', 
            border: '1px solid #333', 
            borderRadius: '4px',
            fontFamily: 'Segoe UI, system-ui, sans-serif', 
            color: '#e0e0e0',
            lineHeight: '1.6'
        }}>
            {!output ? (
                <div style={{ color: '#666', fontFamily: 'monospace' }}>
                    Awaiting audit initialization request...
                </div>
            ) : (
                <div className="markdown-body">
                    <ReactMarkdown
                        components={{
                            // Custom styling for headers
                            h1: ({node, ...props}) => <h1 style={{ color: '#007ACC', borderBottom: '1px solid #444', paddingBottom: '0.3rem', fontSize: '1.4rem', marginTop: '1rem' }} {...props} />,
                            h2: ({node, ...props}) => <h2 style={{ color: '#4FC1FF', fontSize: '1.2rem', marginTop: '0.8rem' }} {...props} />,
                            
                            // Custom styling for inline and block code snippets
                            code: ({node, ...props}) => (
                                <code style={{ 
                                    backgroundColor: '#2d2d2d', 
                                    color: '#CE9178', 
                                    padding: '0.2rem 0.4rem', 
                                    borderRadius: '4px', 
                                    fontFamily: 'monospace',
                                    fontSize: '0.9rem',
                                    display: props.style ? 'block' : 'inline'
                                }} {...props} />
                            ),
                            
                            // Format markdown tables cleanly
                            table: ({node, ...props}) => <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem', marginBottom: '1rem' }} {...props} />,
                            th: ({node, ...props}) => <th style={{ border: '1px solid #444', padding: '8px', backgroundColor: '#2d2d2d', textAlign: 'left', fontWeight: 'bold' }} {...props} />,
                            td: ({node, ...props}) => <td style={{ border: '1px solid #444', padding: '8px' }} {...props} />,
                            
                            // Style bulleted listings
                            li: ({node, ...props}) => <li style={{ marginBottom: '0.4rem' }} {...props} />
                        }}
                    >
                        {output}
                    </ReactMarkdown>
                </div>
            )}
        </div>
    );
}