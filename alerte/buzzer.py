import RPi.GPIO as GPIO
import time

BUZZER_PIN = 18  # GPIO 18 supporte le PWM hardware

GPIO.setmode(GPIO.BCM)
GPIO.setup(BUZZER_PIN, GPIO.OUT)

# Initialisation du PWM
pwm = GPIO.PWM(BUZZER_PIN, 440)
pwm.start(0)

# Dictionnaire de fréquences (notes principales)
notes = {
    'C4': 261, 'D4': 294, 'E4': 329, 'F4': 349,
    'G4': 391, 'A4': 440, 'B4': 493,
    'C5': 523, 'D5': 587, 'E5': 659, 'F5': 698, 'G5': 783,
    'REST': 0
}

# Mélodie fidèle à l'intro du thème principal de Mario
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

# Ajout éventuel de la note A#4 (non présente dans ton dict de base)
notes['A#4'] = 466

def play_note(note, duration):
    freq = notes.get(note, 0)
    if freq == 0:
        pwm.ChangeDutyCycle(0)
    else:
        pwm.ChangeFrequency(freq)
        pwm.ChangeDutyCycle(50)
    time.sleep(duration)
    pwm.ChangeDutyCycle(0)

def play_music():
    try:
        print("Lecture de la mélodie de Mario...")
        for note, duration in melody:
            play_note(note, duration)
            time.sleep(0.05)
    finally:
        pwm.stop()
        GPIO.cleanup()
        print("Fin de la musique")
