export type DegreeId = 'bsc' | 'msc' | 'phd';
export type DocumentLanguage = 'fa' | 'en';
export type FontProfileId = 'irfonts' | 'xseries2';
export type MarginProfileId = 'ut-parsa' | 'fnst-legacy';
export type CitationStyleId = 'plain-fa' | 'ieeetr-fa' | 'plainnat-fa' | 'chicago-fa' | 'asa-fa';
export type DuplexMode = 'twoside' | 'oneside';
export type FacultyCategory = 'college' | 'faculty' | 'campus';
export type DegreeTrack = 'science' | 'arts' | 'law' | 'architecture' | 'vet';

export interface DegreeFeatures {
  hasCoverPage: boolean;
  hasBesmPage: boolean;
  hasTitlePage: boolean;
  hasApprovalPage: boolean;
  approvalTitleFa: string;
  hasGraduateDeputy: boolean;
  hasExternalJudge: boolean;
  hasSecondInternalJudge: boolean;
  hasSecondExternalJudge: boolean;
  hasOriginalityPage: boolean;
  hasCopyrightPage: boolean;
  hasPublicationsPage: boolean;
  hasDedicationDefault: boolean;
  hasAcknowledgementDefault: boolean;
  defaultChapterCount: number;
  recommendedAbstractWordsMax: number;
}

export interface ChapterSpec {
  id: string;
  titleFa: string;
  titleEn: string;
}

export interface CustomReferenceItem {
  id: string;
  key: string;
  type: 'article' | 'book' | 'inproceedings' | 'misc';
  author: string;
  title: string;
  venue: string;
  year: string;
  url?: string;
}

export interface GlossaryTermItem {
  id: string;
  key: string;
  fa: string;
  en: string;
}

export interface SymbolAbbreviationItem {
  id: string;
  symbol: string;
  meaning: string;
}

export interface ReviewCommentItem {
  id: string;
  chapterId: string;
  excerpt: string;
  comment: string;
  author: string;
  resolved?: boolean;
  createdAt: string;
}

export interface ThesisChapterDraft {
  id: string;
  titleFa: string;
  titleEn: string;
  body: string;
  notes?: string;
}

export interface ThesisMediaAsset {
  id: string;
  filename: string;
  mimeType: string;
  dataBase64: string;
  width?: number;
  height?: number;
}

export interface DegreeProfile {
  id: DegreeId;
  classOption: DegreeId;
  labelFa: string;
  labelEn: string;
  projectLabelFa: string;
  fullWorkTitleFa: string;
  latinDegreeText: string;
  latinWorkType: string;
  latinStatementPrefix: string;
  descriptionFa: string;
  coverColorRecommendationFa: string;
  verificationStatus: string;
  verificationNoteFa: string;
  features: DegreeFeatures;
  chapters: ChapterSpec[];
}

export interface FacultyProfile {
  id: string;
  category: FacultyCategory;
  degreeTrack: DegreeTrack;
  nameFa: string;
  collegeFa: string;
  displayNameFa: string;
  nameEn: string;
  collegeEn: string;
  officialUrl: string;
  defaultDepartmentFa: string;
  defaultDepartmentEn: string;
  defaultSubjectFa: string;
  defaultSubjectEn: string;
  defaultFieldFa: string;
  defaultFieldEn: string;
  recommendedMarginProfile: MarginProfileId;
  recommendedCitationStyle: CitationStyleId;
  verificationStatus: string;
  notesFa: string;
}

export interface FontProfile {
  id: FontProfileId;
  nameFa: string;
  descriptionFa: string;
  classOption: string;
  fonts: string[];
  license: string;
  verificationStatus: string;
}

export interface MarginProfile {
  id: MarginProfileId;
  nameFa: string;
  descriptionFa: string;
  top: string;
  bottom: string;
  inner: string;
  outer: string;
  verificationStatus: string;
}

export interface CitationStyle {
  id: CitationStyleId;
  nameFa: string;
  descriptionFa: string;
  useNatbib: boolean;
  bibStyle: string;
  verificationStatus: string;
}

