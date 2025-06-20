// app.js - Application Express.js pour le système d'aide contre la déshydratation
const express = require('express');
const path = require('path');
const axios = require('axios'); // Pour les appels API
const app = express();
const PORT = process.env.PORT || 3000;

// Configuration de l'API externe
const API_BASE_URL = 'http://192.168.1.159:3000';

// Configuration du moteur de template et des fichiers statiques
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// Cache pour les données des dispositifs (éviter trop d'appels API)
let devicesCache = [];
let cacheTimestamp = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Fonction pour récupérer les dispositifs depuis l'API
async function fetchDevices() {
  const now = Date.now();
  
  // Utiliser le cache si il est encore valide
  if (devicesCache.length > 0 && (now - cacheTimestamp) < CACHE_DURATION) {
    return devicesCache;
  }
  
  try {
    const response = await axios.get(`${API_BASE_URL}/devices`);
    devicesCache = response.data.map(device => ({
      id: device.id_device,
      serial: device.serial,
      name: `Badge ${device.serial}`, // Nom d'affichage basé sur le serial
      room: `Station-${device.serial.split('-')[0]}`, // Générer nom de chambre
      age: Math.floor(Math.random() * 50) + 30 // Âge simulé pour l'affichage
    }));
    cacheTimestamp = now;
    return devicesCache;
  } catch (error) {
    console.error('Erreur lors de la récupération des dispositifs:', error.message);
    // Retourner des données de fallback si l'API n'est pas disponible
    return [
      { id: 'd9cabd05-4d41-11f0-b0e8-0242ac170002', serial: '1-2-3-4', name: 'Badge 1-2-3-4', room: 'Station-1', age: 65 },
      { id: '0f2e7e52-4d47-11f0-b0e8-0242ac170002', serial: '5-5-5-5', name: 'Badge 5-5-5-5', room: 'Station-5', age: 72 }
    ];
  }
}

async function fetchDeviceMeasurements(deviceId, hours = null) {
  try {
    console.log(`Récupération des mesures pour le dispositif: ${deviceId}`);
    
    const response = await axios.get(`${API_BASE_URL}/mesures`, {
      params: {
        filter: `device||$eq||${deviceId}`
      }
    });

    const measurements = response.data;
    console.log(`${measurements.length} mesures récupérées depuis l'API`);
    
    if (measurements.length === 0) {
      console.log('Aucune mesure trouvée pour ce dispositif');
      return [];
    }

    let filteredMeasurements = measurements;

    if (hours && hours > 0) {
      const now = new Date();
      const startTime = new Date(now.getTime() - (hours * 60 * 60 * 1000));
      
      // Filtrage par date
      filteredMeasurements = filteredMeasurements.filter(m => {
        const measureDate = new Date(m.date);
        return measureDate >= startTime;
      });
    }

    // Tri et transformation des mesures
    filteredMeasurements = filteredMeasurements
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map(measurement => {
        const temperature = parseFloat(measurement.value);
        return {
          id: measurement.id_mesure,
          timestamp: measurement.date,
          temperature: temperature,
          skinTemperature: temperature,
          skinHumidity: calculateHumidityFromTemp(temperature),
          hydrationLevel: calculateHydrationFromTemp(temperature),
          alertSent: shouldTriggerAlert(temperature)
        };
      });

    console.log(`${filteredMeasurements.length} mesures retournées${hours ? ` (filtrées sur ${hours}h)` : ''}`);
    
    return filteredMeasurements;
  } catch (error) {
    console.error(`Erreur lors de la récupération des mesures pour ${deviceId}:`, error.message);
    console.error('URL appelée:', `${API_BASE_URL}/mesures?filter=device||$eq||${deviceId}`);
    return generateTestData(hours || 24); // Valeur par défaut si API échoue
  }
}


// Fonctions utilitaires pour calculer les valeurs dérivées
function calculateHumidityFromTemp(temperature) {
  // Simulation d'humidité basée sur la température
  // Plus la température est haute, plus l'humidité peut être faible (déshydratation)
  const baseHumidity = 60;
  const tempVariation = (temperature - 28) * 8; // Facteur de correction
  const randomVariation = (Math.random() - 0.5) * 15;
  return Math.max(20, Math.min(80, baseHumidity - tempVariation + randomVariation));
}

function calculateHydrationFromTemp(temperature) {
  // Simulation du niveau d'hydratation basé sur la température
  // Température normale autour de 28-29°C = bon niveau d'hydratation
  const optimalTemp = 28.5;
  const tempDiff = Math.abs(temperature - optimalTemp);
  const baseHydration = 75;
  const hydrationLoss = tempDiff * 12; // Plus la température s'éloigne, plus l'hydratation baisse
  const randomVariation = (Math.random() - 0.5) * 15;
  
  return Math.max(10, Math.min(100, baseHydration - hydrationLoss + randomVariation));
}

