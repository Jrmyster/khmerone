import { bi } from './catalog';

export const vocabulary=[
 ['school','School','សាលារៀន','We go to school every morning.','យើងទៅសាលារៀនរៀងរាល់ព្រឹក។'],
 ['teacher','Teacher','គ្រូបង្រៀន','The teacher explains the lesson.','គ្រូពន្យល់មេរៀន។'],
 ['question','Question','សំណួរ','Please ask a question.','សូមសួរសំណួរមួយ។'],
 ['answer','Answer','ចម្លើយ','Write your answer here.','សរសេរចម្លើយរបស់អ្នកនៅទីនេះ។'],
 ['read','Read','អាន','Read the story aloud.','អានរឿងឱ្យឮៗ។'],
 ['write','Write','សរសេរ','Write your name.','សរសេរឈ្មោះរបស់អ្នក។'],
 ['listen','Listen','ស្តាប់','Listen to the instructions.','ស្តាប់ការណែនាំ។'],
 ['practice','Practise','ហាត់','We practise English together.','យើងហាត់ភាសាអង់គ្លេសជាមួយគ្នា។'],
 ['water','Water','ទឹក','Plants need water.','រុក្ខជាតិត្រូវការទឹក។'],
 ['cell','Cell','កោសិកា','A cell is a basic unit of life.','កោសិកាជាឯកតាមូលដ្ឋាននៃជីវិត។'],
 ['energy','Energy','ថាមពល','Sunlight provides energy.','ពន្លឺព្រះអាទិត្យផ្ដល់ថាមពល។'],
 ['measure','Measure','វាស់','Measure the length of the table.','វាស់ប្រវែងតុ។'],
 ['mass','Mass','ម៉ាស','We measure mass in grams.','យើងវាស់ម៉ាសជាក្រាម។'],
 ['temperature','Temperature','សីតុណ្ហភាព','The temperature is rising.','សីតុណ្ហភាពកំពុងកើនឡើង។'],
 ['evidence','Evidence','ភស្តុតាង','Use evidence to support an explanation.','ប្រើភស្តុតាងដើម្បីគាំទ្រការពន្យល់។'],
 ['experiment','Experiment','ការពិសោធន៍','We designed an experiment.','យើងបានរៀបចំការពិសោធន៍មួយ។'],
 ['market','Market','ផ្សារ','We buy fruit at the market.','យើងទិញផ្លែឈើនៅផ្សារ។'],
 ['price','Price','តម្លៃ','What is the price of this book?','តើសៀវភៅនេះមានតម្លៃប៉ុន្មាន?'],
 ['change','Change (money)','ប្រាក់អាប់','Here is your change.','នេះជាប្រាក់អាប់របស់អ្នក។'],
 ['travel','Travel','ធ្វើដំណើរ','We travel by bus.','យើងធ្វើដំណើរតាមឡានក្រុង។'],
 ['help','Help','ជួយ','Can you help me?','តើអ្នកអាចជួយខ្ញុំបានទេ?'],
 ['community','Community','សហគមន៍','Our community works together.','សហគមន៍របស់យើងធ្វើការជាមួយគ្នា។'],
 ['healthy','Healthy','មានសុខភាពល្អ','Clean water helps us stay healthy.','ទឹកស្អាតជួយឱ្យយើងមានសុខភាពល្អ។'],
 ['future','Future','អនាគត','We are learning for the future.','យើងកំពុងរៀនសម្រាប់អនាគត។'],
 ['library','Library','បណ្ណាល័យ','We study in the library.','យើងសិក្សាក្នុងបណ្ណាល័យ។'],
 ['compare','Compare','ប្រៀបធៀប','Compare the two answers.','ប្រៀបធៀបចម្លើយទាំងពីរ។'],
 ['explain','Explain','ពន្យល់','Explain your reasoning.','ពន្យល់ការគិតរបស់អ្នក។'],
 ['group','Group','ក្រុម','Work in a small group.','ធ្វើការក្នុងក្រុមតូច។'],
 ['volume','Volume','មាឌ','Measure the volume of water.','វាស់មាឌទឹក។'],
 ['density','Density','ដង់ស៊ីតេ','Density equals mass divided by volume.','ដង់ស៊ីតេស្មើម៉ាសចែកមាឌ។'],
 ['force','Force','កម្លាំង','A force can change motion.','កម្លាំងអាចផ្លាស់ប្តូរចលនា។'],
 ['prediction','Prediction','ការព្យាករ','Make a prediction before testing.','ធ្វើការព្យាករមុនសាកល្បង។'],
 ['budget','Budget','ថវិកា','Make a budget for supplies.','រៀបចំថវិកាសម្រាប់សម្ភារៈ។'],
 ['direction','Direction','ទិសដៅ','Which direction is north?','តើទិសណាជាទិសខាងជើង?'],
 ['cooperate','Cooperate','សហការ','We cooperate to solve a problem.','យើងសហការដើម្បីដោះស្រាយបញ្ហា។'],
 ['resource','Resource','ធនធាន','Share learning resources.','ចែករំលែកធនធានសិក្សា។'],
].map(([id,en,km,exampleEn,exampleKm],index)=>({id,word:bi(en,km),example:bi(exampleEn,exampleKm),topic:index<8||(index>=24&&index<28)?'school':(index>=8&&index<16)||(index>=28&&index<32)?'science':'daily'}));

