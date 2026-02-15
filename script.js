// Global variables
let currentVoiceSettings = {
    gender: 'female',
    pitch: 1,
    rate: 1,
    volume: 1
};

let recognition = null;
let isRecording = false;

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    setupLoginForm();
    setupNavigation();
    setupVoiceCustomization();
    setupTextToSpeech();
    setupSpeechToText();
    setupThankYouModule();
}

// Login Form Handler
function setupLoginForm() {
    const loginForm = document.getElementById('loginForm');
    
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        if (username && password) {
            // Store user session
            sessionStorage.setItem('loggedIn', 'true');
            sessionStorage.setItem('username', username);
            
            // Navigate to home
            switchModule('homeModule');
        }
    });
}

// Navigation Handler
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const featureCards = document.querySelectorAll('.feature-card');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetModule = this.getAttribute('data-module');
            
            // Update active state
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            
            switchModule(targetModule);
        });
    });
    
    featureCards.forEach(card => {
        card.addEventListener('click', function() {
            const targetModule = this.getAttribute('data-module');
            switchModule(targetModule);
        });
    });
}

function switchModule(moduleName) {
    const modules = document.querySelectorAll('.module');
    modules.forEach(module => module.classList.remove('active'));
    
    const targetModule = document.getElementById(moduleName);
    if (targetModule) {
        targetModule.classList.add('active');
    }
}

// Voice Customization
function setupVoiceCustomization() {
    // Gender buttons
    const genderButtons = document.querySelectorAll('.gender-btn');
    genderButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            genderButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentVoiceSettings.gender = this.getAttribute('data-gender');
        });
    });
    
    // Pitch slider
    const pitchSlider = document.getElementById('pitchSlider');
    const pitchValue = document.getElementById('pitchValue');
    pitchSlider.addEventListener('input', function() {
        currentVoiceSettings.pitch = parseFloat(this.value);
        pitchValue.textContent = this.value;
    });
    
    // Rate slider
    const rateSlider = document.getElementById('rateSlider');
    const rateValue = document.getElementById('rateValue');
    rateSlider.addEventListener('input', function() {
        currentVoiceSettings.rate = parseFloat(this.value);
        rateValue.textContent = this.value;
    });
    
    // Volume slider
    const volumeSlider = document.getElementById('volumeSlider');
    const volumeValue = document.getElementById('volumeValue');
    volumeSlider.addEventListener('input', function() {
        currentVoiceSettings.volume = parseFloat(this.value);
        volumeValue.textContent = this.value;
    });
    
    // Test voice button
    const testVoiceBtn = document.getElementById('testVoiceBtn');
    testVoiceBtn.addEventListener('click', function() {
        const testText = document.getElementById('testText').value;
        if (testText) {
            speakText(testText, 'en-US');
        }
    });
}

