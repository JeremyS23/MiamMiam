import { useEffect, useState } from "react";
import { loadFavorites, saveFavorites } from "../utils/storage";

export const useFavorites = () => {
	const [favoriteIds, setFavorites] = useState<number[]>(() => loadFavorites());

    // Synchronise l'état avec le localStorage à chaque modification des favoris
	useEffect(() => {
		saveFavorites(favoriteIds);
	}, [favoriteIds]);

	// Création de la fonction toggleFavorite qui gère l'ajout ou le retrait d'une recette des favoris
	const toggleFavorite = (recipeId: number) => {
		setFavorites(
			(prevFavorites) =>
				prevFavorites.includes(recipeId)
					? prevFavorites.filter((id) => id !== recipeId) // Si déjà favori, on le retire
					: [...prevFavorites, recipeId], // Sinon, on l'ajoute
		);
	};

	// Vérifie si un ID de recette est présent dans la liste des favoris
	const isFavorite = (recipeId: number) => favoriteIds.includes(recipeId);

	return { favoriteIds, toggleFavorite, isFavorite };
};
