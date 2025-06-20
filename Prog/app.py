#!/usr/bin/env python3

import time
import json
import threading
import requests
from smbus2 import SMBus
from bmp280 import BMP280

# === CONFIGURATION ===
SITE_URL = "http://192.168.1.159:3000/mesures"
CONFIG_URL = "http://192.168.1.159:3000/api/config/bracelet_001"
DEVICE_ID = "d9cabd05-4d41-11f0-b0e8-0242ac170002"
DEFAULT_INTERVAL = 1  # en secondes
POLLING_INTERVAL = 1   # vérifie les ordres du site toutes les 1s

SLAVE_ADDRESS = 0x20

def adc_read_chip_id(bus):
    raw = bus.read_i2c_block_data(SLAVE_ADDRESS, 0xD0, 4)
    print(f"DEBUG raw bytes: {raw!r}")
    cid = (raw[0] << 24) | (raw[1] << 16) | (raw[2] << 8)| raw[3]
    return cid

def adc_read(bus):
    raw = bus.read_i2c_block_data(SLAVE_ADDRESS, 0x01, 2)
    value = (raw[0] << 8)| raw[1]
    return value

def initialize_sensors():
    bus = SMBus(1)
    bmp280 = BMP280(i2c_dev=bus, i2c_addr=0x77)
    adc = bus
    return {"bmp280": bmp280, "adc": adc}

def get_interval_from_site():
    try:
        response = requests.get(CONFIG_URL)
        if response.status_code == 200:
            return int(response.json().get("interval", DEFAULT_INTERVAL))
    except Exception as e:
        print(f"[WARN] Erreur récupération intervalle: {e}")
    return DEFAULT_INTERVAL

def read_sensor_data(sensors):
    bmp280 = sensors["bmp280"]
    adc_bus = sensors["adc"]
    temperature = bmp280.get_temperature()
    humidity = adc_read(adc_bus)

    if humidity < 0:
        humidity = 0

    humidity = humidity / 4095 * 100

    return {"temperature": round(temperature, 2), "humidity": humidity}

def send_data_to_site(data):
    humidity = data["humidity"]
    temperature = data["temperature"]

    if humidity is not None:
        send_mesure_to_site(humidity, 1)
    if temperature is not None:
        send_mesure_to_site(data["temperature"], 2)

def send_mesure_to_site(value, type_id):
    try:
        payload = {
            "device": DEVICE_ID,
            "value": value,
            "type": type_id
        }
        headers = {"Content-Type": "application/json"}
        response = requests.post(SITE_URL, data=json.dumps(payload), headers=headers)
        print(f"[INFO] Données envoyées: {response.status_code}")
    except Exception as e:
        print(f"[ERREUR] Échec envoi: {e}")

def main():
    print("[INIT] Initialisation des capteurs...")
    sensors = initialize_sensors()
    
    current_interval = get_interval_from_site()
    print(f"[CONFIG] Intervalle initial : {current_interval}s")
    
    last_sent = time.time() - current_interval  # Force un premier envoi immédiat

    while True:
        # Vérifie s’il est temps d’envoyer
        now = time.time()
        if now - last_sent >= current_interval:
            data = read_sensor_data(sensors)
            print(f"[CAPTEUR] {data}")
            send_data_to_site(data)
            last_sent = now

        # Vérifie si l’intervalle a changé
        new_interval = get_interval_from_site()
        if new_interval != current_interval:
            print(f"[CONFIG] Changement d’intervalle : {current_interval} → {new_interval}s")
            current_interval = new_interval

        time.sleep(POLLING_INTERVAL)

if __name__ == "__main__":
    main()