// Text to Speech
function setupTextToSpeech() {
    const speakBtn = document.getElementById('speakBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const stopBtn = document.getElementById('stopBtn');
    
    speakBtn.addEventListener('click', function() {
        const text = document.getElementById('ttsInput').value;
        const language = document.getElementById('ttsLanguage').value;
        
        if (text) {
            speakText(text, language);
        } else {
            alert('Please enter some text to convert to speech.');
        }
    });
    
    pauseBtn.addEventListener('click', function() {
        if (window.speechSynthesis.speaking) {
            window.speechSynthesis.pause();
        }
    });
    
    stopBtn.addEventListener('click', function() {
        window.speechSynthesis.cancel();
    });
}

function speakText(text, languageCode) {
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Set language
    utterance.lang = languageCode;
    
    // Apply voice settings
    utterance.pitch = currentVoiceSettings.pitch;
    utterance.rate = currentVoiceSettings.rate;
    utterance.volume = currentVoiceSettings.volume;
    
    // Try to get a voice that matches the language and gender
    const voices = window.speechSynthesis.getVoices();
    let selectedVoice = null;
    
    // First try to match language and gender
    for (let voice of voices) {
        if (voice.lang.startsWith(languageCode.split('-')[0])) {
            const voiceName = voice.name.toLowerCase();
            if (currentVoiceSettings.gender === 'male' && (voiceName.includes('male') || voiceName.includes('woman') || voiceName.includes('samantha') || voiceName.includes('victoria') || voiceName.includes('karen') || voiceName.includes('susan'))) {
                selectedVoice = voice;
                break;
            } else if (currentVoiceSettings.gender === 'female' && (voiceName.includes('female') || voiceName.includes('man') || voiceName.includes('daniel') || voiceName.includes('alex') || voiceName.includes('thomas') || voiceName.includes('jorge'))) {
                selectedVoice = voice;
                break;
            }
        }
    }
    
    // If no gender-specific voice found, just match language
    if (!selectedVoice) {
        for (let voice of voices) {
            if (voice.lang.startsWith(languageCode.split('-')[0]) || voice.lang === languageCode) {
                selectedVoice = voice;
                break;
            }
        }
    }
    
    if (selectedVoice) {
        utterance.voice = selectedVoice;
    }
    
    // Add event listeners
    utterance.onstart = function() {
        console.log('Speech started');
    };
    
    utterance.onend = function() {
        console.log('Speech ended');
    };
    
    utterance.onerror = function(event) {
        console.error('Speech error:', event);
    };
    
    // Speak
    window.speechSynthesis.speak(utterance);
}

// Load voices (needed for some browsers)
if (window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = function() {
        window.speechSynthesis.getVoices();
    };
}

// Speech to Text
function setupSpeechToText() {
    // Check if browser supports speech recognition
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        alert('Your browser does not support speech recognition. Please use Chrome, Edge, or Safari.');
        return;
    }
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    
    recognition.continuous = true;
    recognition.interimResults = true;
    
    const recordBtn = document.getElementById('recordBtn');
    const statusText = document.getElementById('statusText');
    const transcriptOutput = document.getElementById('transcriptOutput');
    const micVisualizer = document.getElementById('micVisualizer');
    const copyTranscriptBtn = document.getElementById('copyTranscript');
    const clearTranscriptBtn = document.getElementById('clearTranscript');
    
    let finalTranscript = '';
    
    recordBtn.addEventListener('click', function() {
        if (!isRecording) {
            startRecording();
        } else {
            stopRecording();
        }
    });
    
    function startRecording() {
        const language = document.getElementById('sttLanguage').value;
        recognition.lang = language;
        
        finalTranscript = '';
        transcriptOutput.value = '';
        
        recognition.start();
        isRecording = true;
        
        recordBtn.innerHTML = '<span class="btn-icon">⏹️</span> Stop Recording';
        recordBtn.classList.add('recording-active');
        statusText.textContent = 'Listening... Speak now';
        statusText.style.color = '#DC143C';
        micVisualizer.classList.add('recording');
    }
    
    function stopRecording() {
        recognition.stop();
        isRecording = false;
        
        recordBtn.innerHTML = '<span class="btn-icon">🎙️</span> Start Recording';
        recordBtn.classList.remove('recording-active');
        statusText.textContent = 'Click the button to start recording';
        statusText.style.color = '#2C2C2C';
        micVisualizer.classList.remove('recording');
    }
    
    recognition.onresult = function(event) {
        let interimTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                finalTranscript += transcript + ' ';
            } else {
                interimTranscript += transcript;
            }
        }
        
        transcriptOutput.value = finalTranscript + interimTranscript;
    };
    
    recognition.onerror = function(event) {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'no-speech') {
            statusText.textContent = 'No speech detected. Please try again.';
        } else if (event.error === 'not-allowed') {
            statusText.textContent = 'Microphone access denied. Please allow microphone access.';
            stopRecording();
        } else {
            statusText.textContent = 'Error: ' + event.error;
        }
    };
    
    recognition.onend = function() {
        if (isRecording) {
            // Automatically restart if still in recording mode
            recognition.start();
        }
    };
    
    // Copy transcript
    copyTranscriptBtn.addEventListener('click', function() {
        const text = transcriptOutput.value;
        if (text) {
            navigator.clipboard.writeText(text).then(function() {
                alert('Text copied to clipboard!');
            }).catch(function(err) {
                console.error('Failed to copy text:', err);
            });
        }
    });
    
    // Clear transcript
    clearTranscriptBtn.addEventListener('click', function() {
        transcriptOutput.value = '';
        finalTranscript = '';
    });
}

// Thank You Module
function setupThankYouModule() {
    const backToLoginBtn = document.getElementById('backToLogin');
    
    backToLoginBtn.addEventListener('click', function() {
        sessionStorage.clear();
        switchModule('loginModule');
        
        // Reset form
        document.getElementById('loginForm').reset();
    });
}

// Utility function to show notifications
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'error' ? '#DC143C' : '#8B0000'};
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.3);
        z-index: 10000;
        animation: slideInRight 0.3s ease-out;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);