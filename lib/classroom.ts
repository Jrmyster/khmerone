import type { AppEntry } from '../types/app';
import { normalizeText } from './search';

export const intents = [
  [
    'prepare a lesson|plan a lesson|lesson plan|worksheet|worksheets|teach english|រៀបចំមេរៀន|កិច្ចតែងការ|ផែនការមេរៀន|សន្លឹកកិច្ចការ',
    'teacher-toolkit learning-quiz-maker teacher-audio',
  ],
  [
    'learn english|speaking|pronunciation|រៀនអង់គ្លេស|និយាយអង់គ្លេស|បញ្ចេញសំឡេង',
    'learning-speaking learning-stories khmer-vocation',
  ],
  ['read together|story|read a book|អានរឿង|អានសៀវភៅ', 'learning-stories life-reading life-books'],
  ['audio|mp3|read aloud|អានឮៗ|សំឡេង', 'teacher-audio life-listen learning-quiz-maker'],
  ['make a quiz|create a quiz|ប្រឡង|បង្កើតសំណួរ', 'learning-quiz-maker learning-live-quiz teacher-toolkit'],
  ['timer|make groups|ចែកក្រុម|កំណត់ម៉ោង', 'classroom-tools life-class'],
  ['attendance|roll call|វត្តមាន', 'life-class classroom-tools'],
  ['maths practice|learn math|practice math|រៀនគណិតវិទ្យា', 'life-math phet-math atlas-geometry'],
  ['cells|tissues|កោសិកា|ជាលិកា', 'virtual-microscope body-works learning-dictionary'],
  ['electricity bill|ថ្លៃភ្លើង', 'life-power life-appliance life-solar'],
  ['sell at market|give change|ប្រាក់អាប់', 'life-market life-count life-shop'],
  ['job search|find work|រកការងារ', 'life-jobs life-cv life-skills'],
  ['phone skills|ស្មាតហ្វូន|ប្រើទូរស័ព្ទ', 'life-phone life-chat life-online'],
  ['find a map|khmer maps|directions|ផែនទីខ្មែរ|ទិសដៅ', 'khmer-maps life-map cambodia-geography'],
  ['offline|ក្រៅបណ្ដាញ', 'teacher-toolkit life-math virtual-microscope'],
  ['translate|បកប្រែ', 'learning-translation learning-dictionary'],
  ['learn science|teach science|រៀនវិទ្យាសាស្ត្រ', 'learning-labs science-measurement virtual-microscope'],
];
export const suggestions = (q: string) => {
  const s = normalizeText(q).trim();
  if (!s) return [];
  return (
    intents.find(([words]) => words.split('|').some((w) => s.includes(normalizeText(w))))?.[1].split(' ') ||
    []
  );
};
export const featuredTeachers =
  'teacher-toolkit classroom-tools learning-quiz-maker learning-live-quiz life-class teacher-audio learning-announcements learning-translation'.split(
    ' ',
  );
export const phones =
  'life-phone life-chat life-map life-payment life-dictate life-listen life-online life-storage life-forms'.split(
    ' ',
  );
export const schoolTools = new Set([
  ...featuredTeachers,
  ...'learning-exchange learning-stories learning-dictionary school-connect-cambodia document-scanner image-compressor pdf-tools phet-math learning-labs life-reading life-books life-math life-family life-cpd life-plp life-sisters virtual-microscope codap-evidence-lab vocabulary-review science-measurement cambodia-geography khmer-maps hygiene-learning spreadsheet-practice'.split(
    ' ',
  ),
]);
const advanced =
  'brain-scan-explorer eye-optics codap-evidence-lab atlas-flight atlas-solar atlas-tomorrow computer-engineering engine-lab khmer-lab-tech human-atlas'.split(
    ' ',
  );
const practical =
  'life-loan life-installments life-send life-orders life-vehicle life-equipment life-rent life-jobs life-skills life-nssf life-cpd life-parenting life-clinic life-meds life-service life-tuktuk life-salary life-cv life-shop life-solar life-price life-buyers life-pond life-homecare inspection international-services social-support interior ministries posts-and-telecommunications government-services teacher-audio learning-translation learning-announcements learning-exchange'.split(
    ' ',
  );
export function courseLevels(a: AppEntry): AppEntry['grades'] {
  if (advanced.includes(a.id)) return ['high-school', 'vocational-adult'];
  if (practical.includes(a.id)) return ['vocational-adult'];
  if (['life-plp', 'life-reading', 'life-family', 'life-books'].includes(a.id))
    return ['primary', 'lower-secondary'];
  if (a.grades.includes('primary') && !schoolTools.has(a.id)) return ['primary', 'lower-secondary'];
  return a.grades;
}
export function pack(a: AppEntry, km: boolean) {
  const label = (e: string, k: string) => (km ? k : e);
  if (a.guideProvider || a.url?.startsWith('https'))
    return label('Provider access · check data and sign-in', 'សេវាខាងក្រៅ · ពិនិត្យអ៊ីនធឺណិត និងការចូល');
  if (a.id.startsWith('life-') && !['life-listen', 'life-dictate'].includes(a.id))
    return label('Everyday HTML kit · 62 tools · ~360 KB', 'កញ្ចប់ HTML ប្រចាំថ្ងៃ · ៦២ ឧបករណ៍ · ~360 KB');
  if (a.id.startsWith('atlas-'))
    return label('Save this 3D lesson separately', 'រក្សាមេរៀន 3D នេះដាច់ដោយឡែក');
  if (['learning-labs', 'eye-optics'].includes(a.id))
    return label(
      'Learning Labs pack · ~4.3 MB · audio separate',
      'កញ្ចប់មន្ទីរពិសោធន៍ · ~4.3 MB · សំឡេងដាច់ដោយឡែក',
    );
  const size: Record<string, string> = {
    'virtual-microscope': '6.8 MB',
    'brain-scan-explorer': '7 MB',
    'body-works': '140 KB',
  };
  if (size[a.id]) return label('Separate download · ~', 'ទាញយកដាច់ដោយឡែក · ~') + size[a.id];
  if (a.id === 'teacher-toolkit')
    return label('Separate download inside this tool', 'ទាញយកដាច់ដោយឡែកក្នុងឧបករណ៍នេះ');
  return label('Open online · print the activity first', 'បើកពេលមានអ៊ីនធឺណិត · បោះពុម្ពសកម្មភាពជាមុន');
}
