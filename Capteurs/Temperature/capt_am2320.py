# SPDX-FileCopyrightText: 2021 ladyada for Adafruit Industries
# SPDX-License-Identifier: MIT

import time
import board
import adafruit_am2320

# Création du bus I2C
i2c = board.I2C()  # uses board.SCL and board.SDA
sensor = adafruit_am2320.AM2320(i2c)

while True:
    try:
        temperature = sensor.temperature
        humidity = sensor.relative_humidity
        print(f"Température : {temperature:.1f} °C")
        print(f"Humidité : {humidity:.1f} %")
    except RuntimeError as e:
        print(f"[Erreur lecture I2C] {e}.")
    time.sleep(4)
