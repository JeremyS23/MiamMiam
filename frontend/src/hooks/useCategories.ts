import { useEffect, useState } from "react";
import type { Category } from "../models/category";
import { getCategories } from "../services/categories.service";

export const useCategories = () => {
	// État local stockant la liste des catégories (initialisé vide, rempli par l'API)
	const [categories, setCategories] = useState<Category[]>([]);

	// État de chargement : true tant que la requête n'est pas terminée
	const [loading, setLoading] = useState(true);

	// État d'erreur : null par défaut, contient le message si la requête échoue
	const [error, setError] = useState<string | null>(null);

	// Effet exécuté au montage : récupère les catégories depuis l'API JSON Server
	useEffect(() => {
		getCategories()
			.then((data) => setCategories(data))
			.catch((err: unknown) => setError(err instanceof Error ? err.message : "Erreur inconnue"))
			.finally(() => setLoading(false));
	}, []);

	// Expose l'état (données, chargement, erreur) au composant appelant
	return { categories, loading, error };
};