export interface UniversityConfig {
  id: string;
  nameFa: string;
  nameEn: string;
  disclaimerFa: string;
  disclaimerEn: string;
  fontProfiles: FontProfile[];
  marginProfiles: MarginProfile[];
  citationStyles: CitationStyle[];
}

export interface ThesisFormInput {
  // Step 2: Degree
  degree: DegreeId;

  // Step 3: Personal & academic info
  firstNameFa: string;
  lastNameFa: string;
  firstNameEn: string;
  lastNameEn: string;
  honorificFa: 'جناب آقای' | 'سرکار خانم' | 'پژوهشگر';
  studentId: string;
  subjectFa: string;
  subjectEn: string;
  fieldFa: string;
  fieldEn: string;
  facultyId: string;
  customFacultyFa: string;
  customFacultyEn: string;
  collegeFa: string;
  collegeEn: string;
  departmentFa: string;
  departmentEn: string;

  // Step 3: Thesis info
  titleFa: string;
  titleEn: string;
  firstSupervisorFa: string;
  firstSupervisorEn: string;
  firstSupervisorRankFa: string;
  secondSupervisorFa: string;
  secondSupervisorEn: string;
  secondSupervisorRankFa: string;
  firstAdvisorFa: string;
  firstAdvisorEn: string;
  firstAdvisorRankFa: string;
  secondAdvisorFa: string;
  secondAdvisorEn: string;
  secondAdvisorRankFa: string;
  internalJudgeFa: string;
  internalJudgeRankFa: string;
  secondInternalJudgeFa: string;
  secondInternalJudgeRankFa: string;
  externalJudgeFa: string;
  externalJudgeRankFa: string;
  externalJudgeUniversityFa: string;
  secondExternalJudgeFa: string;
  secondExternalJudgeRankFa: string;
  secondExternalJudgeUniversityFa: string;
  graduateDeputyFa: string;
  graduateDeputyRankFa: string;
  defenseDateFa: string;
  defenseDateEn: string;
  mainLanguage: DocumentLanguage;

  // Abstracts & frontmatter (optional with sensible defaults)
  abstractFa: string;
  abstractEn: string;
  keywordsFa: string;
  keywordsEn: string;
  dedicationFa: string;
  acknowledgementFa: string;
  publicationsFa: string;

  // Step 4: Document config & advanced settings
  citationStyle: CitationStyleId;
  thesisTypeFa: string;
  latinDegreeText: string;
  duplexMode: DuplexMode;
  marginProfile: MarginProfileId;
  fontProfile: FontProfileId;
  draftMode: boolean;
  includeDedication: boolean;
  includeAcknowledgement: boolean;
  includeGlossaries: boolean;
  includeAcronyms: boolean;
  includeIndex: boolean;
  includeAlgorithms: boolean;
  includeCodeListings: boolean;
  includeAppendices: boolean;
  includePublicationsPage: boolean;
  persianMathDigits: boolean;
  ethicsCodeFa?: string;
  customReferences: CustomReferenceItem[];
  glossaryTerms?: GlossaryTermItem[];
  symbolAbbreviations?: SymbolAbbreviationItem[];
  reviewComments?: ReviewCommentItem[];
  chapterDrafts?: ThesisChapterDraft[];
  appendixDrafts?: ThesisChapterDraft[];
  mediaAssets?: ThesisMediaAsset[];
}

export interface ValidationIssue {
  field: keyof ThesisFormInput | string;
  messageFa: string;
  severity: 'error' | 'warning';
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}

export type VirtualFileMap = Record<string, string | Uint8Array>;

export interface AssetBundle {
  coreClassText: string;
  glossariesSettingsText: string;
  latexmkrcText: string;
  buildShText: string;
  buildBatText: string;
  referencesBibText: string;
  wordsTexText: string;
  acronymsTexText: string;
  matlabExampleText: string;
  binaryFiles: Record<string, Uint8Array>;
}
