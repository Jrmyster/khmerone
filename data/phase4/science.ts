import {course as c,step as s} from './types';
export const scienceCourses=[
c('math-data-evidence','science-math-computing','intermediate',
 ['Mathematics, graphs & evidence','គណិតវិទ្យា ក្រាប និងភស្តុតាង'],
 ['Work with quantities, relationships and evidence from data.','ធ្វើការជាមួយបរិមាណ ទំនាក់ទំនង និងភស្តុតាងពីទិន្នន័យ។'],
 ['Represent a relationship in a table and graph, then describe what the data supports.','តំណាងទំនាក់ទំនងក្នុងតារាង និងក្រាប រួចពណ៌នាអ្វីដែលទិន្នន័យគាំទ្រ។'],
 [
 s('science-measurement',15,['Convert three measurements into matching units before comparing them.','បម្លែងរង្វាស់បីទៅឯកតាដូចគ្នាមុនប្រៀបធៀប។'],['A conversion table with units.','តារាងបម្លែងមានឯកតា។']),
 s('phet-math',25,['Use a suitable math simulation or the companion proportional table. Predict and check two new values.','ប្រើការក្លែងធ្វើគណិតវិទ្យាសមស្រប ឬតារាងសមាមាត្រជំនួយ។ ព្យាករ និងពិនិត្យតម្លៃថ្មីពីរ។'],['A table and graph of a proportional relationship.','តារាង និងក្រាបទំនាក់ទំនងសមាមាត្រ។']),
 s('spreadsheet-practice',20,['Create formula results in the practice sheet. Change one input and compare the result before and after.','បង្កើតលទ្ធផលរូបមន្តក្នុងតារាងហាត់។ ប្តូរធាតុចូលមួយ និងប្រៀបធៀបលទ្ធផលមុននិងក្រោយ។'],['A checked formula and sensitivity observation.','រូបមន្តបានពិនិត្យ និងការសង្កេតផលប៉ះពាល់។']),
 s('codap-evidence-lab',25,['Plot the synthetic practice data or draw the companion points. Describe the trend without claiming that correlation proves causation.','គូរក្រាបទិន្នន័យហាត់សិប្បនិម្មិត ឬចំណុចមេរៀនជំនួយ។ ពណ៌នានិន្នាការដោយមិនអះអាងថាសហសម្ព័ន្ធបញ្ជាក់បុព្វហេតុ។'],['A labelled plot with an evidence-based explanation.','ក្រាបមានស្លាក និងការពន្យល់ផ្អែកលើភស្តុតាង។'])
 ],['Make a fictional data table of study time and practice scores. Graph it, state a pattern and identify one alternative explanation. Use invented numbers only.','បង្កើតតារាងទិន្នន័យគំរូពេលសិក្សា និងពិន្ទុហាត់។ គូរក្រាប ប្រាប់លំនាំ និងកំណត់ការពន្យល់ជំនួសមួយ។ ប្រើលេខសន្មតប៉ុណ្ណោះ។'],
 [['Use consistent units and label both axes.','ប្រើឯកតាស្របគ្នា និងដាក់ស្លាកអ័ក្សទាំងពីរ។'],['Explain one calculation and graph pattern.','ពន្យល់ការគណនាមួយ និងលំនាំក្រាប។'],['State a limitation without implying causation.','ប្រាប់ដែនកំណត់ដោយមិនបញ្ជាក់បុព្វហេតុ។']]),
c('chemistry-foundations','science-math-computing','intermediate',
 ['Chemistry foundations: measurement & molecules','មូលដ្ឋានគីមី៖ រង្វាស់ និងម៉ូលេគុល'],
 ['Connect measurement, molecular models and scientific explanations.','ភ្ជាប់រង្វាស់ គំរូម៉ូលេគុល និងការពន្យល់វិទ្យាសាស្ត្រ។'],
 ['Use units, density, concentration and models to explain observations without doing hazardous experiments.','ប្រើឯកតា ដង់ស៊ីតេ កំហាប់ និងគំរូដើម្បីពន្យល់ការសង្កេត ដោយមិនធ្វើពិសោធន៍គ្រោះថ្នាក់។'],
 [
 s('learning-dictionary',15,['Define atom, molecule, mass and volume using the glossary or companion activity; distinguish a definition from an observation.','កំណត់និយមន័យអាតូម ម៉ូលេគុល ម៉ាស និងមាឌដោយបញ្ជីពាក្យ ឬមេរៀនជំនួយ។ បែងចែកនិយមន័យពីការសង្កេត។'],['A four-term glossary and observation.','បញ្ជីពាក្យបួន និងការសង្កេតមួយ។']),
 s('science-measurement',25,['Practise density and molarity using fictional values. Explain what dividing mass or amount of substance by volume means.','ហាត់ដង់ស៊ីតេ និងកំហាប់ម៉ូលដោយតម្លៃសន្មត។ ពន្យល់អត្ថន័យនៃការចែកម៉ាស ឬបរិមាណសារធាតុដោយមាឌ។'],['Two worked calculations with correct units.','ការគណនាមានវិធីធ្វើពីរ និងឯកតាត្រឹមត្រូវ។']),
 s('learning-labs',25,['Explore a molecular model if available. Sketch two structures, compare their shapes and explain one simplification of the model. Otherwise use the companion model activity.','ស្វែងយល់គំរូម៉ូលេគុលបើអាច។ គូររចនាសម្ព័ន្ធពីរ ប្រៀបធៀបរាង និងពន្យល់ការសម្រួលមួយនៃគំរូ។ បើមិនអាច ប្រើសកម្មភាពគំរូជំនួយ។'],['Two labelled sketches and a model limitation.','គំនូរមានស្លាកពីរ និងដែនកំណត់គំរូមួយ។']),
 s('virtual-microscope',20,['Compare two teaching images. Discuss how models, images and calibrated measurements answer different questions.','ប្រៀបធៀបរូបភាពសិក្សាពីរ។ ពិភាក្សាថាគំរូ រូបភាព និងរង្វាស់មានការក្រិតឆ្លើយសំណួរផ្សេងគ្នាយ៉ាងដូចម្តេច។'],['A short observation and explanation separated from one another.','ការសង្កេត និងការពន្យល់ខ្លីដែលបែងចែកពីគ្នា។'])
 ],['Create a paper or digital “measurement to molecule” poster: a worked density calculation, a molecular sketch and a statement about what the model cannot show.','បង្កើតផ្ទាំងក្រដាស ឬឌីជីថល «រង្វាស់ទៅម៉ូលេគុល»៖ ការគណនាដង់ស៊ីតេ គំនូរម៉ូលេគុល និងសេចក្តីថ្លែងអំពីអ្វីដែលគំរូមិនអាចបង្ហាញ។'],
 [['Show calculation steps and units.','បង្ហាញជំហានគណនា និងឯកតា។'],['Label model components and distinguish model from reality.','ដាក់ស្លាកផ្នែកគំរូ និងបែងចែកគំរូពីការពិត។'],['Explain a limitation or uncertainty.','ពន្យល់ដែនកំណត់ ឬភាពមិនប្រាកដមួយ។']]),
c('computing-engineering','science-math-computing','intermediate',
 ['Computing & engineering: systems at work','កុំព្យូទ័រ និងវិស្វកម្ម៖ ប្រព័ន្ធដំណើរការ'],
 ['Explore logic, hardware, code and mechanisms.','ស្វែងយល់ឡូជីខល គ្រឿងរឹង កូដ និងយន្តការ។'],
 ['Describe an engineering system as inputs, processes and outputs, and test a simple model.','ពណ៌នាប្រព័ន្ធវិស្វកម្មជាធាតុចូល ដំណើរការ និងលទ្ធផល ហើយសាកល្បងគំរូសាមញ្ញ។'],
 [
 s('computer-engineering',25,['Test AND and XOR for all four pairs of binary inputs. Explain how outputs depend on the rule.','សាកល្បង AND និង XOR សម្រាប់គូធាតុចូលគោលពីរទាំងបួន។ ពន្យល់របៀបលទ្ធផលអាស្រ័យលើច្បាប់។'],['Two completed truth tables.','តារាងតម្លៃពិតពីរដែលបានបំពេញ។']),
 s('khmer-lab-tech',20,['Sketch a computer’s information flow: storage, RAM, CPU and display. Use the original resource if available or its local companion.','គូរលំហូរព័ត៌មានកុំព្យូទ័រ៖ ផ្ទុក RAM CPU និងអេក្រង់។ ប្រើធនធានដើមបើអាច ឬមេរៀនជំនួយក្នុងខ្មែរវ័ន។'],['A labelled information-flow diagram.','ដ្យាក្រាមលំហូរព័ត៌មានមានស្លាក។']),
 s('learning-labs',20,['Choose a coding or interactive maths model and predict the effect of changing one input. Compare it with output.','ជ្រើសគំរូកូដ ឬគណិតវិទ្យាអន្តរកម្ម និងព្យាករផលនៃការប្តូរធាតុចូលមួយ។ ប្រៀបធៀបនឹងលទ្ធផល។'],['A prediction, test and revised explanation.','ការព្យាករ ការសាកល្បង និងការពន្យល់កែសម្រួល។']),
 s('engine-lab',25,['Pause the engine model at each stroke. Track piston motion and describe how a repeating cycle transfers energy. Use the companion if the 3D view cannot load.','ផ្អាកគំរូម៉ាស៊ីននៅវគ្គនីមួយៗ។ តាមដានចលនាពីស្តុង និងពណ៌នារបៀបវដ្តផ្ទេរថាមពល។ ប្រើមេរៀនជំនួយបើទិដ្ឋភាព 3D មិនដំណើរការ។'],['A four-stroke sequence with arrows.','លំដាប់ម៉ាស៊ីនបួនវគ្គមានព្រួញ។'])
 ],['Draw two systems, a computer and an engine. Label inputs, components, outputs and one comparison of their operation.','គូរប្រព័ន្ធពីរ កុំព្យូទ័រ និងម៉ាស៊ីន។ ដាក់ស្លាកធាតុចូល គ្រឿងបន្លាស់ លទ្ធផល និងការប្រៀបធៀបដំណើរការមួយ។'],
 [['Identify inputs and outputs for both systems.','កំណត់ធាតុចូល និងលទ្ធផលប្រព័ន្ធទាំងពីរ។'],['Explain one component in each.','ពន្យល់គ្រឿងបន្លាស់មួយក្នុងប្រព័ន្ធនីមួយៗ។'],['Use evidence from a tested model.','ប្រើភស្តុតាងពីគំរូដែលបានសាកល្បង។']]),
];
