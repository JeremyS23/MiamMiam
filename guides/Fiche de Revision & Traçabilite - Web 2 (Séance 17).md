# Fiche de Révision & Traçabilité — Web 2 (Séance 17)
**Sujet** : `useEffect`, effets de bord, Web Storage (`localStorage` / `sessionStorage`) et validation TypeScript.

---

## 🎯 Récapitulatif Global des Compétences Validées

Cet exercice permet de maîtriser les mécanismes essentiels de synchronisation entre React et le navigateur :
* **Pureté du rendu & `useEffect`** : Isoler les effets de bord (modification de `document.title`, écriture dans le stockage) en dehors du cycle de rendu JSX.
* **Nettoyage d'effets (Cleanup)** : Restaurer un état extérieur (le titre par défaut de l'onglet) lorsqu'un composant est démonté.
* **Persistance des données (Web Storage)** : Choisir le bon espace de stockage selon la durée de vie souhaitée (`localStorage` pour les préférences durables comme les favoris, `sessionStorage` pour les données temporaires d'un onglet comme un brouillon).
* **Sérialisation & Sécurité TypeScript** : Convertir des objets en JSON (`JSON.stringify` / `JSON.parse`), gérer les erreurs de syntaxe (`try/catch`) et valider les données inconnues (`unknown`) avec des **type guards**.
* **Optimisation & Contrôle de cycle de vie** : Utiliser l'initialisation paresseuse (`useState(() => ...)`) pour lire le stockage une seule fois au démarrage, et `useRef` pour bloquer un effet indésirable après une réinitialisation.

---

## 📂 Détail des Modifications Fichier par Fichier

### 1. `frontend/src/utils/storage.ts` *(Nouveau fichier)*

#### Modification A : Gestion des favoris (`loadFavorites`, `saveFavorites`)
* **Ce qui a été fait** : Création des fonctions de lecture/écriture dans le `localStorage` sous la clé préfixée `"miammiam.favorites"`, accompagnées du *type guard* `isNumberArray` et d'un bloc `try/catch`.
* **Pourquoi** : Le Web Storage ne stocke que des chaînes de caractères et peut être modifié manuellement par l'utilisateur (ex: texte invalide ou tableau de chaînes `["a", "b"]`). Préfixer la clé évite les conflits avec d'autres projets sur `localhost:5173`.
* **À retenir pour la révision** :
  * `JSON.parse()` retourne `any` et lève une exception si le texte n'est pas du JSON valide.
  * **Réflexe** : Toujours typer le retour de `JSON.parse` en `unknown`, l'entourer d'un `try/catch`, et vérifier sa structure avec un *type guard* (`value is Type`).

#### Modification B : Gestion du brouillon (`loadRecipeDraft`, `saveRecipeDraft`, `clearRecipeDraft` + types)
* **Ce qui a été fait** : Création des fonctions de manipulation du brouillon dans le `sessionStorage` (`"miammiam.recipeDraft"`), exportation de l'interface `RecipeFormData` et validation via `isRecipeDraft`.
* **Pourquoi** : 
  * `sessionStorage` est isolé à l'onglet actif et s'efface à sa fermeture, ce qui est idéal pour un brouillon de formulaire.
  * Exporter `RecipeFormData` depuis `storage.ts` permet de partager le type exact avec `RecipeForm.tsx` et d'éviter les transtypages forcés (`as`) risqués en TypeScript.
* **À retenir pour la révision** :
  * **`localStorage`** = persistant après fermeture du navigateur + partagé entre tous les onglets de la même origine.
  * **`sessionStorage`** = conservé au rechargement (F5), mais détruit à la fermeture de l'onglet + propre à chaque onglet.

---

### 2. `frontend/src/App.tsx` *(Modifié)*

#### Modification A : Initialisation paresseuse et persistance des favoris
* **Ce qui a été fait** : Remplacement de `useState<number[]>([])` par `useState<number[]>(() => loadFavorites())` et ajout d'un `useEffect` appelant `saveFavorites(favorites)` à chaque changement de `favorites`.
* **Pourquoi** : Lire le stockage au démarrage restaure les favoris après un rechargement. Le `useEffect` garantit que toute modification de l'état `favorites` est automatiquement synchronisée avec le navigateur.
* **À retenir pour la révision** :
  * **Erreur classique** : Écrire `useState(loadFavorites())` sans fonction fléchée. Sans la fonction, `loadFavorites()` est réexécuté à *chaque* rendu du composant (même si React ignore le résultat après le 1er rendu), ce qui ralentit l'application.
  * Ne jamais oublier `[favorites]` dans le tableau de dépendances du `useEffect`.

#### Modification B : Titre de l'onglet par défaut
* **Ce qui a été fait** : Ajout d'un `useEffect(() => { document.title = "MiamMiam"; }, [])`.
* **Pourquoi** : Fixe le titre global de l'application dès son montage initial.
* **À retenir pour la révision** : Un tableau de dépendances vide `[]` indique à React d'exécuter l'effet **uniquement après le premier rendu** (apparition du composant).

---

### 3. `frontend/src/components/RecipeDetail.tsx` *(Modifié)*

#### Modification : Titre dynamique de l'onglet avec fonction de nettoyage
* **Ce qui a été fait** : Ajout d'un `useEffect` qui modifie `document.title` en `${recipe.title} - MiamMiam` lorsque `recipe.title` change, avec un `return () => { document.title = "MiamMiam"; }`.
* **Pourquoi** : Modifier `document.title` directement dans le corps du composant violerait la règle de pureté de React. La fonction de retour (*cleanup*) remet le titre par défaut dès que l'utilisateur quitte la page de détail.
* **À retenir pour la révision** :
  * La fonction retournée par `useEffect` s'exécute au **démontage** du composant (ou avant la réexécution de l'effet).
  * **Erreur classique** : Oublier le nettoyage ou la dépendance `[recipe.title]`, ce qui laisserait l'ancien titre de recette affiché sur l'accueil.

