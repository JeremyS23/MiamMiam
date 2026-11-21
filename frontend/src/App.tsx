// Gère l'état global de l'application (recettes, favoris, filtres) et gère le routage vers les différentes pages.

// Importation du composant de mise en page globale
import PageLayout from "./components/PageLayout";
// Importation de l'image d'accueil depuis src/assets/
import logo from "./assets/MiamMiam.png";

// Données de démonstration des recettes initiales (sous un autre nom pour éviter un conflit)
import { recipes as initialRecipes } from "./data/recipes";

// Composants de style et de mise en page de Material-UI
import { createTheme, CssBaseline, ThemeProvider, Box, Typography } from "@mui/material";

// Importation du hook useState de React pour gérer l'état local des composants
// S17 : Ajout de useEffect pour les effets de bord
import { useState, useEffect } from "react";

// Importation des types TypeScript pour les recettes et les nouvelles recettes
import type { NewRecipe, Recipe } from "./models/recipe";

// Importation des composants de routage depuis "react-router" et du composant de détail de recette
import { BrowserRouter, Route, Routes } from "react-router";
import HomePage from "./pages/HomePage";
import AddRecipePage from "./pages/AddRecipePage";
import RecipeDetailPage from "./pages/RecipeDetailPage";
import NotFoundPage from "./pages/NotFoundPage";

// S17 Consigne 2, 3 : Import des utilitaires de stockage
import { loadFavorites, saveFavorites } from "./utils/storage";

// Configuration du thème avec la couleur principale
const theme = createTheme({
	palette: {
		primary: { main: "#e65100" }, // Orange MiamMiam
	},
});

// Composant racine de l'application
const App = () => {
	// SECTION FAVORIS

	// État booléen indiquant si l'on filtre pour n'afficher que les favoris
	const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

	// État stockant les identifiants numériques des recettes favorites
	// S17 Consigne 3 : Initialisation paresseuse pour ne lire le stockage qu'une seule fois au montage
	const [favorites, setFavorites] = useState<number[]>(() => loadFavorites());

	// Création de la fonction toggleFavorite qui gère l'ajout ou le retrait d'une recette des favoris
	const toggleFavorite = (recipeId: number) => {
		setFavorites(
			(prevFavorites) =>
				prevFavorites.includes(recipeId)
					? prevFavorites.filter((id) => id !== recipeId) // Si déjà favori, on le retire
					: [...prevFavorites, recipeId], // Sinon, on l'ajoute
		);
	};

	// S17 Consigne 3 : Synchronisation de l'état React avec le système extérieur (localStorage) à chaque changement
	useEffect(() => {
		saveFavorites(favorites);
	}, [favorites]);

	// S17 Consigne 1 : Définition du titre par défaut pour les pages autres que le détail
	useEffect(() => {
		document.title = "MiamMiam";
	}, []); // Tableau vide = exécuté uniquement au premier rendu

	// SECTION RECIPES
	// Déclaration de l'état des recettes initialisé avec les données de base
	const [recipes, setRecipes] = useState<Recipe[]>(initialRecipes);

	// S16 Consigne 4 : addRecipe retourne maintenant l'ID créé (number) pour permettre la redirection
	const addRecipe = (newRecipe: NewRecipe): number => {
		const newId = Date.now();
		const recipe: Recipe = { ...newRecipe, id: newId, authorId: 1 };
		setRecipes((prev) => [...prev, recipe]);
		return newId;
	};

	// Fonction pour supprimer une recette du tableau d'état selon son idnetifiant
	const deleteRecipe = (id: number) => {
		// Filtrer le tableau pour exclure la recette dont l'id correspond
		setRecipes((prev) => prev.filter((recipe) => recipe.id !== id));
	};	

	// S16 Consigne 6 (Optionnel) : Suppression des useState locaux, la gestion est déplacée dans HomePage via useSearchParams

	// On passe le tableau complet 'recipes' à HomePage, qui se charge de le filtrer selon l'URL
	return (
		<ThemeProvider theme={theme}>
			<CssBaseline />

			{/* Activation du routage côté client englobant toute l'application */}
			<BrowserRouter>
				
				{/* Affichage de l'image d'accueil importée depuis src/assets/ */}
				<img src={logo} alt="MiamMiam Accueil" style={{ width: "100%", maxHeight: "300px", objectFit: "cover" }} />
				
				{/* Configuration des routes principales de l'application avec un PageLayout partagé */}
				<Routes>
					<Route path="/" element={<PageLayout favoriteCount={favorites.length} />}>
						<Route
							index
							element={
								<HomePage
									recipes={recipes} // S16 Consigne 6 : On passe toutes les recettes, plus filteredRecipes
									onDelete={deleteRecipe}
									showFavoritesOnly={showFavoritesOnly}
									onToggleFavoritesOnly={setShowFavoritesOnly}
									favorites={favorites}
									onToggleFavorite={toggleFavorite}
								/>
							}
						/>

						{/* Page d'ajout de recette */}
						<Route 
							path="recipes/new" 
							element={<AddRecipePage onAdd={addRecipe} />} 
						/>

						{/* Page de détail d'une recette (provisoire: on affiche que la première recette) */}
						{/* S16 Consigne 3 : Transmission de la fonction onDelete à la page de détail pour la suppression */}
						<Route 
							path="recipes/:id" 
							element={<RecipeDetailPage recipes={recipes} onDelete={deleteRecipe} />} 
						/>

						{/* Page 404 */}
						<Route 
							path="*" 
							element={<NotFoundPage />} 
						/>
					</Route>
				</Routes>

				{/* Le pied de page */}
				<Box component={"footer"} sx={{ textAlign: "center", py: 4 }}>
					<Typography variant="body2" color="text.secondary">
						@MiamMiam
					</Typography>
				</Box>
			</BrowserRouter>
		</ThemeProvider>
	);
};

// Exportation du composant principal
export default App;