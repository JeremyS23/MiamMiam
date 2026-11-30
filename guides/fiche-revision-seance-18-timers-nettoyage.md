# Fiche de Révision et de Traçabilité – Séance 18 : Timers et Nettoyage

## Récapitulatif Global

Cet exercice valide la maîtrise des concepts suivants pour l'examen et la pratique professionnelle :

* **Gestion des timers :** `setTimeout` (exécution unique différée) et `setInterval` (exécution répétée).
* **Nettoyage des effets de bord :** Utilisation systématique de la fonction de retour (*cleanup*) dans `useEffect` pour annuler les timers (`clearTimeout` / `clearInterval`) et éviter les fuites de mémoire ou les comportements erratiques (fuites de state sur des composants démontés).
* **Problème des valeurs périmées (*Stale Closures*) :** Utilisation des mises à jour fonctionnelles (`prev => prev - 1`) dans les setters de state à l'intérieur des callbacks de timers.
* **Pattern Debounce :** Dissociation entre la valeur saisie immédiatement et la valeur utilisée pour le traitement, afin d'optimiser les performances.
* **État dérivé :** Affichage conditionnel basé sur la comparaison de deux variables existantes sans créer de nouveau state.

---

## 1. Fichier : `frontend/src/pages/HomePage.tsx`

### Modification A : Ajout de l'état `debouncedQuery`

* **Ce qui a été fait :** Ajout d'un state local `const [debouncedQuery, setDebouncedQuery] = useState(query);`.
* **Pourquoi :** Pour dissocier la valeur tapée immédiatement par l'utilisateur (`query`, liée à l'URL) de la valeur qui déclenche effectivement le filtrage lourd.
* **À retenir pour la révision :** Le pattern « Debounce » nécessite toujours deux variables : une source de vérité immédiate et une valeur différée. Ne jamais utiliser le même state pour les deux.

### Modification B : Ajout du `useEffect` avec `setTimeout` et `clearTimeout`

* **Ce qui a été fait :** Création d'un effet qui lance un `setTimeout` de 300 ms pour mettre à jour `debouncedQuery`, et retourne une fonction de nettoyage appelant `clearTimeout(timeoutId)`.
* **Pourquoi :** Pour retarder l'action de filtrage et annuler le timer précédent à chaque nouvelle frappe. Sans le nettoyage, chaque frappe créerait un nouveau timer qui s'exécuterait quand même, provoquant des mises à jour multiples et inutiles.
* **À retenir pour la révision :** **Règle d'or :** Tout timer démarré dans un `useEffect` doit être impérativement nettoyé dans la fonction de retour. C'est la seule façon d'annuler un timer lors d'un nouveau rendu ou du démontage du composant.

### Modification C : Modification de la logique de filtrage

* **Ce qui a été fait :** Remplacement de `query.toLowerCase()` par `debouncedQuery.toLowerCase()` dans la condition `matchesSearch`.
* **Pourquoi :** Pour que le tableau `filteredRecipes` ne se mette à jour qu'après l'expiration du délai de 300 ms, et non à chaque frappe.
* **À retenir pour la révision :** La source de vérité pour l'affichage (la liste) doit toujours pointer vers la variable différée, tandis que l'input contrôlé pointe vers la variable immédiate.

### Modification D : Ajout de l'indicateur visuel « Recherche… »

* **Ce qui a été fait :** Ajout d'un rendu conditionnel `{query !== debouncedQuery && <Typography>Recherche…</Typography>}`.
* **Pourquoi :** Pour informer l'utilisateur qu'une action est en cours d'attente, sans avoir besoin de créer un troisième state `isLoading`.
* **À retenir pour la révision :** **État dérivé.** Si une information peut être calculée ou déduite de states existants (ici, l'inégalité entre deux variables), ne créez pas de nouveau `useState`. Cela évite les incohérences de synchronisation.

---

## 2. Fichier : `frontend/src/components/RecipeDetail.tsx`

### Modification A : Ajout des states `timeLeft` et `isRunning`

* **Ce qui a été fait :** Ajout de `const [timeLeft, setTimeLeft] = useState(recipe.cookTime * 60);` et `const [isRunning, setIsRunning] = useState(false);`.
* **Pourquoi :** Pour stocker la durée restante en secondes (conversion minutes → secondes nécessaire pour un décompte précis) et l'état de marche/arrêt du minuteur.
* **À retenir pour la révision :** Toujours normaliser les unités de temps en millisecondes ou en secondes dans le state pour simplifier les calculs de décompte. Le formatage (`MM:SS`) ne doit se faire qu'au moment de l'affichage (rendu).

### Modification B : Ajout du `useEffect` avec `setInterval` et `clearInterval`

* **Ce qui a été fait :** Création d'un effet qui vérifie `if (!isRunning || timeLeft === 0) return;`, lance un `setInterval` décrémentant `timeLeft` via `setTimeLeft((prev) => prev - 1)`, et nettoie avec `clearInterval`. Le tableau de dépendances est `[isRunning, timeLeft]`.
* **Pourquoi :** La garde `timeLeft === 0` empêche le minuteur de passer en négatif. La mise à jour fonctionnelle `(prev) => prev - 1` est obligatoire pour éviter le piège de la « valeur périmée » (*stale closure*), car le callback de l'intervalle capture la valeur de `timeLeft` au moment de sa création. La dépendance `timeLeft` force la réévaluation de l'effet pour s'arrêter proprement quand il atteint 0.
* **À retenir pour la révision :** **Piège classique :** utiliser `setTimeLeft(timeLeft - 1)` dans un `setInterval` avec un tableau de dépendances vide `[]` figera la valeur à l'infini. Utiliser toujours la forme fonctionnelle `prev => prev - 1` pour les mises à jour basées sur l'état précédent dans un timer.

### Modification C : Ajout de la fonction utilitaire `formatTime` et des boutons de contrôle

* **Ce qui a été fait :** Création d'une fonction pure `formatTime` pour convertir les secondes en `MM:SS`, et ajout des boutons « Démarrer/Pause » et « Réinitialiser ». Le bouton « Réinitialiser » appelle `setIsRunning(false)` puis `setTimeLeft(recipe.cookTime * 60)`.
* **Pourquoi :** Pour offrir une UX lisible et un contrôle complet à l'utilisateur. La réinitialisation doit impérativement arrêter le minuteur avant de remettre la valeur initiale, sinon un minuteur en cours de route redémarrerait immédiatement.
* **À retenir pour la révision :** Lors d'une action de « Reset » sur un timer, l'ordre des instructions compte : il faut toujours annuler l'état « en cours d'exécution » (`isRunning = false`) avant ou en même temps que la réinitialisation de la valeur, pour éviter un redémarrage intempestif lié aux effets de bord.

---

## Réflexes à adopter systématiquement (Checklist Examen)

- [ ] Ai-je ajouté un `clearTimeout` / `clearInterval` dans le `return` de mon `useEffect` ?
- [ ] Mon tableau de dépendances `[]` inclut-il toutes les variables utilisées dans l'effet (notamment l'ID du timer ou l'état d'arrêt) ?
- [ ] Est-ce que je mets à jour mon state basé sur un timer en utilisant la forme fonctionnelle `setX(prev => ...)` ?
- [ ] Ai-je évité de créer un state pour une information qui peut être déduite mathématiquement ou logiquement d'autres states ?
