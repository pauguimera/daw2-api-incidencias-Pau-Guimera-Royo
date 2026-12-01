// Unión de literales: solo se admiten estos dos valores
export type Priority = 'low' | 'high';

// Modelo completo de una incidencia
export interface IIncident {
  id: number; // entero positivo generado por el servidor
  title: string; // texto no vacío después de trim()
  priority: Priority;
  resolved: boolean; // false en cada alta
}

// Tipo para el alta: solo title y priority
export type CreateIncidentInput = Pick<IIncident, 'title' | 'priority'>;
