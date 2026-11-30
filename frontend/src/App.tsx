// Gère l'état global de l'application (recettes, favoris, filtres) et gère le routage vers les différentes pages.

// Importation du composant de mise en page globale
import PageLayout from "./components/PageLayout";
// Importation de l'image d'accueil depuis src/assets/
import logo from "./assets/MiamMiam.png";

// Composants de style et de mise en page de Material-UI
import { createTheme, CssBaseline, ThemeProvider, Box, Typography } from "@mui/material";

// Importation des composants de routage depuis "react-router" et du composant de détail de recette
import { BrowserRouter, Route, Routes } from "react-router";
import HomePage from "./pages/HomePage";
import AddRecipePage from "./pages/AddRecipePage";
import RecipeDetailPage from "./pages/RecipeDetailPage";
import NotFoundPage from "./pages/NotFoundPage";
import { useState } from "react";

// Import des hooks personnalisés pour isoler la logique métier (ViewModel)
import { useRecipes } from "./hooks/useRecipes";
import { useFavorites } from "./hooks/useFavorites";


// Configuration du thème avec la couleur principale
const theme = createTheme({
	palette: {
		primary: { main: "#e65100" }, // Orange MiamMiam
	},
});

// Composant racine de l'application
const App = () => {

	// Appel unique des hooks globaux pour partager l'état dans toute l'application
	const { recipes, addRecipe, deleteRecipe} = useRecipes();
	const { favoriteIds, toggleFavorite} = useFavorites();

	// État local pour le filtre d'affichage des favoris (reste dans la vue car purement présentatif)
	const [ showFavoritesOnly, setShowFavoritesOnly ] = useState(false);
	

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
					<Route path="/" element={<PageLayout favoriteCount={favoriteIds.length} />}>
						<Route
							index
							element={
								<HomePage
									recipes={recipes} // S16 Consigne 6 : On passe toutes les recettes, plus filteredRecipes
									onDelete={deleteRecipe}
									showFavoritesOnly={showFavoritesOnly}
									onToggleFavoritesOnly={setShowFavoritesOnly}
									favorites={favoriteIds}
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