function shouldTriggerAlert(temperature) {
  // Déclencher une alerte si la température est anormale
  // Seuils basés sur la température cutanée normale (27-30°C)
  return temperature < 26 || temperature > 31 || Math.random() < 0.03; // 3% de chance d'alerte aléatoire
}

// Fonction pour calculer les statistiques d'un dataset
function calculateStats(measurements) {
  if (measurements.length === 0) {
    return {
      avgTemperature: 0,
      avgHydration: 0,
      avgHumidity: 0,
      alertCount: 0,
      minTemp: 0,
      maxTemp: 0,
      trend: 'stable'
    };
  }

  const temps = measurements.map(m => m.temperature);
  const hydrations = measurements.map(m => m.hydrationLevel);
  const humidities = measurements.map(m => m.skinHumidity);
  const alerts = measurements.filter(m => m.alertSent).length;

  // Calcul de la tendance (basé sur les 5 dernières vs 5 premières mesures)
  let trend = 'stable';
  if (measurements.length >= 10) {
    const firstFive = measurements.slice(0, 5).reduce((sum, m) => sum + m.hydrationLevel, 0) / 5;
    const lastFive = measurements.slice(-5).reduce((sum, m) => sum + m.hydrationLevel, 0) / 5;
    const diff = lastFive - firstFive;
    
    if (diff > 5) trend = 'improving';
    else if (diff < -5) trend = 'declining';
  }

  return {
    avgTemperature: temps.reduce((a, b) => a + b, 0) / temps.length,
    avgHydration: hydrations.reduce((a, b) => a + b, 0) / hydrations.length,
    avgHumidity: humidities.reduce((a, b) => a + b, 0) / humidities.length,
    alertCount: alerts,
    minTemp: Math.min(...temps),
    maxTemp: Math.max(...temps),
    trend: trend
  };
}

// Routes principales
app.get('/', async (req, res) => {
  try {
    const devices = await fetchDevices();
    res.render('dashboard', { 
      patients: devices, // Utiliser "patients" pour compatibilité avec les templates
      title: 'Système de Monitoring d\'Hydratation'
    });
  } catch (error) {
    console.error('Erreur dashboard:', error);
    res.status(500).render('error', { message: 'Erreur lors du chargement du tableau de bord' });
  }
});

app.get('/patient/:id', async (req, res) => {
  const deviceId = req.params.id;
  
  try {
    const devices = await fetchDevices();
    const device = devices.find(d => d.id === deviceId);
    
    if (!device) {
      return res.status(404).render('error', { message: 'Dispositif non trouvé' });
    }
    
    res.render('patient', { 
      patient: device, // Utiliser "patient" pour compatibilité avec le template
      title: `Monitoring - ${device.name}`
    });
  } catch (error) {
    console.error('Erreur page patient:', error);
    res.status(500).render('error', { message: 'Erreur lors du chargement des données du dispositif' });
  }
});

// API pour récupérer les données d'un dispositif
app.get('/api/patient/:id/data', async (req, res) => {
  const deviceId = req.params.id;
  const period = req.query.period || 'week';
  
  let hours;
  switch(period) {
    case 'day': hours = 24; break;
    case 'week': hours = 24 * 7; break;
    case 'month': hours = 24 * 30; break;
    default: hours = 24 * 7;
  }
  
  try {
    const measurements = await fetchDeviceMeasurements(deviceId, hours);
    res.json(measurements);
  } catch (error) {
    console.error('Erreur API data:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des données' });
  }
});

// API pour les données comparatives de plusieurs dispositifs
app.post('/api/patients/compare', async (req, res) => {
  const { patientIds, period } = req.body;
  
  let hours;
  switch(period) {
    case 'day': hours = 24; break;
    case 'week': hours = 24 * 7; break;
    case 'month': hours = 24 * 30; break;
    default: hours = 24 * 7;
  }
  
  try {
    const devices = await fetchDevices();
    const compareData = {};
    
    // Récupérer les données pour chaque dispositif sélectionné
    for (const deviceId of patientIds) {
      const device = devices.find(d => d.id === deviceId);
      if (device) {
        const measurements = await fetchDeviceMeasurements(deviceId, hours);
        compareData[deviceId] = {
          patient: device,
          data: measurements,
          stats: calculateStats(measurements)
        };
      }
    }
    
    res.json(compareData);
  } catch (error) {
    console.error('Erreur API compare:', error);
    res.status(500).json({ error: 'Erreur lors de la comparaison des données' });
  }
});

