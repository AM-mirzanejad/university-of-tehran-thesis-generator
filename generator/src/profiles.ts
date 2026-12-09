import utConfigJson from '../../config/university/ut.json' with { type: 'json' };
import bscProfileJson from '../../config/degrees/bsc.json' with { type: 'json' };
import mscProfileJson from '../../config/degrees/msc.json' with { type: 'json' };
import phdProfileJson from '../../config/degrees/phd.json' with { type: 'json' };
import fnstFacultyJson from '../../config/faculties/fnst.json' with { type: 'json' };
import engineeringFacultyJson from '../../config/faculties/engineering.json' with { type: 'json' };
import scienceFacultyJson from '../../config/faculties/science.json' with { type: 'json' };
import humanitiesFacultyJson from '../../config/faculties/humanities.json' with { type: 'json' };
import managementFacultyJson from '../../config/faculties/management.json' with { type: 'json' };
import type {
  DegreeId,
  DegreeProfile,
  FacultyProfile,
  ThesisFormInput,
  UniversityConfig,
} from './types.js';

export const UNIVERSITY_CONFIG: UniversityConfig = utConfigJson as UniversityConfig;

export const DEGREE_PROFILES: Record<DegreeId, DegreeProfile> = {
  bsc: bscProfileJson as DegreeProfile,
  msc: mscProfileJson as DegreeProfile,
  phd: phdProfileJson as DegreeProfile,
};

export const FACULTY_PROFILES: FacultyProfile[] = [
  fnstFacultyJson as FacultyProfile,
  engineeringFacultyJson as FacultyProfile,
  scienceFacultyJson as FacultyProfile,
  humanitiesFacultyJson as FacultyProfile,
  managementFacultyJson as FacultyProfile,
];

export function getDegreeProfile(degree: DegreeId): DegreeProfile {
  return DEGREE_PROFILES[degree] ?? DEGREE_PROFILES.msc;
}

export function getFacultyProfile(facultyId: string): FacultyProfile | undefined {
  return FACULTY_PROFILES.find((f) => f.id === facultyId);
}

export function createDefaultFormInput(degree: DegreeId = 'msc', facultyId = 'fnst'): ThesisFormInput {
  const degreeProfile = getDegreeProfile(degree);
  const faculty = getFacultyProfile(facultyId) ?? FACULTY_PROFILES[0];

  return {
    degree,
    firstNameFa: '',
    lastNameFa: '',
    firstNameEn: '',
    lastNameEn: '',
    honorificFa: 'پژوهشگر',
    studentId: '',
    subjectFa: faculty.defaultSubjectFa,
    subjectEn: faculty.defaultSubjectEn,
    fieldFa: faculty.defaultFieldFa,
    fieldEn: faculty.defaultFieldEn,
    facultyId: faculty.id,
    customFacultyFa: faculty.displayNameFa,
    customFacultyEn: faculty.nameEn,
    collegeFa: faculty.collegeFa,
    collegeEn: faculty.collegeEn,
    departmentFa: faculty.defaultDepartmentFa,
    departmentEn: faculty.defaultDepartmentEn,
    titleFa: '',
    titleEn: '',
    firstSupervisorFa: '',
    firstSupervisorEn: '',
    firstSupervisorRankFa: 'استادیار',
    secondSupervisorFa: '',
    secondSupervisorEn: '',
    secondSupervisorRankFa: 'دانشیار',
    firstAdvisorFa: '',
    firstAdvisorEn: '',
    firstAdvisorRankFa: 'استادیار',
    secondAdvisorFa: '',
    secondAdvisorEn: '',
    secondAdvisorRankFa: 'استادیار',
    internalJudgeFa: '',
    internalJudgeRankFa: 'دانشیار',
    secondInternalJudgeFa: '',
    secondInternalJudgeRankFa: 'دانشیار',
    externalJudgeFa: '',
    externalJudgeRankFa: 'استاد',
    externalJudgeUniversityFa: '',
    secondExternalJudgeFa: '',
    secondExternalJudgeRankFa: 'دانشیار',
    secondExternalJudgeUniversityFa: '',
    graduateDeputyFa: '',
    graduateDeputyRankFa: 'دانشیار',
    defenseDateFa: 'بهمن ۱۴۰۵',
    defenseDateEn: 'February 2027',
    mainLanguage: 'fa',
    abstractFa:
      'این پژوهش با استفاده از قالب مدرن‌شدهٔ تهران تز (نسخهٔ جامعه کاربری) برای دانشگاه تهران تدوین شده است. در بخش چکیده باید بیان کوتاه و دقیقی از مسئله، روش پیشنهادی، نتایج کلیدی و نتیجه‌گیری ارائه شود. حداکثر طول پیشنهادی برای چکیده در مقاطع تحصیلات تکمیلی ۳۰۰ واژه است.',
    abstractEn:
      'This research is prepared using the modernized Tehran Thesis (Community Edition) template for the University of Tehran. The abstract should concisely present the problem statement, methodology, key results, and conclusions within the recommended word limit.',
    keywordsFa: 'دانشگاه تهران، پایان‌نامه، لاتک، زی‌پرشین',
    keywordsEn: 'University of Tehran, Thesis, LaTeX, XePersian',
    dedicationFa: 'تقدیم به خانوادهٔ گرامی و همهٔ کسانی که در مسیر دانش همراهم بودند.',
    acknowledgementFa:
      'بدین‌وسیله از راهنمایی‌های ارزشمند استاد محترم راهنما، اعضای محترم هیأت داوران و تمامی افرادی که در انجام این پژوهش یاری رساندند، صمیمانه سپاسگزاری می‌نمایم.',
    publicationsFa:
      '۱. عنوان مقاله اول، نام مجله یا کنفرانس، سال انتشار (وضعیت: منتشرشده / در حال داوری).\n۲. عنوان مقاله دوم، نام مجله یا کنفرانس، سال انتشار.',
    citationStyle: faculty.recommendedCitationStyle,
    thesisTypeFa: degreeProfile.projectLabelFa,
    duplexMode: 'twoside',
    marginProfile: faculty.recommendedMarginProfile,
    fontProfile: 'irfonts',
    draftMode: false,
    includeDedication: degreeProfile.features.hasDedicationDefault,
    includeAcknowledgement: degreeProfile.features.hasAcknowledgementDefault,
    includeGlossaries: true,
    includeAcronyms: true,
    includeIndex: true,
    includeAlgorithms: true,
    includeCodeListings: true,
    includeAppendices: true,
    includePublicationsPage: degreeProfile.features.hasPublicationsPage,
    persianMathDigits: true,
  };
}
