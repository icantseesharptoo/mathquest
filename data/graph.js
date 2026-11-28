/* Topic map: which topics each topic builds on, and the careers the last topics lead to.
   Keys are '<course>-<topic number>', the same numbers as the topic cards (y8-5 = Year 8, topic 5).
   A topic with no entry here is a starting point (a root of the tree). */
window.TOPIC_DEPS={
  // ---- Year 8: number
  'y8-2':['y8-1'],'y8-3':['y8-1'],'y8-4':['y8-3'],'y8-5':['y8-1'],'y8-6':['y8-2'],'y8-7':['y8-1'],'y8-8':['y8-7'],'y8-9':['y8-7'],
  // ---- algebra
  'y8-10':['y8-5'],'y8-11':['y8-10'],'y8-12':['y8-11'],'y8-13':['y8-11','y8-5'],'y8-14':['y8-10'],'y8-15':['y8-13','y8-17'],'y8-16':['y8-12','y8-2'],
  'y8-17':['y8-11','y8-14'],'y8-18':['y8-17'],
  // ---- sequences
  'y8-19':['y8-1'],'y8-20':['y8-19','y8-13'],'y8-21':['y8-20','y8-17'],'y8-22':['y8-20'],
  // ---- geometry and 3D shapes
  'y8-24':['y8-23'],'y8-25':['y8-23'],'y8-26':['y8-25'],'y8-27':['y8-24'],'y8-29':['y8-23'],
  'y8-30':['y8-25'],'y8-31':['y8-30','y8-3'],'y8-32':['y8-30'],'y8-33':['y8-31','y8-32'],
  // ---- linear graphs
  'y8-34':['y8-13','y8-28'],'y8-35':['y8-34'],'y8-36':['y8-35'],
  // ---- percentages, ratio
  'y8-37':['y8-6'],'y8-38':['y8-37'],'y8-39':['y8-38','y8-3'],'y8-40':['y8-2'],'y8-41':['y8-40'],'y8-42':['y8-41'],
  // ---- statistics and probability
  'y8-44':['y8-43','y8-5'],'y8-45':['y8-44'],'y8-46':['y8-45','y8-23'],'y8-47':['y8-44','y8-46'],
  'y8-48':['y8-6'],'y8-49':['y8-48'],'y8-50':['y8-48'],'y8-51':['y8-50'],
  // ---- Year 10: number
  'y10-1':['y8-1'],'y10-2':['y8-2','y10-1'],'y10-3':['y8-8','y8-3'],'y10-4':['y8-4'],'y10-5':['y8-5'],'y10-6':['y8-9'],'y10-7':['y8-42'],'y10-8':['y8-38'],
  'y10-9':['y8-7'],'y10-10':['y8-39','y10-8'],
  // ---- algebra
  'y10-11':['y8-13'],'y10-12':['y8-17','y10-11'],'y10-13':['y10-12'],'y10-14':['y8-17'],'y10-15':['y8-12','y10-5'],'y10-16':['y10-4','y8-11'],'y10-17':['y10-15'],
  'y10-18':['y10-17','y8-16'],'y10-19':['y8-22'],'y10-20':['y8-34'],'y10-21':['y10-20','y8-35'],
  // ---- graphs
  'y10-22':['y10-21'],'y10-23':['y10-22'],'y10-24':['y10-22','y10-16'],'y10-25':['y10-24','y10-18'],'y10-26':['y10-25','y10-13'],'y10-27':['y10-26'],
  // ---- coordinate geometry
  'y10-28':['y10-20'],'y10-29':['y10-28'],'y10-30':['y10-29'],'y10-31':['y10-30','y10-13'],
  // ---- trigonometry
  'y10-32':['y8-4'],'y10-33':['y10-32','y8-27'],'y10-34':['y10-32'],'y10-35':['y10-34','y8-15'],'y10-36':['y10-35','y8-27'],'y10-37':['y10-35'],
  // ---- measurement and 3D shapes
  'y10-38':['y8-8'],'y10-39':['y8-25'],'y10-40':['y10-39'],'y10-41':['y10-40'],'y10-42':['y8-33','y10-41'],'y10-43':['y10-42'],'y10-44':['y10-43'],'y10-45':['y10-44'],
};
// the leaves of the tree: where the maths is used at work
window.CAREERS=[
  {id:'ml',icon:'🤖',name:'Machine learning engineer',text:'Teaches computers to find patterns in data: graphs, powers, probability and statistics.',needs:['y8-51','y8-47','y10-31','y10-27','y10-16','y10-3']},
  {id:'data',icon:'📊',name:'Data analyst',text:'Turns tables of numbers into charts and decisions for a business.',needs:['y8-47','y8-51','y8-38','y10-23']},
  {id:'acc',icon:'🧾',name:'Accountant',text:'Keeps the money of a company or a family in order: percentages, interest and rounding.',needs:['y10-10','y10-8','y10-6','y10-7']},
  {id:'dev',icon:'💻',name:'Software developer',text:'Writes programs: rules with letters, patterns and step-by-step solving.',needs:['y10-19','y10-14','y8-21','y10-13','y8-18','y10-2']},
  {id:'eng',icon:'⚙️',name:'Engineer',text:'Designs bridges, engines and machines: trigonometry, volumes and standard form.',needs:['y10-37','y10-45','y10-3','y10-27']},
  {id:'arch',icon:'🏛️',name:'Architect',text:'Draws buildings to scale: angles, constructions, areas and volumes.',needs:['y10-45','y10-36','y8-29','y10-41','y8-41','y8-26']},
  {id:'econ',icon:'📈',name:'Economist',text:'Studies prices and markets with graphs where lines meet, interest and data.',needs:['y10-10','y10-26','y8-47']},
  {id:'act',icon:'🛡️',name:'Actuary (insurance)',text:'Works out risk and the price of insurance with probability and interest.',needs:['y8-51','y8-49','y10-10']},
  {id:'pilot',icon:'✈️',name:'Pilot and navigator',text:'Finds the way with bearings, Pythagoras, speed and time.',needs:['y10-36','y10-33','y10-9','y10-7']},
  {id:'game',icon:'🎮',name:'Game developer',text:'Moves and turns things on screen with coordinates, transformations and trigonometry.',needs:['y8-28','y10-34','y10-28','y10-25']},
  {id:'med',icon:'🩺',name:'Doctor, nurse and pharmacist',text:'Works out doses with ratio, units and averages.',needs:['y10-7','y10-38','y8-44','y8-15']},
  {id:'log',icon:'🚚',name:'Logistics manager',text:'Plans deliveries: timetables, rates, real-life graphs and volumes of boxes.',needs:['y10-9','y10-7','y8-36','y8-33']},
];
