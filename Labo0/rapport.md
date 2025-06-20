---
author:
  - Tom Andrivet
  - Francesco Corvaglia
  - Aymeric Gros
title: "Rapport de conception – Système d’aide contre la déshydratation des personnes âgées"
subtitle: "Université d'été 2025"
autoSectionLabels: true
autoEqnLabels: true
eqnPrefix:
  - "éq."
  - "éqs."
chapters: true
numberSections: false
chaptersDepth: 1
sectionsDepth: 3
lang: fr
documentclass: article
papersize: A4
cref: false
pandoc-numbering:
  - category: TP
urlcolor: blue
---

\pagebreak

# Introduction et méthodologie

Ce document résume la démarche de conception et les choix techniques effectués pour créer un dispositif permettant de suivre l’hydratation des personnes âgées et de les inciter à boire plus souvent.

La démarche de création a été répartie sur 5 jours, alternant phases de réflexion, conception technique et intégration logicielle.

# Déroulé de la démarche

## Jour 1 : Exploration des idées

Une séance de brainstorming a permis d’identifier plusieurs pistes :

- **Objet connecté type gourde** : capteur intégré à un contenant.
- **Dispositif à la ceinture** : capteurs fixés à la taille.
- **Bracelet connecté** : option privilégiée pour sa discrétion et son port continu.

## Jour 2 : Cadrage du projet

La réflexion s’est centrée sur la conception d’un système **embarqué, discret, configurable à distance**, reposant sur des **capteurs cutanés** (sudation et température), associé à une **plateforme web** pour le suivi à distance par les soignants et les proches.

## Jour 3 : Rédaction du cahier des charges

Les besoins ont été formalisés :

- Détection de signes de déshydratation à partir de données physiologiques indirects.
- Rappel automatisé et intelligent.
- Visualisation des données sur une interface web.
- Respect du RGPD et des contraintes techniques (chiffrement, pseudonymisation, sécurité des accès).

## Jour 4 : Première implémentation technique

Travail en parallèle sur les éléments suivants :

- **Capteur de température** connecté à une base de données.
- Développement du **site web** de visualisation.
- **Intégration des données** via une **API** pour la communication entre matériel et plateforme.

## Jour 5 : Finalisation technique

- Intégration du **capteur d’humidité**.
- **Affichage des données** en temps réel sur la plateforme web.
- **Améliorations de l’interface** : ergonomie, affichage des graphiques, paramétrage.
- **Mise en place du lien API bidirectionnel** : le site permet désormais de **configurer les capteurs à distance** (fréquence de mesure, seuils de déclenchement, modalités de rappel).

# Objectifs fonctionnels atteints

## Fonctionnalités implémentées :

- **Mesure continue** de la température et de l’humidité de la peau.
- **Déclenchement de rappels** (son, lumière, vibration) lorsque les données indiquent un risque de déshydratation.
- **Connexion fillaire** entre le patch capteur et l’unité centrale.
- **Affichage des données** sur une plateforme web simple.
- **Paramétrage à distance** des seuils et types de rappels via l’interface web.


# Réflexion et logique produit

La conception du système s’appuie sur les principes suivants :

- **Non-intrusivité** : le dispositif doit s’intégrer facilement dans la routine de la personne âgée.
- **Automatisation** : éviter toute action manuelle de la part de l’utilisateur.
- **Accessibilité des données** : plateforme web accessible aux soignants et aux proches pour suivi et analyse.
- **Adaptabilité** : rappels configurables selon les profils patients et leurs données.
- **Sécurité** : toutes les données sont pseudonymisées et stockées conformément aux exigences du RGPD et de la LPD suisse.


# Conclusion

Le projet a permis de valider la faisabilité technique d’un système embarqué de suivi de l’hydratation en se basant sur des capteurs physiologiques non-intrusifs. Les bases techniques sont posées pour un futur prototype autonome, portable, et interconnecté. Les prochaines étapes incluraient l’amélioration de l’autonomie énergétique, l’intégration d’un design ergonomique, et des tests en situation réelle.


# Livrables

- Prototype filaire fonctionnel avec capteurs
- Interface web de visualisation et paramétrage
- Vidéo de présentation (pitch)
- Présent rapport récapitulatif des réflexions et de la démarche


# Parcours utilisateur

Le parcours utilisateur type est le suivant :

1. **Installation** : Un professionnel de santé installe un patch contenant les capteurs (température et humidité) à un endroit du corps du patient garantissant une mesure fiable. Le patient reçoit également un dispositif (bracelet ou autre) qui servira d’émetteur d’alerte.

2. **Détection** : Les capteurs mesurent les paramètres physiologiques en continu. Si les données indiquent une baisse du niveau d’hydratation, une **alerte discrète** est émise (vibration, son, lumière).

3. **Réaction** : Le patient est incité à boire de l’eau immédiatement après l’avertissement.

4. **Évaluation** : Les capteurs continuent à surveiller les données. Si les paramètres reviennent dans une plage normale, aucune nouvelle alerte n’est émise.

5. **Suivi** : Les soignants peuvent suivre l’évolution sur la plateforme web et ajuster à distance les seuils de déclenchement ou la fréquence des rappels.

6. **Périodicité du traitement** : Ce traitement est conçu pour être utilisé sur des **périodes définies** (quelques jours ou semaines), afin d’éviter une dépendance permanente au dispositif.

