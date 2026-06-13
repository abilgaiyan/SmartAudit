import { pipeline, env } from '@huggingface/transformers';

// Enable browser caching so the model only downloads once
env.useWasmCache = true;

let classifierPipeline = null;

// Listen to incoming messages from your React components
self.addEventListener('message', async (event) => {
    const { text } = event.data;

    // Lazy load the model pipeline on first call
    if (!classifierPipeline) {
        self.postMessage({ status: 'loading', message: 'Downloading local classifier...' });
        classifierPipeline = await pipeline('zero-shot-classification', 'Xenova/mobilebert-uncased', {
            device: 'webgpu' // Force hardware acceleration via WebGPU!
        });
    }

    const labels = ['C# Code', 'JavaScript Code', 'Python Code', 'Plain Text'];
    const output = await classifierPipeline(text, labels);

    // Send the highest probability prediction back to React
    self.postMessage({ 
        status: 'complete', 
        prediction: output.labels[0],
        confidence: output.scores[0] 
    });
});