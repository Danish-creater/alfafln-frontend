import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

/** Hindi first, English second — every string has both. Content from the API carries its own *_hi / *_en. */
const en = {
  app: { name: 'ALfA FLN', tagline: 'Every child matters' },
  common: {
    hello: 'Namaste, {{name}} ji',
    save: 'Save', cancel: 'Cancel', close: 'Close', edit: 'Edit', add: 'Add', delete: 'Delete', search: 'Search',
    loading: 'Loading…', none: 'Nothing here yet', retry: 'Try again', yes: 'Yes', no: 'No', all: 'All',
    active: 'Active', inactive: 'Inactive', status: 'Status', actions: 'Actions', back: 'Back', next: 'Next',
    prev: 'Previous', page_of: 'Page {{page}} of {{pages}}', total: '{{count}} records', language: 'हिंदी',
    saved: 'Saved', deactivate: 'Deactivate', confirm: 'Are you sure?', required: 'Required',
  },
  auth: {
    mobile: 'Mobile number', password: 'Password', sign_in: 'Sign in', signing_in: 'Signing in…',
    forgot: 'Forgot password?', username_hint: 'Your username is your 10-digit mobile number',
    forgot_title: 'Reset your password', forgot_lead: 'We will send a 6-digit OTP to your mobile.',
    send_otp: 'Send OTP', otp: 'OTP', new_password: 'New password', confirm_password: 'Confirm new password',
    reset: 'Set new password', otp_sent: 'OTP sent to {{mobile}}', resend: 'Send again', resend_in: 'Send again in {{s}} s',
    reset_done: 'Password changed. Sign in with the new password.', back_to_login: 'Back to sign in',
    mismatch: 'The two passwords do not match', min6: 'At least 6 characters', sign_out: 'Sign out',
    debug_otp: 'Test mode: OTP is {{otp}}',
    bubble: 'Namaste! We are Tina and Toto. Sign in with your mobile number.',
  },
  nav: {
    dashboard: 'Reports', masters: 'Masters', users: 'Accounts', account: 'My account', states: 'States',
    districts: 'Districts', blocks: 'Blocks', clusters: 'Clusters', schools: 'Schools', programmes: 'Programmes',
    subjects: 'Subjects', academic_years: 'Academic years', home: 'Home', places: 'Places', settings: 'Settings',
  },
  roles: {
    superadmin: 'Super admin', state_admin: 'State officer', district_admin: 'District officer', block_admin: 'Block officer',
    cluster_admin: 'Cluster officer', principal: 'Principal', teacher: 'Teacher', student: 'Student (family)',
  },
  levels: { all: 'All states', state: 'State', district: 'District', block: 'Block', cluster: 'Cluster', school: 'School', teacher: 'Teacher' },
  fields: {
    name: 'Name', name_hi: 'Name in Hindi', code: 'Code', udise_code: 'UDISE code', school_type: 'School type',
    head_teacher: 'Head teacher', teachers_count: 'Teachers', students_count: 'Students (gr. 1–5)', programme: 'Programme',
    note: 'Note', email: 'Email', role: 'Role', place: 'Place', last_login: 'Last sign-in', never: 'Never',
    label: 'Label', starts_on: 'Starts', ends_on: 'Ends', is_current: 'Current year', name_en: 'Name (English)',
    geography: 'Geography label', counts: 'Contains',
  },
  users: {
    title: 'Accounts', add: 'Add account', default_pw: 'Default password', default_pw_note: 'New accounts sign in with their mobile number and the password {{pw}}.',
    reset_pw: 'Reset password', reset_pw_q: 'Reset {{name}}’s password to the default?', reset_pw_done: 'Password reset to {{pw}}',
    created: 'Account created. Username {{mobile}}, password {{pw}}', suspend: 'Suspend', activate: 'Activate',
    remove: 'Remove account', remove_q: 'Remove {{name}}? They will no longer be able to sign in.', still_default: 'Still on default password', status: 'Sign-in', switched_on: 'Switched on', switched_off: 'Switched off', import: 'Import teachers (CSV)', switch_on_all: 'Switch on {{count}}', switch_on_q: 'Switch on all {{count}} accounts shown? They can sign in straight away with their mobile number and alfafln.', switch_on_done: '{{count}} accounts switched on', pick_district: 'Choose a district to switch accounts on together',
    filter_role: 'All roles',
  },
  masters: {
    add: 'Add {{what}}', edit: 'Edit {{what}}', readonly: 'Only the super admin can change masters. You can view your area.',
    deactivate_q: 'Deactivate {{name}}? It stays in history but disappears from lists.',
    parent_first: 'Choose the {{what}} first',
  },
  content: {
    title: 'Teaching content', books: 'Books', book: 'Book', levels: 'Levels', level: 'Level', pages: 'Pages', page: 'Page',
    page_notes: 'Page notes', page_note: 'page note', activities: 'Class & home activities', activity: 'activity', setting: 'Where',
    in_class: 'In class', at_home: 'At home', demo_lines: 'Demo dialogue', demo_line: 'demo line', games: 'Games', game: 'game',
    quiz_sets: 'Quizzes', quiz_set: 'Quiz', questions: 'Questions', question: 'question', house: 'ALfA House', house_part: 'House part',
    lookfors: 'Look-fors', lookfor: 'look-for', lines: 'Tina-Toto lines', line: 'line', unit: 'Unit', unit_hi: 'Unit (Hindi)', unit_en: 'Unit (English)',
    color: 'Colour', tag: 'Tag', text: 'Text', text_hi: 'Text (Hindi)', text_en: 'Text (English)', order: 'Order', pass_mark: 'Pass mark',
    theme_hi: 'Theme (Hindi)', theme_en: 'Theme (English)', correct: 'Correct option', difficulty: 'Difficulty',
    question_hi: 'Question (Hindi)', question_en: 'Question (English)',
    opt1_hi: 'Option 1 (Hindi)', opt1_en: 'Option 1 (English)', opt2_hi: 'Option 2 (Hindi)', opt2_en: 'Option 2 (English)',
    opt3_hi: 'Option 3 (Hindi)', opt3_en: 'Option 3 (English)', opt4_hi: 'Option 4 (Hindi)', opt4_en: 'Option 4 (English)',
    story_hi: 'Story (Hindi)', story_en: 'Story (English)', why_hi: 'Why (Hindi)', why_en: 'Why (English)',
    trap_hi: 'Common mistake (Hindi)', trap_en: 'Common mistake (English)', do_hi: 'Do (Hindi)', do_en: 'Do (English)',
    dont_hi: "Don't (Hindi)", dont_en: "Don't (English)", icon: 'Icon', kind: 'Kind', short_hi: 'Short name (Hindi)',
    description: 'What it is', why: 'Why it matters', delete_q: 'Delete this entry? Teachers will no longer see it.',
    quiz_note: 'Open a quiz to edit its questions and options. Pass marks of the ALfA House quiz (8) and level quiz (6) are fixed in the app.',
    lines_note: 'Changing a line changes the words on screen; the recorded voice stays the same until new audio is uploaded.',
  },
  import: {
    button: 'Import schools (CSV)', title: 'Import the school list',
    help: 'Choose the school list CSV (columns state, district, block, cluster, school_name, udise_code …). New states, districts, blocks, clusters and schools are added; schools already here (same UDISE) are updated, never duplicated.',
    file: 'CSV file', found: '{{count}} schools found', continue: 'the last run stopped after {{done}} — it continues from there',
    resume_btn: 'Continue: import the remaining {{count}}', keep_open: 'Keep this tab open and the computer awake until it says Done. If it stops, choose the same file again: it continues where it stopped.', start: 'Import {{count}} schools', missing: 'This file is missing columns: {{cols}}',
    resume: 'what was sent before stays; choose the file again and import to continue (nothing is duplicated).',
    result: 'Done: {{n}} new schools, {{u}} updated · {{s}} states, {{d}} districts, {{b}} blocks, {{c}} clusters added · {{dup}} repeated UDISE codes kept without the code · {{skip}} rows skipped.',
  },
  import_t: {
    title: 'Import teachers', file: 'CSV file', found: '{{count}} teachers found', continue: 'the last run stopped after {{done}} — it continues from there',
    help: 'Choose the teacher list CSV (columns name, mobile, school_code, and optionally role = teacher or principal, email). Each teacher gets a login at the school with that UDISE (or temporary code): username = mobile, password alfafln. New accounts are created switched off; switch them on from Accounts when a district is ready. Mobiles that already have an account are left as they are.',
    keep_open: 'Keep this tab open and the computer awake until it says Done. If it stops, choose the same file again: it continues where it stopped.', start: 'Import {{count}} teachers', missing: 'This file is missing columns: {{cols}}',
    resume: 'what was sent before stays; choose the file again and import to continue (nothing is duplicated).',
    result: 'Done: {{n}} accounts created (switched off) · {{e}} mobiles already had an account · {{ns}} school codes not found (import the schools first) · {{bad}} rows without a valid mobile or school code.',
  },
  reports: {
    title: 'Progress report', period: 'Last {{days}} days', schools: 'Schools', principals: 'Principals', teachers: 'Teachers',
    logged_in: 'Signed in at least once', active7: 'Active in last 7 days', students: 'Students on the app', enrolled: 'Enrolled (gr. 1–5)',
    lessons: 'Lessons taught', home_sends: 'Practice sent home', practice: 'Practice rounds', quizzes: 'Teacher quizzes passed',
    breakdown: 'By {{level}}', open: 'Open', unassigned: 'Not assigned', active_days: 'Active days', last_active: 'Last active',
    empty_activity: 'Activity numbers fill in as teachers start using the app.', coverage: 'Teacher sign-in coverage',
    units: '{{districts}} districts · {{blocks}} blocks · {{clusters}} clusters',
    accuracy: 'Practice answers correct', kids_practising: 'Children practising at home', stars: 'Stars (taught + sent home)',
    attendance: 'Class attendance', lessons_done: 'Lessons completed', points: 'Points', children: 'Children',
    learning: 'Teaching and learning', subject: 'Subject', level: 'Level', taught: 'Teachers taught', sent: 'Sent home',
    starred: 'Starred', quiz_passed: 'Level quiz passed', games: 'Practice by game', game: 'Game', rounds: 'Rounds',
    correct: 'Correct', first_try: 'First try', top_level: 'Top level', quizzes_title: 'Teacher quizzes', quiz: 'Quiz',
    attempts: 'Attempts', passed_by: 'Teachers passed', avg: 'Average score', kids_title: 'Children', klass: 'Class',
    teacher: 'Teacher', last_practice: 'Last practice', book_levels: 'Levels reached', no_children: 'No children added yet in this school.',
  },
  account: { title: 'My account', change_pw: 'Change password', current_pw: 'Current password', changed: 'Password changed', profile: 'Profile' },
  teacher: { title: 'Namaste, {{name}} ji', soon: 'The teaching app (books, 4-step lessons, practice games, send home) arrives in the next phase.', school: 'Your school' },
  student: { title: 'Who is practising today?', soon: 'Practice games for children arrive with the teaching app.', none: 'No children are linked to this number yet. Ask the teacher to add your child.' },
}

