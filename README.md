# Système d'aide contre la déshydratation des personnes âgées

Prototype réalisé en **5 jours** pendant l'**Université d'été 2025** de l'HEPIA. Des capteurs cutanés
(température et humidité de la peau) mesurent en continu des signes indirects de déshydratation. Si le risque
augmente, le dispositif **rappelle au patient de boire** (son, lumière, vibration), et les soignants suivent les
mesures et **règlent les seuils à distance** depuis une plateforme web.

📄 **[Rapport de conception (PDF)](rapport/Rapport.pdf)**

## Architecture

```mermaid
flowchart LR
    subgraph Patient["Côté patient"]
        T["Capteur BMP280<br/>(température)"] -- I2C --> RPI
        H["Capteur YL-69<br/>(humidité)"] -- analogique --> LPC["LPC1769<br/>ADC, esclave I2C"]
        LPC -- I2C --> RPI["Raspberry Pi<br/>app Python"]
        RPI --> A["Alertes<br/>buzzer, LED, vibreur (simulé)"]
    end
    RPI -- "POST /mesures<br/>GET /config" --> API["API REST<br/>NestJS + TypeORM"]
    API --> DB[("MySQL<br/>(Docker)")]
    WEB["Site web soignants<br/>Express + EJS"] -- "GET /devices, /mesures<br/>/config" --> API
```

- **Raspberry Pi** (Python) : il lit la température (BMP280 en I2C) et l'humidité, calcule un score d'hydratation
  estimé, envoie les mesures à l'API et déclenche les alertes selon la configuration reçue (type d'alerte, seuil,
  fréquence de mesure).
- **LPC1769** (C) : le Raspberry Pi n'a pas de convertisseur analogique, donc le LPC lit le capteur d'humidité
  YL-69 avec son ADC et transmet la valeur en tant qu'**esclave I2C**.
- **API REST** (NestJS, TypeORM, MySQL) : elle gère les dispositifs, les mesures et les types de mesure, plus une
  route de configuration lue par le Raspberry Pi.
- **Site web** (Express, EJS) : un tableau de bord des patients, avec l'historique des mesures et la configuration
  des alertes à distance.

### Modèle de données

![Modèle de données](database/mcd.png)

## Lancement

```bash
# Base de données MySQL + phpMyAdmin (http://localhost:8080)
docker compose up -d

# API (port 3000)
cd api && yarn install && yarn start

# Site web
cd web && npm install && npm start
```

Côté matériel, le firmware du LPC1769 est un projet MCUXpresso (`ADC/`), et l'application du Raspberry Pi se lance
avec `python3 Prog/app.py` (dépendances : `bmp280`, `smbus2`, `RPi.GPIO`, `requests`).

> L'adresse de l'API (`192.168.1.159`) est écrite en dur dans `Prog/app.py`, `web/app.js` et `web/views/patient.ejs`, et les identifiants
> MySQL de `docker-compose.yml` sont des valeurs de développement local. Pensez à les adapter.

## Structure

| Dossier | Contenu |
|---|---|
| `Prog/` | Application du Raspberry Pi : lecture des capteurs, envoi à l'API, alertes |
| `Capteurs/` | Scripts de test des capteurs (BMP280, AM2320, YL-69) |
| `alerte/` | Test du buzzer |
| `ADC/` | Firmware LPC1769 : lecture ADC et esclave I2C |
| `api/` | API REST NestJS |
| `web/` | Site web pour les soignants |
| `database/` | Modèle de données |
| `rapport/` | Rapport de conception (sources et PDF) |

## Limites du prototype

Le prototype est filaire et le score d'hydratation est une heuristique simple basée sur la température et
l'humidité de la peau, pas un modèle validé médicalement. Les pistes pour la suite, détaillées dans le rapport :
un dispositif portable et autonome, une meilleure autonomie énergétique et des tests en situation réelle.

## Auteurs

Université d'été 2025, HEPIA (HES-SO Genève).

| Auteur | Partie principale |
|---|---|
| **Tom Andrivet** | API NestJS et base de données, firmware ADC/I2C du LPC1769 |
| **Aymeric Gros** | Site web (tableau de bord, suivi patient, configuration) |
| **Francesco Corvaglia** | Raspberry Pi : intégration des capteurs, application Python (mesures, configuration, alertes) |
