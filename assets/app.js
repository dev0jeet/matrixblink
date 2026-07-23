// SPDX-FileCopyrightText: Copyright (C) Arduino s.r.l. and/or its affiliated companies
//
// SPDX-License-Identifier: MPL-2.0

document.addEventListener("DOMContentLoaded", () => {

    // ---------------------------------
    // 1. ELEMENTS & STATE
    // ---------------------------------
    const delaySlider = document.getElementById("delaySlider");
    const delaySliderValue = document.getElementById("sliderValue");
    const brightnessSlider = document.getElementById("brightnessSlider");
    const brightnessValue = document.getElementById("brightnessValue");
    const status = document.getElementById("status");
    const errorContainer = document.getElementById("error-container");

    let currentDelay = parseInt(delaySlider.value, 10);
    let currentBrightness = parseInt(brightnessSlider.value, 10);

    let lastDelaySentTime = 0;
    let lastBrightnessSentTime = 0;

    // ---------------------------------
    // 2. INITIALIZE ARDUINO WEBUI
    // ---------------------------------
    const ui = new WebUI();

    ui.on_connect(onUIConnected);
    ui.on_disconnect(onUIDisconnected);
    ui.on_message("delay_status_update", updateStatusDisplay);

    // ---------------------------------
    // 3. CONNECTION HANDLERS
    // ---------------------------------
    function onUIConnected() {
        if (errorContainer) {
            errorContainer.style.display = "none";
            errorContainer.textContent = "";
        }
        if (status) {
            status.innerText = "Connected to board";
        }

        // Fetch initial state from Python script
        ui.send_message("get_initial_state");
    }

    function onUIDisconnected() {
        if (status) {
            status.innerText = "Disconnected";
        }
        if (errorContainer) {
            errorContainer.style.display = "block";
            errorContainer.textContent = "Connection lost. Please check the board.";
        }
    }

    // ---------------------------------
    // 4. RECEIVE UPDATES FROM MPU
    // ---------------------------------
    function updateStatusDisplay(data) {
        if (data && data.status_text && status) {
            status.innerText = data.status_text;
        }
    }

    // ---------------------------------
    // 5. DELAY SLIDER LISTENERS (THROTTLED)
    // ---------------------------------
    delaySlider.addEventListener("input", () => {
        currentDelay = parseInt(delaySlider.value, 10);
        delaySliderValue.innerText = `${currentDelay} ms`;

        const now = Date.now();
        if (now - lastDelaySentTime > 50) {
            ui.send_message("matrix_delay", { delay: currentDelay });
            lastDelaySentTime = now;
        }
    });

    delaySlider.addEventListener("change", () => {
        currentDelay = parseInt(delaySlider.value, 10);
        ui.send_message("matrix_delay", { delay: currentDelay });
    });

    // ---------------------------------
    // 6. BRIGHTNESS SLIDER LISTENERS (THROTTLED)
    // ---------------------------------
    brightnessSlider.addEventListener("input", () => {
        currentBrightness = parseInt(brightnessSlider.value, 10);
        brightnessValue.innerText = `${currentBrightness}`;

        const now = Date.now();
        if (now - lastBrightnessSentTime > 50) {
            ui.send_message("matrix_brightness", { brightness: currentBrightness });
            lastBrightnessSentTime = now;
        }
    });

    brightnessSlider.addEventListener("change", () => {
        currentBrightness = parseInt(brightnessSlider.value, 10);
        ui.send_message("matrix_brightness", { brightness: currentBrightness });
    });

});