---

### 4. `frontend/src/components/RecipeForm.tsx` *(Modifié)*

#### Modification A : Restauration et sauvegarde automatique du brouillon
* **Ce qui a été fait** : Appel de `loadRecipeDraft()` pour initialiser les états `form`, `ingredients` et `steps` (via l'opérateur `??`), et ajout d'un `useEffect` déclenchant `saveRecipeDraft` dès que l'un des trois états change.
* **Pourquoi** : Permet de récupérer une saisie en cours en cas de rechargement accidentel (F5) de la page.
* **À retenir pour la révision** :
  * L'opérateur de coalescence des nulles (`??`) permet de basculer proprement sur la valeur par défaut (`defaultForm` ou `[]`) uniquement si `loadRecipeDraft()` renvoie `null` ou `undefined`.
  * Un même `useEffect` peut surveiller plusieurs états simultanément : `[form, ingredients, steps]`.

#### Modification B : Suppression du brouillon et verrouillage via `useRef`
* **Ce qui a été fait** : Ajout de `clearRecipeDraft()` lors de la soumission valide (`handleSubmit`) et création du bouton « Effacer le brouillon » (`handleClearDraft`). Ajout d'un verrou `isSubmittingRef = useRef(false)` pour bloquer le `useEffect` juste après le nettoyage.
* **Pourquoi** : Lorsqu'on vide le formulaire (`setForm(defaultForm)`), React déclenche un nouveau rendu, ce qui relance le `useEffect` et réécrit immédiatement un brouillon vide dans le `sessionStorage`. `isSubmittingRef` empêche cette réécriture.
* **À retenir pour la révision** :
  * **`useRef` vs `useState`** : Modifier `ref.current` est synchrone et **ne déclenche pas de re-render**. C'est l'outil idéal pour stocker un drapeau technique (flag) destiné à contrôler un `useEffect` sans impacter l'interface visuelle.