type Dict = typeof en

const hi: Dict = {
  app: { name: 'ALfA FLN', tagline: 'हर बच्चा महत्वपूर्ण है' },
  common: {
    hello: 'नमस्ते, {{name}} जी',
    save: 'सेव करें', cancel: 'रद्द करें', close: 'बंद करें', edit: 'बदलें', add: 'जोड़ें', delete: 'हटाएँ', search: 'खोजें',
    loading: 'लोड हो रहा है…', none: 'अभी कुछ नहीं है', retry: 'फिर कोशिश करें', yes: 'हाँ', no: 'नहीं', all: 'सभी',
    active: 'सक्रिय', inactive: 'निष्क्रिय', status: 'स्थिति', actions: 'काम', back: 'वापस', next: 'आगे',
    prev: 'पीछे', page_of: 'पृष्ठ {{page}} / {{pages}}', total: '{{count}} रिकॉर्ड', language: 'English',
    saved: 'सेव हो गया', deactivate: 'निष्क्रिय करें', confirm: 'पक्का?', required: 'ज़रूरी',
  },
  auth: {
    mobile: 'मोबाइल नंबर', password: 'पासवर्ड', sign_in: 'साइन इन करें', signing_in: 'साइन इन हो रहा है…',
    forgot: 'पासवर्ड भूल गए?', username_hint: 'आपका यूज़रनेम आपका 10 अंकों का मोबाइल नंबर है',
    forgot_title: 'पासवर्ड बदलें', forgot_lead: 'हम आपके मोबाइल पर 6 अंकों का OTP भेजेंगे।',
    send_otp: 'OTP भेजें', otp: 'OTP', new_password: 'नया पासवर्ड', confirm_password: 'नया पासवर्ड दोबारा',
    reset: 'नया पासवर्ड सेव करें', otp_sent: 'OTP {{mobile}} पर भेजा गया', resend: 'फिर भेजें', resend_in: '{{s}} सेकंड में फिर भेजें',
    reset_done: 'पासवर्ड बदल गया। नए पासवर्ड से साइन इन करें।', back_to_login: 'साइन इन पर वापस',
    mismatch: 'दोनों पासवर्ड एक जैसे नहीं हैं', min6: 'कम से कम 6 अक्षर', sign_out: 'साइन आउट',
    debug_otp: 'टेस्ट मोड: OTP {{otp}} है',
    bubble: 'नमस्ते! हम टीना-टोटो हैं। अपने मोबाइल नंबर से साइन इन करें।',
  },
  nav: {
    dashboard: 'रिपोर्ट', masters: 'मास्टर', users: 'खाते', account: 'मेरा खाता', states: 'राज्य',
    districts: 'ज़िले', blocks: 'ब्लॉक', clusters: 'संकुल', schools: 'विद्यालय', programmes: 'कार्यक्रम',
    subjects: 'विषय', academic_years: 'शैक्षणिक वर्ष', home: 'होम', places: 'स्थान', settings: 'सेटिंग्स',
  },
  roles: {
    superadmin: 'सुपर एडमिन', state_admin: 'राज्य अधिकारी', district_admin: 'ज़िला अधिकारी', block_admin: 'ब्लॉक अधिकारी',
    cluster_admin: 'संकुल अधिकारी', principal: 'प्रधानाध्यापक', teacher: 'शिक्षक', student: 'विद्यार्थी (परिवार)',
  },
  levels: { all: 'सभी राज्य', state: 'राज्य', district: 'ज़िला', block: 'ब्लॉक', cluster: 'संकुल', school: 'विद्यालय', teacher: 'शिक्षक' },
  fields: {
    name: 'नाम', name_hi: 'हिंदी में नाम', code: 'कोड', udise_code: 'UDISE कोड', school_type: 'विद्यालय का प्रकार',
    head_teacher: 'प्रधानाध्यापक', teachers_count: 'शिक्षक', students_count: 'बच्चे (कक्षा 1–5)', programme: 'कार्यक्रम',
    note: 'टिप्पणी', email: 'ई-मेल', role: 'भूमिका', place: 'जगह', last_login: 'पिछला साइन इन', never: 'कभी नहीं',
    label: 'नाम', starts_on: 'शुरू', ends_on: 'खत्म', is_current: 'चालू वर्ष', name_en: 'नाम (English)',
    geography: 'भूगोल', counts: 'इसमें',
  },
  users: {
    title: 'खाते', add: 'खाता जोड़ें', default_pw: 'डिफ़ॉल्ट पासवर्ड', default_pw_note: 'नए खाते मोबाइल नंबर और पासवर्ड {{pw}} से साइन इन करते हैं।',
    reset_pw: 'पासवर्ड रीसेट करें', reset_pw_q: '{{name}} का पासवर्ड डिफ़ॉल्ट पर रीसेट करें?', reset_pw_done: 'पासवर्ड {{pw}} पर रीसेट हुआ',
    created: 'खाता बन गया। यूज़रनेम {{mobile}}, पासवर्ड {{pw}}', suspend: 'रोकें', activate: 'चालू करें',
    remove: 'खाता हटाएँ', remove_q: '{{name}} को हटाएँ? वे फिर साइन इन नहीं कर पाएँगे।', still_default: 'अभी डिफ़ॉल्ट पासवर्ड', status: 'साइन इन', switched_on: 'चालू', switched_off: 'बंद', import: 'शिक्षक आयात (CSV)', switch_on_all: '{{count}} चालू करें', switch_on_q: 'दिखाए गए सभी {{count}} खाते चालू करें? वे तुरंत अपने मोबाइल नंबर और alfafln से साइन इन कर सकेंगे।', switch_on_done: '{{count}} खाते चालू हुए', pick_district: 'खाते एक साथ चालू करने के लिए ज़िला चुनें',
    filter_role: 'सभी भूमिकाएँ',
  },
  masters: {
    add: '{{what}} जोड़ें', edit: '{{what}} बदलें', readonly: 'मास्टर केवल सुपर एडमिन बदल सकते हैं। आप अपना क्षेत्र देख सकते हैं।',
    deactivate_q: '{{name}} को निष्क्रिय करें? यह इतिहास में रहेगा पर सूचियों से हट जाएगा।',
    parent_first: 'पहले {{what}} चुनें',
  },
  content: {
    title: 'पढ़ाई की सामग्री', books: 'किताबें', book: 'किताब', levels: 'स्तर', level: 'स्तर', pages: 'पृष्ठ', page: 'पृष्ठ',
    page_notes: 'पृष्ठ निर्देश', page_note: 'पृष्ठ निर्देश', activities: 'कक्षा व घर की गतिविधियाँ', activity: 'गतिविधि', setting: 'कहाँ',
    in_class: 'कक्षा में', at_home: 'घर पर', demo_lines: 'डेमो संवाद', demo_line: 'डेमो पंक्ति', games: 'खेल', game: 'खेल',
    quiz_sets: 'क्विज़', quiz_set: 'क्विज़', questions: 'प्रश्न', question: 'प्रश्न', house: 'ALfA घर', house_part: 'घर का भाग',
    lookfors: 'क्या देखें', lookfor: 'क्या देखें', lines: 'टीना-टोटो की पंक्तियाँ', line: 'पंक्ति', unit: 'इकाई', unit_hi: 'इकाई (हिंदी)', unit_en: 'इकाई (अंग्रेज़ी)',
    color: 'रंग', tag: 'टैग', text: 'पाठ', text_hi: 'पाठ (हिंदी)', text_en: 'पाठ (अंग्रेज़ी)', order: 'क्रम', pass_mark: 'पास अंक',
    theme_hi: 'विषय (हिंदी)', theme_en: 'विषय (अंग्रेज़ी)', correct: 'सही विकल्प', difficulty: 'कठिनाई',
    question_hi: 'प्रश्न (हिंदी)', question_en: 'प्रश्न (अंग्रेज़ी)',
    opt1_hi: 'विकल्प 1 (हिंदी)', opt1_en: 'विकल्प 1 (अंग्रेज़ी)', opt2_hi: 'विकल्प 2 (हिंदी)', opt2_en: 'विकल्प 2 (अंग्रेज़ी)',
    opt3_hi: 'विकल्प 3 (हिंदी)', opt3_en: 'विकल्प 3 (अंग्रेज़ी)', opt4_hi: 'विकल्प 4 (हिंदी)', opt4_en: 'विकल्प 4 (अंग्रेज़ी)',
    story_hi: 'घटना (हिंदी)', story_en: 'घटना (अंग्रेज़ी)', why_hi: 'क्यों (हिंदी)', why_en: 'क्यों (अंग्रेज़ी)',
    trap_hi: 'आम गलती (हिंदी)', trap_en: 'आम गलती (अंग्रेज़ी)', do_hi: 'करें (हिंदी)', do_en: 'करें (अंग्रेज़ी)',
    dont_hi: 'न करें (हिंदी)', dont_en: 'न करें (अंग्रेज़ी)', icon: 'चिह्न', kind: 'प्रकार', short_hi: 'छोटा नाम (हिंदी)',
    description: 'यह क्या है', why: 'यह क्यों ज़रूरी है', delete_q: 'यह हटाएँ? शिक्षकों को यह फिर नहीं दिखेगा।',
    quiz_note: 'प्रश्न और विकल्प बदलने के लिए क्विज़ खोलें। ALfA घर क्विज़ (8) और स्तर क्विज़ (6) के पास अंक ऐप में तय हैं।',
    lines_note: 'पंक्ति बदलने से स्क्रीन पर शब्द बदलते हैं; रिकॉर्ड की गई आवाज़ नई ऑडियो आने तक वही रहती है।',
  },
  import: {
    button: 'विद्यालय सूची आयात (CSV)', title: 'विद्यालय सूची आयात करें',
    help: 'विद्यालय सूची की CSV फ़ाइल चुनें (कॉलम state, district, block, cluster, school_name, udise_code …)। नए राज्य, ज़िले, ब्लॉक, संकुल और विद्यालय जुड़ेंगे; पहले से मौजूद विद्यालय (वही UDISE) अपडेट होंगे, दोहराए नहीं जाएँगे।',
    file: 'CSV फ़ाइल', found: '{{count}} विद्यालय मिले', continue: 'पिछली बार {{done}} के बाद रुका था — वहीं से आगे चलेगा',
    resume_btn: 'आगे बढ़ाएँ: बाकी {{count}} आयात करें', keep_open: 'पूरा होने तक यह टैब खुला रखें और कंप्यूटर चालू रखें। रुक जाए तो वही फ़ाइल फिर चुनें: जहाँ रुका था वहीं से आगे चलेगा।', start: '{{count}} विद्यालय आयात करें', missing: 'इस फ़ाइल में ये कॉलम नहीं हैं: {{cols}}',
    resume: 'जो भेजा जा चुका है वह रहेगा; फ़ाइल फिर चुनकर आयात करें (कुछ दोहराया नहीं जाएगा)।',
    result: 'पूरा: {{n}} नए विद्यालय, {{u}} अपडेट · {{s}} राज्य, {{d}} ज़िले, {{b}} ब्लॉक, {{c}} संकुल जुड़े · {{dup}} दोहराए UDISE बिना कोड के रखे · {{skip}} पंक्तियाँ छोड़ी गईं।',
  },
  import_t: {
    title: 'शिक्षक आयात करें', file: 'CSV फ़ाइल', found: '{{count}} शिक्षक मिले', continue: 'पिछली बार {{done}} के बाद रुका था — वहीं से आगे चलेगा',
    help: 'शिक्षक सूची की CSV फ़ाइल चुनें (कॉलम name, mobile, school_code, और चाहें तो role = teacher या principal, email)। हर शिक्षक का लॉगिन उस UDISE (या अस्थायी कोड) वाले विद्यालय में बनेगा: यूज़रनेम = मोबाइल, पासवर्ड alfafln। नए खाते बंद बनेंगे; ज़िला तैयार होने पर खाते पेज से चालू करें। जिन मोबाइल का खाता पहले से है, वे वैसे ही रहेंगे।',
    keep_open: 'पूरा होने तक यह टैब खुला रखें और कंप्यूटर चालू रखें। रुक जाए तो वही फ़ाइल फिर चुनें: जहाँ रुका था वहीं से आगे चलेगा।', start: '{{count}} शिक्षक आयात करें', missing: 'इस फ़ाइल में ये कॉलम नहीं हैं: {{cols}}',
    resume: 'जो भेजा जा चुका है वह रहेगा; फ़ाइल फिर चुनकर आयात करें (कुछ दोहराया नहीं जाएगा)।',
    result: 'पूरा: {{n}} खाते बने (बंद) · {{e}} मोबाइल का खाता पहले से था · {{ns}} विद्यालय कोड नहीं मिले (पहले विद्यालय आयात करें) · {{bad}} पंक्तियों में सही मोबाइल या विद्यालय कोड नहीं।',
  },
  reports: {
    title: 'प्रगति रिपोर्ट', period: 'पिछले {{days}} दिन', schools: 'विद्यालय', principals: 'प्रधानाध्यापक', teachers: 'शिक्षक',
    logged_in: 'कम से कम एक बार साइन इन', active7: 'पिछले 7 दिन में सक्रिय', students: 'ऐप पर बच्चे', enrolled: 'नामांकित (कक्षा 1–5)',
    lessons: 'पढ़ाए गए पाठ', home_sends: 'घर भेजा अभ्यास', practice: 'अभ्यास राउंड', quizzes: 'पास शिक्षक क्विज़',
    breakdown: '{{level}} अनुसार', open: 'खोलें', unassigned: 'तय नहीं', active_days: 'सक्रिय दिन', last_active: 'पिछली सक्रियता',
    empty_activity: 'शिक्षक जैसे-जैसे ऐप इस्तेमाल करेंगे, गतिविधि के आँकड़े भरते जाएँगे।', coverage: 'शिक्षकों का साइन इन',
    units: '{{districts}} ज़िले · {{blocks}} ब्लॉक · {{clusters}} संकुल',
    accuracy: 'अभ्यास में सही उत्तर', kids_practising: 'घर पर अभ्यास करते बच्चे', stars: 'तारे (पढ़ाया + घर भेजा)',
    attendance: 'कक्षा उपस्थिति', lessons_done: 'पूरे हुए पाठ', points: 'अंक', children: 'बच्चे',
    learning: 'पढ़ाई और सीखना', subject: 'विषय', level: 'स्तर', taught: 'पढ़ाने वाले शिक्षक', sent: 'घर भेजा',
    starred: 'तारा मिला', quiz_passed: 'स्तर क्विज़ पास', games: 'खेल अनुसार अभ्यास', game: 'खेल', rounds: 'राउंड',
    correct: 'सही', first_try: 'पहली बार में', top_level: 'ऊँचा स्तर', quizzes_title: 'शिक्षक क्विज़', quiz: 'क्विज़',
    attempts: 'प्रयास', passed_by: 'पास शिक्षक', avg: 'औसत अंक', kids_title: 'बच्चे', klass: 'कक्षा',
    teacher: 'शिक्षक', last_practice: 'पिछला अभ्यास', book_levels: 'पहुँचा स्तर', no_children: 'इस विद्यालय में अभी कोई बच्चा नहीं जोड़ा गया।',
  },
  account: { title: 'मेरा खाता', change_pw: 'पासवर्ड बदलें', current_pw: 'अभी का पासवर्ड', changed: 'पासवर्ड बदल गया', profile: 'प्रोफ़ाइल' },
  teacher: { title: 'नमस्ते, {{name}} जी', soon: 'पढ़ाने वाला ऐप (किताबें, 4 कदम के पाठ, अभ्यास, घर भेजें) अगले चरण में आएगा।', school: 'आपका विद्यालय' },
  student: { title: 'आज कौन अभ्यास करेगा?', soon: 'बच्चों के अभ्यास खेल पढ़ाने वाले ऐप के साथ आएँगे।', none: 'इस नंबर से अभी कोई बच्चा जुड़ा नहीं है। शिक्षक से अपने बच्चे को जोड़ने को कहें।' },
}

const saved = (() => {
  try {
    return localStorage.getItem('alfafln.lang')
  } catch {
    return null
  }
})()

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, hi: { translation: hi } },
  lng: saved === 'en' ? 'en' : 'hi',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

export function setLang(l: 'hi' | 'en') {
  void i18n.changeLanguage(l)
  document.documentElement.lang = l
  try {
    localStorage.setItem('alfafln.lang', l)
  } catch {
    /* ignore */
  }
}

document.documentElement.lang = i18n.language
export default i18n
