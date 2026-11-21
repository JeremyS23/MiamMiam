// S17 Consigne 2 : Clés préfixées pour éviter les collisions
const FAVORITES_KEY = "miammiam.favorites";
const DRAFT_KEY = "miammiam.recipeDraft";

// S17 Consigne 2 : Type guard pour valider un tableau de nombres
const isNumberArray = (value: unknown): value is number[] =>
	Array.isArray(value) && value.every((item) => typeof item === "number");

export const loadFavorites = (): number[] => {
	try {
		const stored = localStorage.getItem(FAVORITES_KEY);
		const parsed: unknown = stored ? JSON.parse(stored) : [];
		return isNumberArray(parsed) ? parsed : [];
	} catch {
		// S17 Consigne 4 : Gestion robuste des JSON invalides
		return [];
	}
};

export const saveFavorites = (favorites: number[]): void => {
	localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
};

// S17 Consigne 5 : Interface des données du formulaire (déplacée ici pour être partagée et bien typée)
export interface RecipeFormData {
	title: string;
	description: string;
	imageUrl: string;
	prepTime: string;
	cookTime: string;
	servings: string;
	difficulty: string;
	categoryId: string;
}

// S17 Consigne 5 : Interface miroir de l'état local de RecipeForm
export interface RecipeDraft {
	form: RecipeFormData;
	ingredients: Array<{ key: number; name: string; quantity: string; unit: string }>;
	steps: Array<{ key: number; text: string }>;
}

// S17 Consigne 5 : Type guard basique pour valider la structure du brouillon
const isRecipeDraft = (value: unknown): value is RecipeDraft => {
	if (!value || typeof value !== "object") return false;
	const v = value as Record<string, unknown>;
	return typeof v.form === "object" && Array.isArray(v.ingredients) && Array.isArray(v.steps);
};

export const loadRecipeDraft = (): RecipeDraft | null => {
	try {
		// S17 Consigne 5 : sessionStorage choisi car un brouillon de formulaire est spécifique à l'onglet en cours et ne doit pas persister après sa fermeture.
		const stored = sessionStorage.getItem(DRAFT_KEY);
		const parsed: unknown = stored ? JSON.parse(stored) : null;
		return parsed && isRecipeDraft(parsed) ? parsed : null;
	} catch {
		return null;
	}
};

export const saveRecipeDraft = (draft: RecipeDraft): void => {
	sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
};

export const clearRecipeDraft = (): void => {
	sessionStorage.removeItem(DRAFT_KEY);
};