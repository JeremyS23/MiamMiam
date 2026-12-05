import { useEffect, useState } from "react";
import type { Recipe, NewRecipe } from "../models/recipe";
import { createRecipe, getRecipes } from "../services/recipes.service";

export const useRecipes = () => {
	// État local stockant la liste des recettes (initialisé vide, remplit par l'API)
	const [recipes, setRecipes] = useState<Recipe[]>([]);

	// État de chargement : true tant que la requête n'est pas terminée
	const [loading, setLoading] = useState(true);

	// État d'erreur : null par défaut, contient le message si la requête échoue
	const [error, setError] = useState<string | null>(null);

	// Effet exécuté au montage : récupère les recettes depuis l'API JSON Server
	useEffect(() => {
		getRecipes()
			.then((data) => setRecipes(data))
			.catch((err: unknown) => setError(err instanceof Error ? err.message : "Erreur inconnue"))
			.finally(() => setLoading(false));
	}, []);

	// Ajoute une nouvelle recette et retourne son ID créé
	// const addRecipe = (newRecipe: NewRecipe): number => {
		// 	const newId = Date.now();
	// 	const recipe: Recipe = { ...newRecipe, id: newId, authorId: 1 };
	// 	setRecipes((prev) => [...prev, recipe]);
	// 	return newId;
	// };

	// Ajoute une nouvelle recette et retourne son ID créé
	const addRecipe = async (newRecipe: NewRecipe): Promise<number> => {
		//
		const recipe = await createRecipe(newRecipe);

		//
		setRecipes((prev) => [...prev, recipe]);

		//
		return recipe.id;
	};	
	
	// Supprime une recette de la liste selon son identifiant
	const deleteRecipe = (id: number) => {
		// Filtrer le tableau pour exclure la recette dont l'id correspond
		setRecipes((prev) => prev.filter((recipe) => recipe.id !== id));
	};

	// Expose l'état (données, chargement, erreur) et les actions (ajout, suppression)
	return { recipes, addRecipe, deleteRecipe, loading, error };
};