export const hygieneSteps=[
 {id:'wet',text:bi('Wet hands with clean running water and apply soap.','ធ្វើឱ្យដៃសើមដោយទឹកស្អាតដែលហូរ រួចប្រើសាប៊ូ។')},
 {id:'lather',text:bi('Make a lather; cover palms, backs, between fingers and under nails.','ដុសសាប៊ូឱ្យចេញពពុះលើបាតដៃ ខ្នងដៃ ចន្លោះម្រាមដៃ និងក្រោមក្រចក។')},
 {id:'scrub',text:bi('Scrub for at least 20 seconds.','ដុសដៃយ៉ាងហោចណាស់ ២០ វិនាទី។')},
 {id:'rinse',text:bi('Rinse thoroughly with clean running water.','លាងជម្រះដោយទឹកស្អាតដែលហូរ។')},
 {id:'dry',text:bi('Dry with a clean towel or air dryer.','សម្ងួតដៃដោយកន្សែងស្អាត ឬម៉ាស៊ីនផ្លុំខ្យល់។')},
];
export const hygieneQuestions=[
 {q:bi('You are about to eat lunch. What should you do first?','អ្នកកំពុងត្រៀមញ៉ាំអាហារថ្ងៃត្រង់។ តើអ្នកគួរធ្វើអ្វីមុន?'),options:[bi('Wash hands with soap and clean water','លាងដៃជាមួយសាប៊ូ និងទឹកស្អាត'),bi('Wipe hands on clothes','ជូតដៃនឹងសម្លៀកបំពាក់'),bi('Skip handwashing','រំលងការលាងដៃ')], answer:0,why:bi('Clean hands reduce the risk of transferring germs to food.','ដៃស្អាតជួយកាត់បន្ថយហានិភ័យចម្លងមេរោគទៅអាហារ។')},
 {q:bi('After using the toilet, what habit is important?','បន្ទាប់ពីប្រើបង្គន់ តើទម្លាប់អ្វីសំខាន់?'),options:[bi('Rinse for one second','លាងមួយវិនាទី'),bi('Wash with soap, scrubbing for at least 20 seconds','លាងជាមួយសាប៊ូ ហើយដុសយ៉ាងតិច ២០ វិនាទី'),bi('Only wash if hands look dirty','លាងតែពេលឃើញដៃកខ្វក់')],answer:1,why:bi('Hands can carry germs even when they look clean.','ដៃអាចមានមេរោគ ទោះបីមើលទៅស្អាតក៏ដោយ។')},
 {q:bi('The school handwashing station has no soap. What is a helpful response?','កន្លែងលាងដៃនៅសាលាគ្មានសាប៊ូ។ តើការឆ្លើយតបអ្វីមានប្រយោជន៍?'),options:[bi('Blame another student','បន្ទោសសិស្សផ្សេង'),bi('Ignore the problem','មិនអើពើនឹងបញ្ហា'),bi('Tell a teacher so the school can replenish soap','ប្រាប់គ្រូ ដើម្បីសាលាអាចបន្ថែមសាប៊ូ')],answer:2,why:bi('Access to soap and water is a shared responsibility, not a reason to shame anyone.','ការមានសាប៊ូ និងទឹកជាទំនួលខុសត្រូវរួម មិនមែនជាមូលហេតុបង្អាប់អ្នកណាម្នាក់ទេ។')},
 {q:bi('You cough into a tissue. What next?','អ្នកក្អកក្នុងក្រដាសជូតមាត់។ បន្ទាប់មកធ្វើអ្វី?'),options:[bi('Put the used tissue in a bin and wash hands','ដាក់ក្រដាសប្រើរួចក្នុងធុងសំរាម ហើយលាងដៃ'),bi('Share the tissue','ចែករំលែកក្រដាស'),bi('Leave it on a desk','ទុកលើតុ')],answer:0,why:bi('Disposing of tissues and cleaning hands helps reduce germ spread.','ការបោះក្រដាសប្រើរួច និងលាងដៃជួយកាត់បន្ថយការចម្លងមេរោគ។')},
];

