// app.js - Application Express.js pour le système d'aide contre la déshydratation
const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Configuration du moteur de template et des fichiers statiques
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// Données simulées (remplacera la vraie base de données)
const generateSimulatedData = (patientId, days = 7) => {
  const data = [];
  const now = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    
    // Génération de données réalistes sur 24h
    for (let hour = 0; hour < 24; hour++) {
      const timestamp = new Date(date);
      timestamp.setHours(hour, Math.floor(Math.random() * 60));
      
      // Simulation de variations naturelles
      const baseHumidity = 45 + Math.sin(hour * Math.PI / 12) * 10; // Cycle circadien
      const baseTemperature = 36.5 + Math.sin(hour * Math.PI / 12) * 0.8;
      
      data.push({
        patientId: patientId,
        timestamp: timestamp,
        skinHumidity: Math.max(20, Math.min(80, baseHumidity + (Math.random() - 0.5) * 15)),
        skinTemperature: Math.max(35, Math.min(38, baseTemperature + (Math.random() - 0.5) * 1.5)),
        hydrationLevel: Math.max(0, Math.min(100, 70 + (Math.random() - 0.5) * 40)),
        alertSent: Math.random() < 0.1 // 10% de chance d'alerte
      });
    }
  }
  
  return data;
};

// Base de données simulée des patients
const patients = [
  { id: 1, name: 'Marie Dupont', age: 78, room: 'CH-101' },
  { id: 2, name: 'Jean Martin', age: 82, room: 'CH-102' },
  { id: 3, name: 'Claire Bernard', age: 75, room: 'CH-103' },
  { id: 4, name: 'Pierre Moreau', age: 80, room: 'CH-104' },
  { id: 5, name: 'Sylvie Roux', age: 77, room: 'CH-105' }
];

// Routes principales
app.get('/', (req, res) => {
  res.render('dashboard', { 
    patients: patients,
    title: 'Système de Monitoring d\'Hydratation'
  });
});

app.get('/patient/:id', (req, res) => {
  const patientId = parseInt(req.params.id);
  const patient = patients.find(p => p.id === patientId);
  
  if (!patient) {
    return res.status(404).render('error', { message: 'Patient non trouvé' });
  }
  
  res.render('patient', { 
    patient: patient,
    title: `Monitoring - ${patient.name}`
  });
});

// API pour récupérer les données des patients
app.get('/api/patient/:id/data', (req, res) => {
  const patientId = parseInt(req.params.id);
  const period = req.query.period || 'week'; // day, week, month
  
  let days;
  switch(period) {
    case 'day': days = 1; break;
    case 'week': days = 7; break;
    case 'month': days = 30; break;
    default: days = 7;
  }
  
  const data = generateSimulatedData(patientId, days);
  res.json(data);
});

// API pour les données comparatives de plusieurs patients
app.post('/api/patients/compare', (req, res) => {
  const { patientIds, period } = req.body;
  
  let days;
  switch(period) {
    case 'day': days = 1; break;
    case 'week': days = 7; break;
    case 'month': days = 30; break;
    default: days = 7;
  }
  
  const compareData = {};
  patientIds.forEach(id => {
    const patient = patients.find(p => p.id === parseInt(id));
    if (patient) {
      compareData[id] = {
        patient: patient,
        data: generateSimulatedData(parseInt(id), days)
      };
    }
  });
  
  res.json(compareData);
});

// API pour obtenir les statistiques générales
app.get('/api/stats', (req, res) => {
  const stats = {
    totalPatients: patients.length,
    activeAlerts: Math.floor(Math.random() * 5) + 1,
    averageHydration: 72.5,
    lastUpdate: new Date().toISOString()
  };
  
  res.json(stats);
});

// Gestion des erreurs
app.use((req, res) => {
  res.status(404).render('error', { 
    message: 'Page non trouvée',
    title: 'Erreur 404'
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
  console.log(`📊 Système de monitoring d'hydratation actif`);
});

module.exports = app;