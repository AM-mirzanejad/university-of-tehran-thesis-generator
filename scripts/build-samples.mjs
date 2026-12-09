import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createDefaultFormInput, buildThesisProject, createProjectZipBytes } from '../generator/dist/index.js';
import { loadRepoAssets, writeVirtualFiles } from '../tests/helpers/asset-loader.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const samplesDir = path.join(repoRoot, 'samples');
fs.mkdirSync(samplesDir, { recursive: true });

const assets = loadRepoAssets(repoRoot);

const sampleSpecs = [
  {
    id: 'bsc',
    outPdf: 'bsc-sample.pdf',
    input: {
      ...createDefaultFormInput('bsc', 'fnst'),
      firstNameFa: 'سارا',
      lastNameFa: 'احمدی',
      honorificFa: 'سرکار خانم',
      studentId: '810199123',
      titleFa: 'طراحی و پیاده‌سازی سامانهٔ هوشمند تحلیل متون علمی فارسی',
      firstSupervisorFa: 'دکتر علی رضایی',
      firstAdvisorFa: 'دکتر مریم کریمی',
      internalJudgeFa: 'دکتر داور پروژه',
      defenseDateFa: 'بهمن ۱۴۰۵',
      firstNameEn: 'Sara',
      lastNameEn: 'Ahmadi',
      titleEn: 'Design and Implementation of an Intelligent Persian Scientific Text Analysis System',
      firstSupervisorEn: 'Dr. Ali Rezaei',
      firstAdvisorEn: 'Dr. Maryam Karimi',
      defenseDateEn: 'February 2027',
    },
  },
  {
    id: 'msc',
    outPdf: 'msc-sample.pdf',
    input: {
      ...createDefaultFormInput('msc', 'fnst'),
      firstNameFa: 'متین',
      lastNameFa: 'مرادی',
      honorificFa: 'جناب آقای',
      studentId: '159404022',
      titleFa: 'بخش‌بندی تصاویر پزشکی با استفاده از شبکه‌های عصبی عمیق و توجه مکانی',
      firstSupervisorFa: 'دکتر حانیه نادری',
      firstAdvisorFa: 'دکتر محمد بهرامی',
      internalJudgeFa: 'دکتر سهراب شریفی',
      externalJudgeFa: 'دکتر امیرحسین توکلی',
      externalJudgeUniversityFa: 'دانشگاه صنعتی شریف',
      graduateDeputyFa: 'دکتر نماینده تحصیلات تکمیلی',
      defenseDateFa: 'خرداد ۱۴۰۵',
      firstNameEn: 'Matin',
      lastNameEn: 'Moradi',
      titleEn: 'Medical Image Segmentation Using Deep Neural Networks and Spatial Attention',
      firstSupervisorEn: 'Dr. Hanieh Naderi',
      firstAdvisorEn: 'Dr. Mohammad Bahrami',
      defenseDateEn: 'June 2026',
      citationStyle: 'plainnat-fa',
      fontProfile: 'irfonts',
    },
  },
  {
    id: 'phd',
    outPdf: 'phd-sample.pdf',
    input: {
      ...createDefaultFormInput('phd', 'engineering'),
      firstNameFa: 'امیرحسین',
      lastNameFa: 'حسینی',
      honorificFa: 'پژوهشگر',
      studentId: '810100456',
      titleFa: 'معماری مقیاس‌پذیر استنتاج علّی در شبکه‌های پویای کلان‌مقیاس',
      firstSupervisorFa: 'دکتر رضا محمدی',
      secondSupervisorFa: 'دکتر مریم علوی',
      firstAdvisorFa: 'دکتر سارا پناهی',
      internalJudgeFa: 'دکتر داور داخلی اول',
      secondInternalJudgeFa: 'دکتر داور داخلی دوم',
      externalJudgeFa: 'دکتر داور مدعو اول',
      externalJudgeUniversityFa: 'دانشگاه صنعتی امیرکبیر',
      secondExternalJudgeFa: 'دکتر داور مدعو دوم',
      secondExternalJudgeUniversityFa: 'دانشگاه علم و صنعت ایران',
      graduateDeputyFa: 'دکتر نماینده تحصیلات تکمیلی',
      defenseDateFa: 'بهمن ۱۴۰۵',
      firstNameEn: 'Amirhossein',
      lastNameEn: 'Hosseini',
      titleEn: 'Scalable Causal Inference Architecture in Large-Scale Dynamic Networks',
      firstSupervisorEn: 'Dr. Reza Mohammadi',
      secondSupervisorEn: 'Dr. Maryam Alavi',
      firstAdvisorEn: 'Dr. Sara Panahi',
      defenseDateEn: 'February 2027',
      fontProfile: 'xseries2',
    },
  },
];

for (const spec of sampleSpecs) {
  const workDir = `/tmp/ut-samples/${spec.id}`;
  execSync(`rm -rf ${workDir}`);
  const files = buildThesisProject(spec.input, assets);
  writeVirtualFiles(files, workDir);

  const zipBytes = await createProjectZipBytes(files, `tehran-thesis-${spec.id}`);
  fs.writeFileSync(path.join(samplesDir, `${spec.id}-sample.zip`), zipBytes);

  execSync('bash build.sh', { cwd: workDir, stdio: 'pipe', timeout: 180000 });
  const pdfPath = path.join(workDir, 'main.pdf');
  const destPdf = path.join(samplesDir, spec.outPdf);
  fs.copyFileSync(pdfPath, destPdf);

  const info = execSync(`pdfinfo "${destPdf}"`).toString();
  const pagesMatch = info.match(/Pages:\s+(\d+)/);
  const pages = pagesMatch ? Number(pagesMatch[1]) : 0;
  console.log(`Generated ${spec.outPdf}: ${pages} pages (${Math.round(fs.statSync(destPdf).size / 1024)} KB)`);

  // Render key pages (cover=1, persian title=3, approval=4 or 5, and last page) for visual QA
  const qaDir = `/tmp/pdf-qa/${spec.id}`;
  execSync(`rm -rf ${qaDir} && mkdir -p ${qaDir}`);
  for (const p of [1, 5, 7, 9, pages]) {
    if (p >= 1 && p <= pages) {
      execSync(`pdftoppm -png -r 130 -f ${p} -l ${p} "${destPdf}" "${qaDir}/page"`, { stdio: 'pipe' });
    }
  }
}
