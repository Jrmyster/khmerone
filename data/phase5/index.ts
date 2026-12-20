import {getPractice,practiceLessons} from '../phase3';
import {courses} from '../phase4';
import {vocabulary} from '../phase2/lessons';
import {buildReviewCards,type DiagnosticItem} from '../../lib/personal-learning';
import type {DirectoryCategory} from '../../lib/directory-categories';
import type {Pair} from '../phase3/types';
const diagnosticSelection:readonly [DirectoryCategory,string,string][]=[
 ['english-reading','vocabulary-review','learning-stories'],
 ['science-math-computing','science-measurement','computer-engineering'],
 ['teaching-classroom','teacher-toolkit','learning-live-quiz'],
 ['work-money-skills','spreadsheet-practice','finlitkh'],
 ['health-family','body-works','hygiene-learning'],
 ['cambodia-community-services','cambodia-geography','government-services'],
];
export const diagnosticItems:DiagnosticItem[]=diagnosticSelection.flatMap(([category,a,b])=>[a,b].map((appId,index)=>{const lesson=getPractice(appId);if(!lesson)throw new Error('Missing diagnostic lesson '+appId);return {id:category+':'+index,category,appId,question:lesson.questions[index]};}));
export const reviewCards=buildReviewCards(practiceLessons,courses,vocabulary);
export const schoolConnections:readonly {category:DirectoryCategory;subject:Pair;activity:Pair;url:string;courseId:string}[]=[
 {category:'english-reading',subject:['English Writing','ការសរសេរភាសាអង់គ្លេស'],activity:['After a Khmer One dialogue, read or practise an English lesson and explain one new idea in Khmer.','បន្ទាប់ពីការសន្ទនាក្នុងខ្មែរវ័ន សូមអាន ឬហាត់មេរៀនអង់គ្លេស ហើយពន្យល់គំនិតថ្មីមួយជាខ្មែរ។'],url:'https://schoolconnectcambodia.com/english-writing',courseId:'everyday-english'},
 {category:'science-math-computing',subject:['The Atom','អាតូម'],activity:['Extend a course by choosing a related STEM lesson, drawing a model and explaining the evidence.','ពង្រីកវគ្គដោយជ្រើសមេរៀន STEM ពាក់ព័ន្ធ គូរគំរូ និងពន្យល់ភស្តុតាង។'],url:'https://schoolconnectcambodia.com/chemistry/building-blocks',courseId:'chemistry-foundations'},
 {category:'teaching-classroom',subject:['Geometry lesson for classroom planning','មេរៀនធរណីមាត្រសម្រាប់ផែនការថ្នាក់រៀន'],activity:['Choose one subject lesson, adapt it into a 15-minute class activity and write two checks for understanding.','ជ្រើសមេរៀនមុខវិជ្ជាមួយ កែសម្រួលជាសកម្មភាពថ្នាក់ ១៥ នាទី និងសរសេរសំណួរពិនិត្យការយល់ដឹងពីរ។'],url:'https://schoolconnectcambodia.com/mathematics/geometry',courseId:'bilingual-lesson-design'},
 {category:'work-money-skills',subject:['Robotics','មនុស្សយន្ត'],activity:['Choose a technology topic and sketch a practical school-use prototype with a fictional resource list.','ជ្រើសប្រធានបទបច្ចេកវិទ្យាមួយ ហើយគូរគំរូប្រើក្នុងសាលាជាមួយបញ្ជីធនធានសន្មត។'],url:'https://schoolconnectcambodia.com/robotics',courseId:'digital-confidence'},
 {category:'health-family',subject:['The Respiratory System','ប្រព័ន្ធដង្ហើម'],activity:['Compare a human biology lesson with your labelled body-system diagram. Use it for education, not diagnosis.','ប្រៀបធៀបមេរៀនជីវវិទ្យាមនុស្សជាមួយគំនូសប្រព័ន្ធរាងកាយមានស្លាក។ ប្រើសម្រាប់អប់រំ មិនមែនរោគវិនិច្ឆ័យ។'],url:'https://schoolconnectcambodia.com/science/human-body/respiratory-system',courseId:'human-body-systems'},
 {category:'cambodia-community-services',subject:['School resource map','ផែនទីធនធានសាលារៀន'],activity:['Explore the separate school project and make a fictional learning-resource proposal without personal records.','ស្វែងយល់គម្រោងសាលាដាច់ដោយឡែក ហើយរៀបចំសំណើធនធានសិក្សាសន្មតដោយគ្មានទិន្នន័យផ្ទាល់ខ្លួន។'],url:'https://schoolconnectcambodia.com/#map',courseId:'community-support-networks'},
];
