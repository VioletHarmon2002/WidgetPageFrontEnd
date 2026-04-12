function showError(elementId, message) {
  const element = document.getElementById(elementId);
  if (element) {
    element.innerHTML = `<p class="error mb-0">${message}</p>`;
  }
}

function showLoading(elementId, message = "Loading...") {
  const element = document.getElementById(elementId);
  if (element) {
    element.innerHTML = `<p class="small-text mb-0">${message}</p>`;
  }
}

// IP WIDGET
async function loadIPWidget() {
  const widget = document.getElementById("ip-widget");
  if (!widget) return;

  showLoading("ip-widget");

  try {
    const response = await fetch("https://api.ipify.org?format=json");

    if (!response.ok) {
      throw new Error("Could not fetch IP address.");
    }

    const data = await response.json();

    widget.innerHTML = `
      <h5>${data.ip}</h5>
      <p class="small-text mb-0">Your public IP address</p>
    `;
  } catch (error) {
    showError("ip-widget", "Could not load IP address.");
    console.error("IP widget error:", error);
  }
}

// ADVICE WIDGET
async function loadAdviceWidget() {
  const widget = document.getElementById("advice-widget");
  if (!widget) return;

  showLoading("advice-widget");

  try {
    const response = await fetch("https://api.adviceslip.com/advice");

    if (!response.ok) {
      throw new Error("Could not fetch advice.");
    }

    const data = await response.json();

    widget.innerHTML = `
      <p class="mb-0">${data.slip.advice}</p>
    `;
  } catch (error) {
    showError("advice-widget", "Could not load advice.");
    console.error("Advice widget error:", error);
  }
}

// JOKE WIDGET
async function loadJokeWidget() {
  const widget = document.getElementById("joke-widget");
  if (!widget) return;

  showLoading("joke-widget");

  try {
    const response = await fetch("https://official-joke-api.appspot.com/random_joke");

    if (!response.ok) {
      throw new Error("Could not fetch joke.");
    }

    const data = await response.json();

    widget.innerHTML = `
      <p class="mb-2"><strong>${data.setup}</strong></p>
      <p class="mb-0">${data.punchline}</p>
    `;
  } catch (error) {
    showError("joke-widget", "Could not load joke.");
    console.error("Joke widget error:", error);
  }
}

// WEATHER WIDGET
async function loadWeatherWidget() {
  const widget = document.getElementById("weather-widget");
  if (!widget) return;

  showLoading("weather-widget");

  const city = "Helsinki";
  const apiKey = localStorage.getItem("weather_api_key");

  if (!apiKey) {
    showError("weather-widget", "Missing weather API key. Open settings to add it.");
    return;
  }

  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`
    );

    if (!response.ok) {
      throw new Error("Could not fetch weather.");
    }

    const data = await response.json();

    widget.innerHTML = `
      <h5>${data.name}</h5>
      <p class="mb-1"><strong>${data.main.temp} °C</strong></p>
      <p class="mb-1 text-capitalize">${data.weather[0].description}</p>
      <p class="mb-0">Wind: ${data.wind.speed} m/s</p>
    `;
  } catch (error) {
    showError("weather-widget", "Could not load weather.");
    console.error("Weather widget error:", error);
  }
}

// ASK ME STUFF
async function askLLM() {
  const questionInput = document.getElementById("llm-question");
  const answerBox = document.getElementById("llm-answer");

  if (!questionInput || !answerBox) return;

  const question = questionInput.value.trim();
  const apiKey = localStorage.getItem("ollama_api_key");

  if (!question) {
    answerBox.innerHTML = `<p class="error mb-0">Please type a question.</p>`;
    return;
  }

  if (!apiKey) {
    answerBox.innerHTML = `<p class="error mb-0">Missing Ollama API key. Open settings to add it.</p>`;
    return;
  }

  answerBox.innerHTML = `<p><strong>Thinking...</strong><br>Please wait a moment.</p>`;

  try {
    const response = await fetch("https://fip-86-50-229-119.kaj.poutavm.fi/api/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": apiKey
      },
      body: JSON.stringify({
        model: "qwen3.5:9b",
        prompt: question,
        stream: false
      })
    });

    const text = await response.text();

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`Invalid server response: ${text}`);
    }

    if (!response.ok) {
      throw new Error(data.error || data.message || `HTTP ${response.status}`);
    }

    answerBox.innerHTML = `<p class="mb-0">${data.response || "No response returned."}</p>`;
  } catch (error) {
    console.error("LLM widget error:", error);
    answerBox.innerHTML = `<p class="error mb-0">${error.message}</p>`;
  }
}

function setupLLMWidget() {
  const askBtn = document.getElementById("ask-btn");
  const questionInput = document.getElementById("llm-question");

  if (askBtn) {
    askBtn.addEventListener("click", askLLM);
  }

  if (questionInput) {
    questionInput.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        askLLM();
      }
    });
  }
}

// MODAL STUFF
function loadSettingsIntoModal() {
  const weatherKeyInput = document.getElementById("settings-weather-key");
  const ollamaKeyInput = document.getElementById("settings-ollama-key");
  const errorBox = document.getElementById("settings-error");

  const savedWeatherKey = localStorage.getItem("weather_api_key") || "";
  const savedOllamaKey = localStorage.getItem("ollama_api_key") || "";

  if (weatherKeyInput) weatherKeyInput.value = savedWeatherKey;
  if (ollamaKeyInput) ollamaKeyInput.value = savedOllamaKey;
  if (errorBox) errorBox.classList.add("d-none");
}

function saveSettings() {
  const weatherKeyInput = document.getElementById("settings-weather-key");
  const ollamaKeyInput = document.getElementById("settings-ollama-key");
  const errorBox = document.getElementById("settings-error");

  if (!weatherKeyInput || !ollamaKeyInput || !errorBox) return;

  const weatherKey = weatherKeyInput.value.trim();
  const ollamaKey = ollamaKeyInput.value.trim();

  if (!weatherKey || !ollamaKey) {
    errorBox.textContent = "Both API keys are required.";
    errorBox.classList.remove("d-none");
    return;
  }

  localStorage.setItem("weather_api_key", weatherKey);
  localStorage.setItem("ollama_api_key", ollamaKey);

  errorBox.classList.add("d-none");

  const modalElement = document.getElementById("settingsModal");
  const modalInstance = bootstrap.Modal.getInstance(modalElement);
  if (modalInstance) {
    modalInstance.hide();
  }

  loadWeatherWidget();
}

function setupSettingsModal() {
  const saveSettingsBtn = document.getElementById("save-settings-btn");
  const settingsModal = document.getElementById("settingsModal");

  if (saveSettingsBtn) {
    saveSettingsBtn.addEventListener("click", saveSettings);
  }

  if (settingsModal) {
    settingsModal.addEventListener("show.bs.modal", loadSettingsIntoModal);
  }
}

//LETS GET THE PARTY STARTED
document.addEventListener("DOMContentLoaded", () => {
  loadIPWidget();
  loadWeatherWidget();
  loadAdviceWidget();
  loadJokeWidget();
  setupLLMWidget();
  setupSettingsModal();
});