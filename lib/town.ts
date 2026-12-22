export const districts=[
 ['Riverside','មាត់ទន្លេ','river'],['Knowledge','ចំណេះដឹង','study'],['Countryside','ជនបទ','fields']
] as const;
export type Pair=[string,string];
export type Place={id:string;district:number;name:Pair;short:Pair;description:Pair;color:string;x:number;y:number;w:number;h:number;tools:string[]};
function place(id:string,district:number,name:Pair,description:Pair,color:string,x:number,y:number,w:number,h:number,ids:string,short=name):Place{
 return {id,district,name,short,description,color,x,y,w,h,tools:ids.split(' ')};
}
// Percent rectangles follow building footprints, separately from the labels.
export const places=[
 place('market',0,['Market','ផ្សារ'],['Check change, compare prices or run a shop.','គណនាប្រាក់អាប់ ប្រៀបធៀបតម្លៃ ឬគ្រប់គ្រងហាង។'],'#ff91ab',24,65,46,31,'life-market life-groceries life-count life-math life-shop life-price life-stock life-receipt life-menu life-poster life-orders srey-enterprise'),
 place('travel',0,['Transport station','ស្ថានីយដឹកជញ្ជូន'],['Open Khmer Maps, find a bus or plan fuel costs.','បើកផែនទីខ្មែរ រកឡានក្រុង ឬគណនាថ្លៃសាំង។'],'#64eeff',76,63,46,31,'khmer-maps life-bus life-trip life-fuel life-maps life-map life-tuktuk life-service life-signs life-vehicle cambodia-geography',['Travel','ធ្វើដំណើរ']),
 place('bank',0,['Bank','ធនាគារ'],['Plan a budget and practise handling money.','រៀបចំថវិកា និងហាត់គ្រប់គ្រងប្រាក់។'],'#ffda78',17,25,29,30,'life-budget life-goal life-money finlitkh life-salary life-loan life-split life-send life-installments life-payment life-scam'),
 place('services',0,['Public services','សេវាសាធារណៈ'],['Independent guides to forms and services. No applications are submitted.','ការណែនាំឯករាជ្យអំពីបែបបទ និងសេវា។ គ្មានការដាក់ពាក្យទេ។'],'#c1a8ff',51,23,32,36,'government-services ministries social-support life-forms life-nssf interior international-services posts-and-telecommunications inspection community-safety life-alerts life-jobs life-skills life-camcert',['Services','សេវា']),
 place('clinic',0,['Health center','មណ្ឌលសុខភាព'],['Prepare for a visit or learn about health. For education only.','ត្រៀមទៅពិនិត្យសុខភាព ឬរៀនអំពីសុខភាព។ សម្រាប់ការសិក្សាប៉ុណ្ណោះ។'],'#77ffce',85,26,27,28,'life-clinic life-meds life-contact hygiene-learning life-foodsafe chhouk-baby khmercancer body-works atlas-body anatomykh human-atlas khmer-ear-anatomy eye-optics brain-scan-explorer',['Health','សុខភាព']),
 place('school',1,['School','សាលារៀន'],['Plan a lesson, make a quiz or practise for exams.','រៀបចំមេរៀន បង្កើតសំណួរ ឬហាត់ត្រៀមប្រឡង។'],'#ffdc65',18,26,31,34,'teacher-toolkit classroom-tools teacher-audio learning-quiz-maker learning-live-quiz learning-announcements learning-translation learning-exchange life-class life-cpd life-plp school-connect-cambodia khmer-english-exam'),
 place('lab',1,['Science lab','មន្ទីរពិសោធន៍'],['Run an experiment or explore a 3D model.','ធ្វើពិសោធន៍ ឬស្វែងយល់ពីគំរូបីវិមាត្រ។'],'#77fafa',50,23,28,34,'learning-labs virtual-microscope science-measurement phet-math atlas-space atlas-geometry atlas-museum atlas-flight atlas-solar engine-lab codap-evidence-lab world-game',['Science','វិទ្យាសាស្ត្រ']),
 place('library',1,['Library','បណ្ណាល័យ'],['Read a story or practise speaking English.','អានរឿង ឬហាត់និយាយភាសាអង់គ្លេស។'],'#e7b1ff',83,26,31,34,'learning-speaking learning-dictionary learning-stories vocabulary-review life-dictionary life-books life-reading khmer-vocation atlas-words khmer-history-guide'),
 place('tech',1,['Technology center','មជ្ឈមណ្ឌលបច្ចេកវិទ្យា'],['Learn phone basics, typing and computer skills.','រៀនប្រើទូរសព្ទ វាយអក្សរ និងប្រើកុំព្យូទ័រ។'],'#75cfff',23,64,44,32,'life-phone life-chat life-online life-storage life-listen life-dictate typing-garden fast-and-faster computer-engineering khmer-lab-tech atlas-computer spreadsheet-practice life-sisters',['Tech','បច្ចេកវិទ្យា']),
 place('workshop',1,['Workshop','រោងជាង'],['Scan a document, make a PDF or write a CV.','ស្កេនឯកសារ បង្កើត PDF ឬសរសេរប្រវត្តិរូប។'],'#ffb174',76,66,48,35,'document-scanner pdf-tools life-cv image-compressor khmer-keyboard qr-reader life-repair',['Workshop','រោងជាង']),
 place('farm',2,['Farm','កសិដ្ឋាន'],['Keep farm records and plan a harvest.','កត់ត្រាការងារកសិកម្ម និងរៀបចំផែនការប្រមូលផល។'],'#beff71',23,59,45,35,'life-farm life-land life-costs life-harvest life-rice life-weather life-crops life-irrigation life-animals life-buyers life-seed life-pond life-equipment'),
 place('home',2,['Family home','ផ្ទះគ្រួសារ'],['Manage bills, food and family activities.','គ្រប់គ្រងវិក្កយបត្រ អាហារ និងសកម្មភាពគ្រួសារ។'],'#ffc5a1',80,59,39,35,'life-power life-water life-meals life-family life-parenting life-calendar khmer-calendar life-food life-homecare life-materials life-appliance life-solar life-rent atlas-village atlas-tomorrow war-is-dumb',['Home','ផ្ទះ']),
];
// Additional countryside entrances reuse catalog records.
export const extra=[
 place('rice',2,['Rice fields','វាលស្រែ'],['Check the weather, land area and seed needs.','ពិនិត្យអាកាសធាតុ ទំហំដី និងគ្រាប់ពូជ។'],'#ffe88d',23,21,41,29,'life-weather life-rice life-land life-seed life-crops life-irrigation life-harvest'),
 place('village',2,['Community center','មណ្ឌលសហគមន៍'],['Find support and explore village life.','ស្វែងរកជំនួយ និងស្វែងយល់ពីជីវិតក្នុងភូមិ។'],'#91d9ff',76,20,43,29,'social-support school-connect-cambodia community-safety life-alerts atlas-village atlas-tomorrow war-is-dumb',['Village','ភូមិ'])
];
export const destinations=[...places,...extra];
export const guide:[string,string,string,string][]=[
 ['Learn something','រៀនអ្វីថ្មី','library','learning-speaking'],
 ['Prepare a lesson','រៀបចំមេរៀន','school','teacher-toolkit'],
 ['Manage my money','គ្រប់គ្រងប្រាក់','bank','life-budget'],
 ['Prepare a document','រៀបចំឯកសារ','workshop','document-scanner'],
 ['Find a place','រកទីតាំង','travel','khmer-maps'],
 ['Use my phone','ប្រើទូរសព្ទ','tech','life-phone']
];
export const tasks:[string,string,string,string,Pair[]][]=[
 ['veggies','Buy vegetables','ទិញបន្លែ','market',[
 ['Make a shopping list','ធ្វើបញ្ជីទិញទំនិញ'],['Count your riel','រាប់ប្រាក់រៀល'],['Check the price and change','គណនាតម្លៃ និងប្រាក់អាប់']]],
 ['job','Apply for a job','ដាក់ពាក្យរកការងារ','workshop',[
 ['Find a job listing','ស្វែងរកការងារ'],['Prepare your CV','រៀបចំប្រវត្តិរូប'],['Scan your documents','ស្កេនឯកសារ'],['Combine the pages','បញ្ចូលទំព័រជាមួយគ្នា']]],
 ['trip','Travel to another province','ធ្វើដំណើរទៅខេត្តផ្សេង','travel',[
 ['Find the route','រកផ្លូវ'],['Estimate fuel costs','គណនាថ្លៃសាំង'],['Compare travel options','ប្រៀបធៀបជម្រើសធ្វើដំណើរ']]],
 ['exam','Prepare for an English exam','ត្រៀមប្រឡងភាសាអង់គ្លេស','school',[
 ['Review vocabulary','រំលឹកពាក្យ'],['Practise speaking','ហាត់និយាយ'],['Try exam questions','ហាត់ឆ្លើយសំណួរប្រឡង']]],
 ['shop','Start a small business','ចាប់ផ្ដើមអាជីវកម្មតូច','market',[
 ['Record inventory','កត់ត្រាស្តុក'],['Set a selling price','កំណត់តម្លៃលក់'],['Track sales and profit','តាមដានការលក់ និងចំណេញ']]],
 ['teach','Teach a class','បង្រៀនក្នុងថ្នាក់','school',[
 ['Prepare a lesson and worksheet','រៀបចំមេរៀន និងសន្លឹកកិច្ចការ'],['Create listening audio','បង្កើតសំឡេងសម្រាប់ស្ដាប់'],['Make a listening quiz','បង្កើតសំណួរស្ដាប់']]],
 ['rice','Manage a rice farm','គ្រប់គ្រងស្រែ','farm',[
 ['Estimate field area','គណនាទំហំស្រែ'],['Record expenses','កត់ត្រាចំណាយ'],['Plan the harvest','រៀបចំផែនការប្រមូលផល']]]
];
export const steps:Record<string,string[]>={
 veggies:['life-groceries','life-count','life-market'], job:['life-jobs','life-cv','document-scanner','pdf-tools'],
 trip:['khmer-maps','life-fuel','life-trip'],exam:['vocabulary-review','learning-speaking','khmer-english-exam'],
 shop:['life-stock','life-price','life-shop'],teach:['teacher-toolkit','teacher-audio','learning-quiz-maker'],rice:['life-land','life-costs','life-harvest']
};
export const categoryPlaces=['library','lab','school','bank','clinic','services'];