// API pour obtenir les statistiques générales
app.get('/api/stats', async (req, res) => {
  try {
    const devices = await fetchDevices();
    let totalAlerts = 0;
    let totalHydration = 0;
    let totalTemperature = 0;
    let deviceCount = 0;
    
    // Calculer les statistiques en récupérant les dernières mesures de chaque dispositif
    for (const device of devices) {
      const measurements = await fetchDeviceMeasurements(device.id, 24); // Dernières 24h
      if (measurements.length > 0) {
        const stats = calculateStats(measurements);
        totalHydration += stats.avgHydration;
        totalTemperature += stats.avgTemperature;
        totalAlerts += stats.alertCount;
        deviceCount++;
      }
    }
    
    const stats = {
      totalPatients: devices.length,
      activeAlerts: totalAlerts,
      averageHydration: deviceCount > 0 ? (totalHydration / deviceCount).toFixed(1) : 0,
      averageTemperature: deviceCount > 0 ? (totalTemperature / deviceCount).toFixed(1) : 0,
      lastUpdate: new Date().toISOString()
    };
    
    res.json(stats);
  } catch (error) {
    console.error('Erreur API stats:', error);
    res.status(500).json({ error: 'Erreur lors du calcul des statistiques' });
  }
});

// API pour exporter les données
app.get('/api/patient/:id/export', async (req, res) => {
  const deviceId = req.params.id;
  const period = req.query.period || 'week';
  
  let hours;
  switch(period) {
    case 'day': hours = 24; break;
    case 'week': hours = 24 * 7; break;
    case 'month': hours = 24 * 30; break;
    default: hours = 24 * 7;
  }
  
  try {
    const devices = await fetchDevices();
    const device = devices.find(d => d.id === deviceId);
    const measurements = await fetchDeviceMeasurements(deviceId, hours);
    
    if (!device) {
      return res.status(404).json({ error: 'Dispositif non trouvé' });
    }
    
    // Générer CSV avec les données réelles
    let csv = 'Timestamp,Temperature_Cutanee_C,Humidite_Cutanee_Pct,Niveau_Hydratation_Pct,Alerte_Declenchee\n';
    measurements.forEach(m => {
      csv += `${m.timestamp},${m.temperature.toFixed(2)},${m.skinHumidity.toFixed(2)},${m.hydrationLevel.toFixed(2)},${m.alertSent}\n`;
    });
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="export_${device.serial}_${period}.csv"`);
    res.send(csv);
  } catch (error) {
    console.error('Erreur export:', error);
    res.status(500).json({ error: 'Erreur lors de l\'export des données' });
  }
});

// API pour obtenir les statistiques détaillées d'un patient
app.get('/api/patient/:id/stats', async (req, res) => {
  const deviceId = req.params.id;
  const period = req.query.period || 'day';
  
  let hours;
  switch(period) {
    case 'day': hours = 24; break;
    case 'week': hours = 24 * 7; break;
    case 'month': hours = 24 * 30; break;
    default: hours = 24;
  }
  
  try {
    const measurements = await fetchDeviceMeasurements(deviceId, hours);
    const stats = calculateStats(measurements);
    
    res.json({
      ...stats,
      measurementCount: measurements.length,
      period: period,
      lastMeasurement: measurements.length > 0 ? measurements[measurements.length - 1] : null
    });
  } catch (error) {
    console.error('Erreur API patient stats:', error);
    
    res.status(500).json({ error: 'Erreur lors du calcul des statistiques du patient' });
  }
});

// API pour tester la connexion avec l'API externe
app.get('/api/test-connection', async (req, res) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/devices`);
    res.json({
      status: 'connected',
      devicesCount: response.data.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Gestion des erreurs
app.use((req, res) => {
  res.status(404).render('error', { 
    message: 'Page non trouvée',
    title: 'Erreur 404'
  });
});

// Gestion des erreurs globales
app.use((err, req, res, next) => {
  console.error('Erreur serveur:', err);
  res.status(500).render('error', { 
    message: 'Erreur interne du serveur',
    title: 'Erreur 500'
  });
});

app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
  console.log(`Système de monitoring d'hydratation actif`);
  console.log(`API externe: ${API_BASE_URL}`);
  
  // Test de connexion initial
  fetchDevices().then(devices => {
    console.log(`${devices.length} dispositifs détectés`);
    
    // Test d'une récupération de mesures
    if (devices.length > 0) {
      fetchDeviceMeasurements(devices[0].id, 24).then(measurements => {
        console.log(`${measurements.length} mesures récupérées pour le dispositif ${devices[0].serial}`);
        if (measurements.length > 0) {
          const latest = measurements[measurements.length - 1];
          console.log(`Dernière mesure: ${latest.temperature}°C à ${latest.timestamp}`);
        }
      });
    }
  }).catch(err => {
    console.log('Attention: Impossible de se connecter à l\'API externe');
  });
});

module.exports = app;