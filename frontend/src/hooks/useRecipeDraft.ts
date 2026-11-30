import { useEffect, useRef, useState } from "react";
import { clearRecipeDraft, loadRecipeDraft, saveRecipeDraft, type RecipeDraft, type RecipeFormData } from "../utils/storage";

// Interface pour la structure locale d'un ingrédient dans le formulaire
export interface IngredientInput {
	key: number;
	name: string;
	quantity: string;
	unit: string;
}

// Interface pour la structure locale d'une étape de préparation
export interface StepInput {
	key: number;
	text: string;
}

// Type union restreignant les champs modifiables d'un ingédient
type IngredientField = "name" | "quantity" | "unit"; // champs modifiables


export const useRecipeDraft = () => {

    // Empêche la sauvegarde automatique après une soumission ou un effacement manuel
    const isSubmittingRef = useRef(false);
    
    // Initialisation paresseuse à partir du stockage
    const initialDraft = loadRecipeDraft();

    const defaultForm: RecipeFormData = {
		title: "",
		description: "",
		imageUrl: "",
		prepTime: "",
		cookTime: "",
		servings: "",
		difficulty: "",
		categoryId: "",
	};

    // États du formulaire
    const [form, setForm] = useState<RecipeFormData>(initialDraft?.form ?? defaultForm);
    const [ingredients, setIngredients] = useState<IngredientInput[]>(initialDraft?.ingredients ?? []);
    const [steps, setSteps] = useState<StepInput[]>(initialDraft?.steps ?? []);

    // Synchronisation automatique du brouillon à chaque modification
    useEffect(() => {
            // S17 : Si on vient de soumettre, on ne resauvegarde pas (le clear a déjà été fait)
            if (isSubmittingRef.current) {
                isSubmittingRef.current = false;
                return;
            }
            const draft: RecipeDraft = { form, ingredients, steps };
            saveRecipeDraft(draft);
        }, [form, ingredients, steps]);


    // Actions pour les étapes

    // Ajoute une nouvelle étape vide avec un identifiant unique

    const addStep = () => setSteps([...steps, { key: Date.now(), text: "" }]);

	// Supprime une étape en filtrant par sa clé unique
	const removeStep = (key: number) => setSteps(steps.filter((step) => step.key !== key));

	// Met à jour le texte de l'étape ciblée de manière immuable en copiant l'objet et modifiant 'text'
	const updateStep = (key: number, value: string) =>
		setSteps(steps.map((step) => (step.key === key ? { ...step, text: value } : step)));

	// Permet de remonter une étape dans la liste de manière immuable
	const moveStepUp = (index: number) => {
		if (index === 0) return; // Déjà tout en haut
		const newSteps = [...steps];
		const temp = newSteps[index];
		newSteps[index] = newSteps[index - 1];
		newSteps[index - 1] = temp;
		setSteps(newSteps);
	};

    // Permet de descendre une étape dans la liste de manière immuable
	const moveStepDown = (index: number) => {
		if (index === steps.length - 1) return; // Déjà tout en bas
		const newSteps = [...steps];
		const temp = newSteps[index];
		newSteps[index] = newSteps[index + 1];
		newSteps[index + 1] = temp;
		setSteps(newSteps);
	};


    // Actions pour les ingrédients

    // Ajoute un nouvel ingrédient avec un identifiant unique et des valeurs par défaut
	const addIngredient = () => setIngredients([...ingredients, { key: Date.now(), name: "", quantity: "", unit: " g" }]);

	// Supprime un ingrédient : filter conserve uniquement les éléments dont la clé est différente (!==) de celle ciblée
	const removeIngredient = (key: number) => setIngredients(ingredients.filter((ingredient) => ingredient.key !== key));

	// Met à jour un champ spécifique (field) de l'ingrédient ciblé en copiant l'objet via le spread operator
	const updateIngredient = (key: number, field: IngredientField, value: string) =>
		setIngredients(
			ingredients.map((ingredient) => (ingredient.key === key ? { ...ingredient, [field]: value } : ingredient)),
		);

    
    // Réinitialisation complète du formulaire et du stockage
    const clearDraft = () => {
            // S17 : Active aussi le flag pour le bouton "Effacer le brouillon"
            isSubmittingRef.current = true;
            clearRecipeDraft();
            setForm(defaultForm);
            setIngredients([]);
            setSteps([]);
        };

    // Expose l'état et les actions au composant appelant    
    return {
        form,
        setForm,
        ingredients,
        setIngredients,
        steps,
        setSteps,
        addStep,
        removeStep,
        updateStep,
        moveStepUp,
        moveStepDown,
        addIngredient,
        removeIngredient,
        updateIngredient,
        clearDraft
    }
}