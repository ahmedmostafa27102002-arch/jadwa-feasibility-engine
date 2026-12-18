import { FeasibilityInputs } from '../engine/financialModel';
import { normalizeInputs, ZAGAZIG_CENTER_TEMPLATE } from '../data/templates';

export interface SavedStudy {
  studyId: string;
  label: string;
  savedAt: string;
  data: FeasibilityInputs;
}

const SAVED_STUDIES_KEY = 'feasibility_engine_saved_studies_v1';

export function loadSavedStudies(): SavedStudy[] {
  try {
    const raw = localStorage.getItem(SAVED_STUDIES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SavedStudy[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((item) => ({
          ...item,
          data: normalizeInputs(item.data),
        }));
      }
    }
  } catch {
    // ignore storage errors
  }

  // Default initial saved study so the user immediately sees how it works
  return [
    {
      studyId: 'saved-zagazig-base',
      label: 'مركز التخاطب — النسخة الأساسية (تمويل ذاتي)',
      savedAt: new Date().toISOString(),
      data: JSON.parse(JSON.stringify(ZAGAZIG_CENTER_TEMPLATE)) as FeasibilityInputs,
    },
  ];
}

export function persistSavedStudies(studies: SavedStudy[]): void {
  try {
    localStorage.setItem(SAVED_STUDIES_KEY, JSON.stringify(studies));
  } catch {
    // ignore storage quota errors
  }
}

export function createSavedStudySnapshot(
  label: string,
  data: FeasibilityInputs
): SavedStudy {
  return {
    studyId: `study-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    label: label.trim() || data.projectName,
    savedAt: new Date().toISOString(),
    data: JSON.parse(JSON.stringify(data)) as FeasibilityInputs,
  };
}
