/** Un navigateur ne peut pas programmer de rappel sans serveur : on ne le propose pas. */
export const rappelsDisponibles = false;
export const programmerRappel = async (_heure: number): Promise<boolean> => false;
export const annulerRappel = async (): Promise<void> => undefined;
