// Affiche le détail complet d'une recette chargée depuis l'API JSON Server

import { Box, Typography, Button, CircularProgress } from "@mui/material";
// S16 Consigne 1 : Import des hooks useParams et useNavigate pour lire l'URL et naviguer
import { useParams, useNavigate, Link } from "react-router";
import type { Recipe } from "../models/recipe";
import RecipeDetail from "../components/RecipeDetail";
import { useEffect, useState } from "react";
import { getRecipe } from "../services/recipes.service";

interface RecipeDetailPageProps {
	// S16 Consigne 3 : Ajout de la prop onDelete reçue depuis App.tsx
	onDelete: (id: number) => void;
}

const RecipeDetailPage = ({ onDelete }: RecipeDetailPageProps) => {
	// S16 Consigne 1 : Lecture de l'ID dynamique dans l'URL
	const { id } = useParams();

	// S16 Consigne 2 : Initialisation du hook de navigation
	const navigate = useNavigate();

	// État pour la recette chargée depuis l'API (null tant que non chargée)
	const [recipe, setRecipe] = useState<Recipe | null>(null);

	// État de chargement : true tant que la requête n'est pas terminée
	const [loading, setLoading] = useState(true);

	// État d'erreur : contient le message si la requête échoue (404, réseau, etc.)
	const [error, setError] = useState<string | null>(null);

	// Effet exécuté au montage et à chaque changement d'ID : récupère la recette depuis l'API
	useEffect(() => {
		const recipeId = Number(id);
		getRecipe(recipeId)
			.then((data) => setRecipe(data))
			.catch((err: unknown) => setError(err instanceof Error ? err.message : "Erreur inconnue"))
			.finally(() => setLoading(false));
	}, [id]); // id est stable (vient de useParams), recipeId serait recalculé à chaque rendu

	// En cas d'erreur ou recette introuvable : afficher un message avec lien de retour
	if (loading) return <CircularProgress />;
	if (error || !recipe) {
		return (
			<Box sx={{ p: 3, textAlign: "center" }}>
				<Typography variant="h6" color="error">
					Recette introuvable.
				</Typography>
				<Button component={Link} to="/" sx={{ mt: 2 }}>
					Retour à la liste
				</Button>
			</Box>
		);
	}

	// S16 Consigne 3 : Suppression de la recette et navigation avec replace pour empêcher le retour arrière
	const handleDelete = () => {
		onDelete(recipe.id);
		navigate("/", { replace: true });
	};

	// Affichage du détail de la recette une fois chargée
	return (
		<Box sx={{ p: 3 }}>
			{/* S16 Consigne 2 : Bouton de retour utilisant l'historique du navigateur */}
			<Button onClick={() => navigate(-1)} sx={{ mb: 2 }}>
				Retour
			</Button>

			{/* La prop key force le remontage complet du composant quand l'ID change, réinitialisant ainsi le minuteur */}
			<RecipeDetail key={recipe.id} recipe={recipe} />

			{/* S16 Consigne 3 : Bouton de suppression déplacé ici depuis RecipeCard */}
			<Button color="error" onClick={handleDelete} sx={{ mt: 3 }}>
				Supprimer cette recette
			</Button>
		</Box>
	);
};

export default RecipeDetailPage;
