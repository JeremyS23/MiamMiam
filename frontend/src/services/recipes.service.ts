import type { NewRecipe, Recipe } from "../models/recipe";

// URL de base de l'API de démo
const API_URL = "http://localhost:3001";

// Fonction asynchrone récupérant la liste de toutes les recettes
export const getRecipes = async (): Promise<Recipe[]> => {
	// Envoi de la requête GET et attente de la réponse (en-têtes)
	const response = await fetch(`${API_URL}/recipes`);

	// Vérification du statut HTTP (fetch ne rejette pas sur 400/500)
	if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);

	// Lecture et parsing (transformation du texte brut en objet) du corps de la réponse en JSON
	const data = await response.json();

	// Affirmation de type TypeScript (on fait confiance au contrat API)
	return data as Recipe[];
};

// Fonction asynchrone récupérant une recette spécifique par son ID
export const getRecipe = async (id: number): Promise<Recipe> => {
	// Envoi de la requête GET vers l'URL dynamique de la recette
	const response = await fetch(`${API_URL}/recipes/${id}`);

	// Vérification du statut HTTP
	if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);

	// Lecture et parsing du corps de la réponse
	const data = await response.json();

	// Affirmation de type TypeScript
	return data as Recipe;
};

//
export const createRecipe = async (newRecipe: NewRecipe): Promise<Recipe> => {
	//
	const response = await fetch(`${API_URL}/recipes`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(newRecipe),
	});

	//
	if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);

	//
	const data = await response.json();

	//
	return data as Recipe;
};
