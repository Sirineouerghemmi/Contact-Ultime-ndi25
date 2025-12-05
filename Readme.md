# Contact Ultime – Formulaire d’Expérience Interactive

## 🎯 Objectif du Projet

Le projet **Contact Ultime** vise à transformer un simple formulaire de contact en une **expérience interactive complète**, combinant mini-jeu et révélations finales.  
L’objectif principal est de créer un parcours utilisateur mémorable, engageant et techniquement abouti, tout en respectant les exigences fonctionnelles d’un formulaire classique.

---

## 🧩 Fonctionnalités

### 1. Formulaire de contact complet
Les champs requis incluent :
- Nom  
- Email  
- Village/Équipe  
- Message  

Le formulaire intègre une validation standard ainsi qu’une interface visuelle thématisée "univers Gaulois".

### 2. Phase de Teasing
Une étape intermédiaire destinée à :
- créer une tension narrative,  
- temporiser avant l’affichage du résultat,  
- offrir une expérience plus immersive.

### 3. Mini-jeu intégré : Snake personnalisé
Le projet inclut une version modifiée du classique **Snake**, adaptée au thème :
- le joueur contrôle un serpent Gaulois,
- la nourriture est remplacée par des boules Romains,
- un timer et un compteur d’ennemis vaincus déterminent la progression.

Cette étape renforce l'interactivité et ajoute une dimension ludique.

### 4. Phase de Résultat
Après le jeu, l’utilisateur accède à une phase finale :
- affichage du résultat stylisé,
- animation visuelle (confettis),
- message dynamique,
- bouton de retour.

---

## 🏗️ Structure du Projet

projet-contact-ultime/
│
├── index.html # Page principale, phases du parcours
├── style.css # Styles graphiques, animations, thème Gaulois
├── script.js # Logique des transitions, teasing, 
├── snake-game.js # Implémentation du mini-jeu
├── api
├────  check-winner.js
├──── submit-form.js

## 🧰 Technologies Utilisées
Le choix de la stack est volontairement flexible ("Open Bar").  
Ce prototype fonctionne principalement avec :

- **HTML / CSS / JavaScript**
- API optionnelles :
  - `/api/check-winner`
  - `/api/submit-form`
  - `/api/stats`

  
## 💡 Principes et Intentions

Le projet répond à plusieurs objectifs :

1. **Créer une expérience immersive** au-delà d’un simple formulaire web.  
2. **Introduire une phase ludique** pour réduire l’attente et rendre le parcours plus agréable.  
3. **Proposer un univers thématique identifiable**, inspiré de la culture Gauloise et des bandes dessinées.  
4. **Tester l’utilisateur** via une mini-épreuve avant de délivrer le résultat final.


## 📝 Inspirations

- Univers graphique et humoristique inspiré de **Astérix & Obélix**.  
- Mécanique rétro du **Snake Game**.  
- Narration et teasing inspirés des **jeux vidéo** (cinématiques, transitions de phases).


## ✔️ Conclusion

Contact Ultime propose un mélange équilibré entre fonctionnalité, design et interactivité.  
Ce projet démontre la capacité à transformer une tâche simple en **expérience utilisateur enrichie**, grâce à une approche créative et une architecture front-end claire.