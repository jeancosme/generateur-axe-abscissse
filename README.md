# 🔢 Générateur d'Axe Gradué - Interface Web

Une interface web moderne pour générer des axes gradués personnalisés, basée sur votre code LaTeX original.

## ✨ Fonctionnalités

- **Interface intuitive** : Formulaire simple pour configurer tous les paramètres
- **Aperçu en temps réel** : Visualisation immédiate des modifications
- **Personnalisation complète** :
  - Valeurs minimale et maximale
  - Pas principal et secondaire
  - Couleurs personnalisables
  - Options d'affichage (étiquettes, flèches)
  - Longueur d'axe ajustable
- **Export** : Téléchargement en format PNG
- **Exemples prédéfinis** : Templates pour commencer rapidement
- **Responsive** : Compatible mobile et desktop
- **Validation** : Vérification automatique des paramètres

## 🚀 Utilisation

1. Ouvrez `index.html` dans votre navigateur
2. Configurez les paramètres dans le panneau de gauche :
   - **Valeur minimale/maximale** : Définit l'étendue de l'axe
   - **Pas principal** : Espacement des graduations principales (avec étiquettes)
   - **Pas secondaire** : Espacement des graduations secondaires
   - **Longueur** : Longueur de l'axe en pixels
3. L'aperçu se met à jour automatiquement
4. Utilisez les exemples rapides pour des configurations courantes
5. Téléchargez votre axe au format PNG

## 📁 Fichiers

- `index.html` - Interface utilisateur principale
- `script.js` - Logique de génération des axes
- `styles.css` - Styles et mise en forme
- `axe_gradué.tex` - Code LaTeX original (référence)

## 🎯 Exemples d'usage

### Exemple 1 : Nombres entiers simples
- Min: 0, Max: 10
- Pas principal: 1, Pas secondaire: 0.5

### Exemple 2 : Nombres relatifs
- Min: -5, Max: 5  
- Pas principal: 1, Pas secondaire: 0.25

### Exemple 3 : Grandes valeurs
- Min: 0, Max: 100
- Pas principal: 10, Pas secondaire: 5

### Exemple 4 : Axe asymétrique
- Min: -10, Max: 20
- Pas principal: 5, Pas secondaire: 1

## 🔧 Personnalisation avancée

Le code JavaScript est modulaire et peut être étendu pour :
- Ajouter de nouveaux formats d'export (SVG, PDF)
- Implémenter des graduations logarithmiques
- Ajouter des annotations personnalisées
- Créer des axes multiples ou perpendiculaires

## 🌐 Compatibilité

- ✅ Chrome/Edge (recommandé)
- ✅ Firefox
- ✅ Safari
- ✅ Appareils mobiles (iOS/Android)

## 💡 Avantages par rapport au LaTeX

1. **Rapidité** : Génération instantanée sans compilation
2. **Interactivité** : Modifications en temps réel
3. **Accessibilité** : Aucune installation requise
4. **Partage facile** : Export direct en image
5. **Interface moderne** : Plus convivial pour les non-initiés LaTeX

## 🚀 Déploiement

Pour mettre en ligne :

1. **GitHub Pages** (gratuit) :
   ```bash
   # Activez GitHub Pages dans les paramètres du repo
   # L'interface sera accessible à https://username.github.io/repo-name
   ```

2. **Netlify** (gratuit) :
   - Glissez-déposez le dossier sur netlify.app
   - Ou connectez votre repo GitHub

3. **Serveur local** :
   ```bash
   # Python
   python -m http.server 8000
   
   # Node.js
   npx serve .
   ```

## 📚 Structure du code

```
AxisGenerator (classe principale)
├── setupEventListeners() - Gestion des événements
├── getParameters() - Récupération des paramètres
├── validateParameters() - Validation des entrées
├── drawAxis() - Dessin de l'axe principal
├── drawGraduations() - Dessin des graduations
├── updateInfo() - Mise à jour des informations
└── downloadImage() - Export PNG
```

## 🎨 Personnalisation des styles

Modifiez `styles.css` pour :
- Changer les couleurs du thème
- Ajuster la disposition responsive
- Personnaliser les animations
- Adapter le design à votre charte graphique

## 🤝 Contribution

N'hésitez pas à :
- Signaler des bugs
- Proposer des améliorations
- Ajouter de nouvelles fonctionnalités
- Améliorer la documentation

---

**Basé sur le générateur LaTeX original** - Maintenant accessible à tous via une interface web moderne ! 🎉