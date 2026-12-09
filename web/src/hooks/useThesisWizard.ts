import { useCallback, useEffect, useState } from 'react';
import {
  createDefaultFormInput,
  getDefaultLatinDegreeText,
  getDegreeProfile,
  getFacultyProfile,
  type DegreeId,
  type ThesisFormInput,
} from '@generator/index';

const STORAGE_KEY = 'tehran-thesis-form-v2';

export type UiLanguage = 'fa' | 'en';

export function useThesisWizard() {
  const [step, setStep] = useState<number>(1);
  const [uiLang, setUiLang] = useState<UiLanguage>('fa');
  const [form, setForm] = useState<ThesisFormInput>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<ThesisFormInput>;
        return { ...createDefaultFormInput(parsed.degree ?? 'msc', parsed.facultyId ?? 'fnst'), ...parsed };
      }
    } catch {
      // Ignore corrupted local draft
    }
    return createDefaultFormInput('msc', 'engineering');
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    } catch {
      // Ignore storage quota errors
    }
  }, [form]);

  useEffect(() => {
    document.documentElement.lang = uiLang;
    document.documentElement.dir = uiLang === 'fa' ? 'rtl' : 'ltr';
  }, [uiLang]);

  const updateField = useCallback(<K extends keyof ThesisFormInput>(key: K, value: ThesisFormInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  }, []);

  const selectDegree = useCallback((degree: DegreeId) => {
    const profile = getDegreeProfile(degree);
    setForm((prev) => {
      const faculty = getFacultyProfile(prev.facultyId);
      return {
        ...prev,
        degree,
        thesisTypeFa: profile.projectLabelFa,
        latinDegreeText: getDefaultLatinDegreeText(degree, faculty?.degreeTrack ?? 'science'),
        includePublicationsPage: profile.features.hasPublicationsPage,
      };
    });
  }, []);

  const selectFaculty = useCallback((facultyId: string) => {
    if (facultyId === 'custom') {
      setForm((prev) => ({
        ...prev,
        facultyId: 'custom',
        customFacultyFa: '',
        customFacultyEn: '',
        collegeFa: '',
        collegeEn: '',
      }));
      return;
    }
    const faculty = getFacultyProfile(facultyId);
    if (!faculty) return;
    setForm((prev) => ({
      ...prev,
      facultyId,
      customFacultyFa: faculty.displayNameFa,
      customFacultyEn: faculty.nameEn,
      collegeFa: faculty.collegeFa,
      collegeEn: faculty.collegeEn,
      departmentFa: faculty.defaultDepartmentFa,
      departmentEn: faculty.defaultDepartmentEn,
      subjectFa: faculty.defaultSubjectFa,
      subjectEn: faculty.defaultSubjectEn,
      fieldFa: faculty.defaultFieldFa,
      fieldEn: faculty.defaultFieldEn,
      latinDegreeText: getDefaultLatinDegreeText(prev.degree, faculty.degreeTrack),
      citationStyle: faculty.recommendedCitationStyle,
      marginProfile: faculty.recommendedMarginProfile,
    }));
  }, []);

  const resetForm = useCallback(() => {
    const fresh = createDefaultFormInput('msc', 'engineering');
    setForm(fresh);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const importJsonConfig = useCallback((jsonText: string) => {
    const parsed = JSON.parse(jsonText) as Partial<ThesisFormInput>;
    const merged = { ...createDefaultFormInput(parsed.degree ?? 'msc', parsed.facultyId ?? 'fnst'), ...parsed };
    setForm(merged);
  }, []);

  const exportJsonConfig = useCallback(() => {
    const blob = new Blob([JSON.stringify(form, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tehran-thesis-config-${form.degree}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }, [form]);

  return {
    step,
    setStep,
    uiLang,
    setUiLang,
    form,
    updateField,
    selectDegree,
    selectFaculty,
    resetForm,
    importJsonConfig,
    exportJsonConfig,
  };
}
