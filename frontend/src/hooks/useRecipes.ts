import { useState } from "react";
import { recipes as initialRecipes } from "../data/recipes";
import type { Recipe, NewRecipe } from "../models/recipe";

export const useRecipes = () => {
	// État local stockant la liste des recettes
    const [recipes, setRecipes] = useState<Recipe[]>(initialRecipes);

    // Ajoute une nouvelle recette et retourne son ID créé
	const addRecipe = (newRecipe: NewRecipe): number => {
		const newId = Date.now();
		const recipe: Recipe = { ...newRecipe, id: newId, authorId: 1 };
		setRecipes((prev) => [...prev, recipe]);
		return newId;
	};

    // Supprime une recette de la liste selon son identifiant
    const deleteRecipe = (id: number) => {
		// Filtrer le tableau pour exclure la recette dont l'id correspond
		setRecipes((prev) => prev.filter((recipe) => recipe.id !== id));
	};

    // Expose l'état et les actions au composant appelant
	return { recipes, addRecipe, deleteRecipe };
};
