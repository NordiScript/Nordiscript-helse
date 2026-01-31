/**
 * PCM Audio Processor Worklet
 * Collects audio samples and sends them to the main thread in batches.
 * This replaces the deprecated ScriptProcessorNode for better performance.
 */
class PCMProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    
    // Buffer to collect samples before sending
    this.buffer = [];
    this.bufferSize = options.processorOptions?.bufferSize || 4096;
    this.isPaused = false;
    this.isRecording = true;
    this.totalSamplesProcessed = 0;
    
    console.log('[PCMProcessor] Initialized with bufferSize:', this.bufferSize);
    
    // Listen for control messages from main thread
    this.port.onmessage = (event) => {
      const { type, data } = event.data;
      
      switch (type) {
        case 'pause':
          this.isPaused = true;
          break;
        case 'resume':
          this.isPaused = false;
          break;
        case 'stop':
          this.isRecording = false;
          // Flush remaining buffer
          if (this.buffer.length > 0) {
            this.port.postMessage({
              type: 'audio',
              samples: new Float32Array(this.buffer),
              isFinal: true
            });
            this.buffer = [];
          }
          break;
        case 'flush':
          // Force flush current buffer
          if (this.buffer.length > 0) {
            this.port.postMessage({
              type: 'audio',
              samples: new Float32Array(this.buffer),
              isFinal: false
            });
            this.buffer = [];
          }
          break;
      }
    };
  }

  process(inputs, outputs, parameters) {
    // Get the first input channel
    const input = inputs[0];
    if (!input || input.length === 0) return this.isRecording;
    
    const channelData = input[0];
    if (!channelData || channelData.length === 0) return this.isRecording;
    
    // Skip if paused or not recording
    if (this.isPaused || !this.isRecording) {
      return this.isRecording;
    }
    
    // Add samples to buffer
    for (let i = 0; i < channelData.length; i++) {
      this.buffer.push(channelData[i]);
    }
    
    // Send buffer when it reaches the threshold
    if (this.buffer.length >= this.bufferSize) {
      this.totalSamplesProcessed += this.buffer.length;
      console.log('[PCMProcessor] Sending audio chunk, samples:', this.buffer.length, 'total:', this.totalSamplesProcessed);
      this.port.postMessage({
        type: 'audio',
        samples: new Float32Array(this.buffer),
        isFinal: false
      });
      this.buffer = [];
    }
    
    // Return true to keep processor alive
    return this.isRecording;
  }
}

registerProcessor('pcm-processor', PCMProcessor);
