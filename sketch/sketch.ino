// SPDX-FileCopyrightText: Copyright (C) Arduino s.r.l. and/or its affiliated companies
//
// SPDX-License-Identifier: MPL-2.0

#include <Arduino.h>
#include <Arduino_LED_Matrix.h>
#include <Arduino_RouterBridge.h>

// Onboard matrix class
ArduinoLEDMatrix matrix;

// 8x13 Grid Bitmaps
uint8_t allones[8][13] = {
    {1,1,1,1,1,1,1,1,1,1,1,1,1},
    {1,1,1,1,1,1,1,1,1,1,1,1,1},
    {1,1,1,1,1,1,1,1,1,1,1,1,1},
    {1,1,1,1,1,1,1,1,1,1,1,1,1},
    {1,1,1,1,1,1,1,1,1,1,1,1,1},
    {1,1,1,1,1,1,1,1,1,1,1,1,1},
    {1,1,1,1,1,1,1,1,1,1,1,1,1},
    {1,1,1,1,1,1,1,1,1,1,1,1,1}
};

uint8_t allzeros[8][13] = {
    {0,0,0,0,0,0,0,0,0,0,0,0,0},
    {0,0,0,0,0,0,0,0,0,0,0,0,0},
    {0,0,0,0,0,0,0,0,0,0,0,0,0},
    {0,0,0,0,0,0,0,0,0,0,0,0,0},
    {0,0,0,0,0,0,0,0,0,0,0,0,0},
    {0,0,0,0,0,0,0,0,0,0,0,0,0},
    {0,0,0,0,0,0,0,0,0,0,0,0,0},
    {0,0,0,0,0,0,0,0,0,0,0,0,0}
};

// Default states
uint16_t time_info = 1000 << 6;
uint8_t brightness_val = 255;

// RPC bridge callbacks
void time_update(uint16_t t) {
    time_info = t;
}

void brightness_update(uint8_t b) {
    brightness_val = b;
}

void setup() {
    matrix.begin();
    
    // Bind functions to the internal RPC router bridge
    Bridge.begin();
    Bridge.provide("time_update", time_update);
    Bridge.provide("brightness_update", brightness_update);
}

void loop() {
    // If brightness is 0, leave matrix completely off
    if (brightness_val == 0) {
        matrix.renderBitmap(allzeros, 8, 13);
        delay(time_info >> 6);
        return;
    }

    uint32_t total_delay = time_info >> 6;
    
    // Software PWM modulation: proportion the ON cycle duration by brightness (0-255)
    uint32_t on_time = (total_delay * brightness_val) / 255;
    uint32_t off_time = total_delay - on_time;

    // Render ON frame
    matrix.renderBitmap(allones, 8, 13);
    delay(on_time);

    // Render OFF frame
    matrix.renderBitmap(allzeros, 8, 13);
    delay(off_time + total_delay);
}