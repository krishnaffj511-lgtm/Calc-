const display = document.getElementById('result');
const preview = document.getElementById('math-preview');
const historyList = document.getElementById('history-list');
const voiceBtn = document.getElementById('voice-btn');
let pkrRate = 278.50;

// 1. Live Currency Rate
async function fetchRate() {
    try {
        const res = await fetch('https://open.er-api.com/v6/latest/USD');
        const data = await res.json();
        pkrRate = data.rates.PKR;
        document.getElementById('rate-indicator').innerText = `1 USD = ${pkrRate.toFixed(2)} PKR`;
    } catch (e) { console.log("Rate failed"); }
}
fetchRate();

// 2. Speech Recognition Logic
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';

    function startVoice() {
        voiceBtn.classList.add('listening');
        voiceBtn.innerText = "Listening...";
        recognition.start();
    }

    recognition.onresult = (event) => {
        voiceBtn.classList.remove('listening');
        voiceBtn.innerText = "🎤 Speak";
        let transcript = event.results[0][0].transcript.toLowerCase();
        
        // Convert words to Math symbols
        let command = transcript
            .replace(/plus/g, '+')
            .replace(/minus/g, '-')
            .replace(/times|multiply|into/g, '*')
            .replace(/divided by|divide/g, '/')
            .replace(/point/g, '.')
            .replace(/[^0-9+\-*/.]/g, ''); // Remove non-math words

        display.value = command;
        setTimeout(solve, 800); // Auto-calculate
    };

    recognition.onerror = () => {
        voiceBtn.classList.remove('listening');
        voiceBtn.innerText = "🎤 Speak";
    };
}

// 3. Core Math Functions
function appendVal(val) { display.value += val; }
function clearScreen() { display.value = ""; preview.innerText = ""; }
function backspace() { display.value = display.value.slice(0, -1); }

function solve() {
    try {
        let input = display.value;
        if (!input) return;
        let sanitized = input
            .replace(/sin\(/g, 'Math.sin(').replace(/cos\(/g, 'Math.cos(')
            .replace(/tan\(/g, 'Math.tan(').replace(/log\(/g, 'Math.log10(')
            .replace(/sqrt\(/g, 'Math.sqrt(');

        let result = eval(sanitized);
        let resFormatted = Number.isInteger(result) ? result : result.toFixed(4);
        preview.innerText = input + " =";
        addToHistory(input + " = " + resFormatted);
        display.value = resFormatted;
    } catch (e) {
        display.value = "Error";
        setTimeout(clearScreen, 1500);
    }
}

function convertToPKR() {
    let usd = parseFloat(display.value);
    if (isNaN(usd)) return;
    let pkr = (usd * pkrRate).toFixed(2);
    addToHistory(`$${usd} USD ➔ ₨${pkr} PKR`);
    display.value = pkr;
}

function addToHistory(text) {
    const li = document.createElement('li');
    li.innerText = text;
    li.onclick = () => {
        let parts = text.includes('=') ? text.split('=') : text.split('➔');
        display.value = parts[1].trim().replace('₨', '');
    };
    historyList.prepend(li);
}

function toggleHistory() { document.getElementById('history-sidebar').classList.toggle('open'); }
function toggleTheme() {
    document.body.classList.toggle('light-theme');
    document.getElementById('theme-btn').innerText = document.body.classList.contains('light-theme') ? "🌙 Dark" : "☀️ Light";
}
function toggleScientific() {
    const sci = document.getElementById('sci-keys');
    const isShowing = sci.style.display === "grid";
    sci.style.display = isShowing ? "none" : "grid";
    document.getElementById('calc-body').classList.toggle('scientific-active');
}