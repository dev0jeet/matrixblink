# SPDX-FileCopyrightText: Copyright (C) Arduino s.r.l. and/or its affiliated companies
#
# SPDX-License-Identifier: MPL-2.0

from arduino.app_utils import *
from arduino.app_bricks.web_ui import WebUI

# Global state defaults
current_delay = 1000
current_brightness = 255


def get_delay_status():
    """Get current delay and brightness state for the Web UI API."""
    return {
        "delay": current_delay,
        "brightness": current_brightness,
        "status_text": f"Delay: {current_delay} ms | Brightness: {current_brightness}"
    }


def update_delay(client, data):
    """Receive delay value from web slider and pass to MCU sketch."""
    global current_delay

    current_delay = int(data.get("delay", 1000))

    # Convert ms into bit-shifted uint16 format (delay_ms << 6)
   

    # Send timing value to the MCU sketch over RPC Bridge
    Bridge.call("time_update", current_delay)

    # Broadcast updated state back to Web UI clients
    ui.send_message("delay_status_update", get_delay_status())


def update_brightness(client, data):
    """Receive brightness value from web slider and pass to MCU sketch."""
    global current_brightness

    current_brightness = int(data.get("brightness", 255))

    # Send 8-bit brightness value (0-255) to the MCU sketch over RPC Bridge
    Bridge.call("brightness_update", current_brightness)

    # Broadcast updated state back to Web UI clients
    ui.send_message("delay_status_update", get_delay_status())


def on_get_initial_state(client, data):
    """Send initial status payload to newly connected Web UI client."""
    ui.send_message("delay_status_update", get_delay_status(), client)


# Initialize WebUI
ui = WebUI()

# Register WebSocket message handlers
ui.on_message("matrix_delay", update_delay)
ui.on_message("matrix_brightness", update_brightness)
ui.on_message("get_initial_state", on_get_initial_state)

# Start event-driven application
App.run()