#!/usr/bin/env python3

import time
import json
import random
import requests
import RPi.GPIO as GPIO
from smbus2 import SMBus
from bmp280 import BMP280

# === CONFIGURATION ===
SITE_URL = "http://192.168.1.159:3000/mesures"
CONFIG_URL = "http://192.168.1.159:3000/config"
DEVICE_ID = "d9cabd05-4d41-11f0-b0e8-0242ac170002"
DEFAULT_INTERVAL = 1  # secondes
POLLING_INTERVAL = 1  # secondes
SLAVE_ADDRESS = 0x20

# === GPIO SETUP ===
BUZZER_PIN = 18
LED_PIN = 23
VIBRATOR_PIN = 24  # même si simulé

GPIO.setmode(GPIO.BCM)
GPIO.setup(BUZZER_PIN, GPIO.OUT)
GPIO.setup(LED_PIN, GPIO.OUT)
GPIO.setup(VIBRATOR_PIN, GPIO.OUT)

buzzer_pwm = GPIO.PWM(BUZZER_PIN, 440)

# État de la config actuelle
current_config = {
    "typeAlert_sound": False,
    "typeAlert_vibration": False,
    "typeAlert_light": False,
    "seuil_hydratation": 100
}

notes = {
    'A#4': 466, 'C4': 261, 'D4': 294, 'E4': 329, 'F4': 349,
    'G4': 391, 'A4': 440, 'B4': 493,
    'C5': 523, 'D5': 587, 'E5': 659, 'F5': 698, 'G5': 783,
    'REST': 0
}

melody = [
    ('E5', 0.15), ('E5', 0.15), ('REST', 0.15),
    ('E5', 0.15), ('REST', 0.15),
    ('C5', 0.15), ('E5', 0.15), ('G5', 0.3), ('REST', 0.3),
    ('G4', 0.3), ('REST', 0.3),
    
    ('C5', 0.15), ('REST', 0.15),
    ('G4', 0.15), ('REST', 0.15),
    ('E4', 0.15), ('REST', 0.15),
    
    ('A4', 0.15), ('B4', 0.15), ('A#4', 0.15), ('A4', 0.15),
    ('G4', 0.1), ('E5', 0.15), ('G5', 0.15), ('A5', 0.3), ('F5', 0.15), ('G5', 0.15),
    ('E5', 0.3), ('C5', 0.15), ('D5', 0.15), ('B4', 0.3)
]

def play_note(note, duration):
    freq = notes.get(note, 0)
    if freq == 0:
        buzzer_pwm.ChangeDutyCycle(0)
    else:
        buzzer_pwm.ChangeFrequency(freq)
        buzzer_pwm.ChangeDutyCycle(50)
    time.sleep(duration)
    buzzer_pwm.ChangeDutyCycle(0)

def play_music():
    try:
        buzzer_pwm.start(0)
        print("Lecture de la mélodie de Mario...")
        for note, duration in melody:
            play_note(note, duration)
            time.sleep(0.05)
    finally:
        buzzer_pwm.stop()
        print("Fin de la musique")

def adc_read(bus):
    raw = bus.read_i2c_block_data(SLAVE_ADDRESS, 0x01, 2)
    value = (raw[0] << 8) | raw[1]
    return value

def initialize_sensors():
    bus = SMBus(1)
    bmp280 = BMP280(i2c_dev=bus, i2c_addr=0x77)
    adc = bus
    return {"bmp280": bmp280, "adc": adc}

def get_config_from_site():
    global current_config
    try:
        response = requests.get(CONFIG_URL)
        if response.status_code == 200:
            data = response.json()
            for key, new_value in data.items():
                old_value = current_config.get(key)
                if old_value != new_value:
                    print(f"[CONFIG] Changement détecté : {key} : {old_value} → {new_value}")
                    current_config[key] = new_value
            mesureFreq = data.get("mesureFreq", DEFAULT_INTERVAL)
            return mesureFreq if mesureFreq else DEFAULT_INTERVAL
    except Exception as e:
        print(f"[WARN] Erreur récupération config: {e}")
    return DEFAULT_INTERVAL

def read_sensor_data(sensors):
    bmp280 = sensors["bmp280"]
    adc_bus = sensors["adc"]
    temperature = bmp280.get_temperature()
    humidity = adc_read(adc_bus)
    humidity = max(0, humidity) / 4095 * 100
    return {"temperature": round(temperature, 2), "humidity": round(humidity, 2)}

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

def send_data_to_site(data):
    send_mesure_to_site(data["humidity"], 1)
    send_mesure_to_site(data["temperature"], 2)

def calculate_hydration_from_temp_and_humidity(temperature, humidity):
    optimal_temp = 28.5
    optimal_humidity = 65

    temp_diff = abs(temperature - optimal_temp)
    humidity_diff = abs(humidity - optimal_humidity)

    hydration_score = 80
    hydration_score -= temp_diff * 8
    hydration_score -= humidity_diff * 0.5

    if temp_diff < 1 and humidity_diff < 10:
        hydration_score += 15

    hydration_score += (random.random() - 0.5) * 10

    return max(10, min(100, hydration_score))

def trigger_alerts():
    if current_config["typeAlert_sound"]:
        play_music()
    if current_config["typeAlert_light"]:
        GPIO.output(LED_PIN, GPIO.HIGH)
    if current_config["typeAlert_vibration"]:
        GPIO.output(VIBRATOR_PIN, GPIO.HIGH)
    time.sleep(0.3)
    GPIO.output(LED_PIN, GPIO.LOW)
    GPIO.output(VIBRATOR_PIN, GPIO.LOW)

def main():
    print("[INIT] Initialisation des capteurs...")
    sensors = initialize_sensors()
    current_interval = get_config_from_site()
    print(f"[CONFIG] Intervalle initial : {current_interval}s")

    last_sent = time.time() - current_interval

    while True:
        now = time.time()
        if now - last_sent >= current_interval:
            data = read_sensor_data(sensors)
            print(f"[CAPTEUR] Température: {data['temperature']}°C | Humidité: {data['humidity']}%")
            send_data_to_site(data)
            last_sent = now

            hydration = calculate_hydration_from_temp_and_humidity(
                data["temperature"], data["humidity"]
            )
            print(f"[INFO] Score d’hydratation : {hydration:.2f}")

            if hydration < current_config.get("seuil_hydratation", 100):
                print(f"[ALERTE] Score {hydration:.2f} < seuil ({current_config['seuil_hydratation']}) → Alerte déclenchée")
                trigger_alerts()

        new_interval = get_config_from_site()
        if new_interval != current_interval:
            print(f"[CONFIG] Changement d’intervalle : {current_interval} → {new_interval}s")
            current_interval = new_interval

        time.sleep(POLLING_INTERVAL)

if __name__ == "__main__":
    try:
        main()
    finally:
        buzzer_pwm.stop()
        GPIO.cleanup()