export const provinces=[
 [1,'Banteay Meanchey','បន្ទាយមានជ័យ','northwest'],[2,'Battambang','បាត់ដំបង','northwest'],[3,'Kampong Cham','កំពង់ចាម','central'],[4,'Kampong Chhnang','កំពង់ឆ្នាំង','central'],[5,'Kampong Speu','កំពង់ស្ពឺ','central'],[6,'Kampong Thom','កំពង់ធំ','central'],[7,'Kampot','កំពត','coast'],[8,'Kandal','កណ្ដាល','south'],[9,'Koh Kong','កោះកុង','coast'],[10,'Kratie','ក្រចេះ','east'],[11,'Mondulkiri','មណ្ឌលគិរី','east'],[12,'Phnom Penh','ភ្នំពេញ','central'],[13,'Preah Vihear','ព្រះវិហារ','north'],[14,'Prey Veng','ព្រៃវែង','south'],[15,'Pursat','ពោធិ៍សាត់','northwest'],[16,'Ratanakiri','រតនគិរី','east'],[17,'Siem Reap','សៀមរាប','northwest'],[18,'Preah Sihanouk','ព្រះសីហនុ','coast'],[19,'Stung Treng','ស្ទឹងត្រែង','north'],[20,'Svay Rieng','ស្វាយរៀង','south'],[21,'Takeo','តាកែវ','south'],[22,'Oddar Meanchey','ឧត្តរមានជ័យ','north'],[23,'Kep','កែប','coast'],[24,'Pailin','ប៉ៃលិន','northwest'],[25,'Tbong Khmum','ត្បូងឃ្មុំ','east'],
].map(([n,en,km,region])=>({id:'KH-'+n,name:bi(String(en),String(km)),region:String(region)}));
export const regions:Record<string,ReturnType<typeof bi>>={
 northwest:bi('Northwest & west','ពាយ័ព្យ និងខាងលិច'),north:bi('North','ខាងជើង'),central:bi('Central','កណ្ដាល'),east:bi('East & northeast','ខាងកើត និងឦសាន'),south:bi('South & southeast','ខាងត្បូង និងអាគ្នេយ៍'),coast:bi('Coastal southwest','ឆ្នេរភាគនិរតី'),
};
export const geographyQuestions=[
 {q:bi('Select the capital municipality.','ជ្រើសរាជធានី។'),answer:'KH-12'},
 {q:bi('Find Siem Reap province.','រកខេត្តសៀមរាប។'),answer:'KH-17'},
 {q:bi('Find Stung Treng in the north.','រកខេត្តស្ទឹងត្រែងនៅភាគខាងជើង។'),answer:'KH-19'},
 {q:bi('Find Koh Kong on the southwest coast.','រកខេត្តកោះកុងនៅឆ្នេរភាគនិរតី។'),answer:'KH-9'},
 {q:bi('Find Kampong Chhnang, near Tonle Sap.','រកខេត្តកំពង់ឆ្នាំង នៅជិតទន្លេសាប។'),answer:'KH-4'},
 {q:bi('Find Battambang.','រកខេត្តបាត់ដំបង។'),answer:'KH-2'},
 {q:bi('Find Kampot.','រកខេត្តកំពត។'),answer:'KH-7'},
 {q:bi('Find Mondulkiri.','រកខេត្តមណ្ឌលគិរី។'),answer:'KH-11'},
 {q:bi('Find Kratie.','រកខេត្តក្រចេះ។'),answer:'KH-10'},
 {q:bi('Find Preah Vihear.','រកខេត្តព្រះវិហារ។'),answer:'KH-13'},
 {q:bi('Find Takeo.','រកខេត្តតាកែវ។'),answer:'KH-21'},
 {q:bi('Find Banteay Meanchey.','រកខេត្តបន្ទាយមានជ័យ។'),answer:'KH-1'},
 {q:bi('Find Kampong Thom.','រកខេត្តកំពង់ធំ។'),answer:'KH-6'},
 {q:bi('Find Prey Veng.','រកខេត្តព្រៃវែង។'),answer:'KH-14'},
 {q:bi('Find Kep.','រកខេត្តកែប។'),answer:'KH-23'},
];
