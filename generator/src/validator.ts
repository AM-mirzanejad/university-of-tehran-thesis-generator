import { getDegreeProfile } from './profiles.js';
import type { ThesisFormInput, ValidationIssue, ValidationResult } from './types.js';

function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

export function validateThesisInput(input: ThesisFormInput): ValidationResult {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const degreeProfile = getDegreeProfile(input.degree);

  if (!input.firstNameFa.trim()) {
    errors.push({ field: 'firstNameFa', messageFa: 'وارد کردن نام دانشجو به فارسی الزامی است.', severity: 'error' });
  }
  if (!input.lastNameFa.trim()) {
    errors.push({ field: 'lastNameFa', messageFa: 'وارد کردن نام خانوادگی دانشجو به فارسی الزامی است.', severity: 'error' });
  }
  if (!input.studentId.trim()) {
    errors.push({ field: 'studentId', messageFa: 'وارد کردن شماره دانشجویی الزامی است.', severity: 'error' });
  } else if (!/^[0-9۰-۹]{6,15}$/.test(input.studentId.trim())) {
    warnings.push({
      field: 'studentId',
      messageFa: 'شماره دانشجویی معمولاً بین ۶ تا ۱۵ رقم است؛ از صحت آن اطمینان حاصل کنید.',
      severity: 'warning',
    });
  }

  if (!input.subjectFa.trim()) {
    errors.push({ field: 'subjectFa', messageFa: 'وارد کردن رشته تحصیلی به فارسی الزامی است.', severity: 'error' });
  }
  if (input.facultyId === 'custom' && !input.customFacultyFa.trim()) {
    errors.push({ field: 'customFacultyFa', messageFa: 'نام دانشکده یا دانشکدگان را وارد کنید.', severity: 'error' });
  }
  if (!input.titleFa.trim()) {
    errors.push({ field: 'titleFa', messageFa: 'وارد کردن عنوان فارسی پایان‌نامه الزامی است.', severity: 'error' });
  }
  if (!input.firstSupervisorFa.trim()) {
    errors.push({ field: 'firstSupervisorFa', messageFa: 'وارد کردن نام استاد راهنما الزامی است.', severity: 'error' });
  }
  if (!input.defenseDateFa.trim()) {
    errors.push({ field: 'defenseDateFa', messageFa: 'وارد کردن تاریخ دفاع یا ارائه الزامی است.', severity: 'error' });
  }

  // Warnings for English metadata & optional but recommended fields
  if (!input.titleEn.trim()) {
    if (input.mainLanguage === 'en') {
      errors.push({
        field: 'titleEn',
        messageFa: 'در پایان‌نامه‌های انگلیسی‌زبان، وارد کردن عنوان انگلیسی الزامی است.',
        severity: 'error',
      });
    } else {
      warnings.push({
        field: 'titleEn',
        messageFa: 'عنوان انگلیسی وارد نشده است؛ مقدار پیش‌فرض در صفحه عنوان انگلیسی درج می‌شود تا بعداً تکمیل کنید.',
        severity: 'warning',
      });
    }
  }

  if (!input.firstNameEn.trim() || !input.lastNameEn.trim()) {
    if (input.mainLanguage === 'en') {
      errors.push({
        field: 'firstNameEn',
        messageFa: 'در پایان‌نامه‌های انگلیسی‌زبان، نام و نام خانوادگی انگلیسی الزامی است.',
        severity: 'error',
      });
    } else {
      warnings.push({
        field: 'firstNameEn',
        messageFa: 'نام و نام خانوادگی انگلیسی خالی است؛ برای صفحه عنوان انگلیسی و متادیتای PDF بهتر است تکمیل شود.',
        severity: 'warning',
      });
    }
  }

  if (!input.firstSupervisorEn.trim()) {
    warnings.push({
      field: 'firstSupervisorEn',
      messageFa: 'نام انگلیسی استاد راهنما خالی است؛ در صفحه عنوان انگلیسی می‌توانید بعداً آن را ویرایش کنید.',
      severity: 'warning',
    });
  }

  const faAbstractWords = countWords(input.abstractFa);
  if (faAbstractWords > degreeProfile.features.recommendedAbstractWordsMax) {
    warnings.push({
      field: 'abstractFa',
      messageFa: `چکیده فارسی (${faAbstractWords} واژه) از سقف پیشنهادی ${degreeProfile.features.recommendedAbstractWordsMax} واژه بیشتر است.`,
      severity: 'warning',
    });
  }

  const enAbstractWords = countWords(input.abstractEn);
  if (enAbstractWords > degreeProfile.features.recommendedAbstractWordsMax) {
    warnings.push({
      field: 'abstractEn',
      messageFa: `چکیده انگلیسی (${enAbstractWords} واژه) از سقف پیشنهادی ${degreeProfile.features.recommendedAbstractWordsMax} واژه بیشتر است.`,
      severity: 'warning',
    });
  }

  if (input.degree !== 'bsc' && !input.internalJudgeFa.trim()) {
    warnings.push({
      field: 'internalJudgeFa',
      messageFa: 'نام داور داخلی وارد نشده است؛ می‌توانید پیش از دفاع یا مستقیم در فایل faTitle.tex اضافه کنید.',
      severity: 'warning',
    });
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
