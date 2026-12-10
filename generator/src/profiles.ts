import utConfigJson from '../../config/university/ut.json' with { type: 'json' };
import bscProfileJson from '../../config/degrees/bsc.json' with { type: 'json' };
import mscProfileJson from '../../config/degrees/msc.json' with { type: 'json' };
import phdProfileJson from '../../config/degrees/phd.json' with { type: 'json' };
import utDirectoryJson from '../../config/faculties/ut-directory.json' with { type: 'json' };
import type {
  ChapterSpec,
  DegreeId,
  DegreeProfile,
  DegreeTrack,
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

export const FACULTY_PROFILES: FacultyProfile[] = utDirectoryJson as FacultyProfile[];

export function getDegreeProfile(degree: DegreeId): DegreeProfile {
  return DEGREE_PROFILES[degree] ?? DEGREE_PROFILES.msc;
}

export function getFacultyProfile(facultyId: string): FacultyProfile | undefined {
  return FACULTY_PROFILES.find((f) => f.id === facultyId);
}

export function getChaptersForProfile(degree: DegreeId, track: DegreeTrack = 'science'): ChapterSpec[] {
  const base = getDegreeProfile(degree).chapters;
  if (track === 'vet') {
    if (degree === 'bsc') {
      return [
        { id: 'chapter1', titleFa: 'مقدمه و بیان مسئله', titleEn: 'Introduction' },
        { id: 'chapter2', titleFa: 'مروری بر منابع', titleEn: 'Literature Review' },
        { id: 'chapter3', titleFa: 'مواد و روش کار', titleEn: 'Materials and Methods' },
        { id: 'chapter4', titleFa: 'نتایج، بحث و نتیجه‌گیری', titleEn: 'Results, Discussion and Conclusion' },
      ];
    }
    if (degree === 'msc') {
      return [
        { id: 'chapter1', titleFa: 'مقدمه و کلیات', titleEn: 'Introduction' },
        { id: 'chapter2', titleFa: 'مروری بر منابع', titleEn: 'Literature Review' },
        { id: 'chapter3', titleFa: 'مواد و روش کار', titleEn: 'Materials and Methods' },
        { id: 'chapter4', titleFa: 'نتایج', titleEn: 'Results' },
        { id: 'chapter5', titleFa: 'بحث، نتیجه‌گیری و پیشنهادها', titleEn: 'Discussion and Conclusion' },
      ];
    }
  }
  if (track === 'arts' || track === 'law') {
    if (degree === 'bsc') {
      return [
        { id: 'chapter1', titleFa: 'کلیات و طرح تحقیق', titleEn: 'Introduction and Research Design' },
        { id: 'chapter2', titleFa: 'مبانی نظری و پیشینهٔ پژوهش', titleEn: 'Theoretical Foundations and Literature' },
        { id: 'chapter3', titleFa: 'بررسی و تحلیل موضوع', titleEn: 'Analysis and Investigation' },
        { id: 'chapter4', titleFa: 'نتیجه‌گیری و پیشنهادها', titleEn: 'Conclusion and Recommendations' },
      ];
    }
    if (degree === 'msc') {
      return [
        { id: 'chapter1', titleFa: 'کلیات و طرح پژوهش', titleEn: 'Introduction and Research Framework' },
        { id: 'chapter2', titleFa: 'مفاهیم، مبانی نظری و پیشینه', titleEn: 'Concepts and Theoretical Foundations' },
        { id: 'chapter3', titleFa: 'بررسی و تحلیل مباحث اصلی', titleEn: 'Core Analysis' },
        { id: 'chapter4', titleFa: 'تطبیق، ارزیابی و یافته‌ها', titleEn: 'Comparative Evaluation and Findings' },
        { id: 'chapter5', titleFa: 'نتیجه‌گیری و پیشنهادها', titleEn: 'Conclusion and Recommendations' },
      ];
    }
  }
  if (track === 'architecture') {
    if (degree === 'msc') {
      return [
        { id: 'chapter1', titleFa: 'کلیات و بیان مسئله', titleEn: 'Introduction and Problem Statement' },
        { id: 'chapter2', titleFa: 'مبانی نظری و بررسی نمونه‌های موردی', titleEn: 'Theoretical Framework and Case Studies' },
        { id: 'chapter3', titleFa: 'شناخت بستر، اقلیم و برنامهٔ فیزیکی', titleEn: 'Site Analysis and Architectural Program' },
        { id: 'chapter4', titleFa: 'فرایند طراحی و ارائهٔ طرح نهایی', titleEn: 'Design Process and Final Proposal' },
        { id: 'chapter5', titleFa: 'جمع‌بندی و پیشنهادها', titleEn: 'Conclusion and Recommendations' },
      ];
    }
  }
  return base;
}

export function getDefaultLatinDegreeText(degree: DegreeId, track: DegreeTrack = 'science'): string {
  if (degree === 'phd') {
    return 'Doctor of Philosophy';
  }
  if (degree === 'bsc') {
    if (track === 'arts') return 'Bachelor of Arts';
    if (track === 'law') return 'Bachelor of Laws';
    if (track === 'architecture') return 'Bachelor of Architecture';
    return 'Bachelor of Science';
  }
  if (track === 'arts') return 'Master of Arts';
  if (track === 'law') return 'Master of Laws';
  if (track === 'architecture') return 'Master of Architecture';
  return 'Master of Science';
}

export function createDefaultFormInput(degree: DegreeId = 'msc', facultyId = 'engineering'): ThesisFormInput {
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
    latinDegreeText: getDefaultLatinDegreeText(degree, faculty.degreeTrack),
    duplexMode: 'oneside',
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
    ethicsCodeFa: '',
    customReferences: [],
  };
}
