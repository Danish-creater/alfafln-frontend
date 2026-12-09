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
    subjects: 'Subjects', academic_years: 'Academic years', home: 'Home',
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
    remove: 'Remove account', remove_q: 'Remove {{name}}? They will no longer be able to sign in.', still_default: 'Still on default password',
    filter_role: 'All roles',
  },
  masters: {
    add: 'Add {{what}}', edit: 'Edit {{what}}', readonly: 'Only the super admin can change masters. You can view your area.',
    deactivate_q: 'Deactivate {{name}}? It stays in history but disappears from lists.',
    parent_first: 'Choose the {{what}} first',
  },
  reports: {
    title: 'Progress report', period: 'Last {{days}} days', schools: 'Schools', principals: 'Principals', teachers: 'Teachers',
    logged_in: 'Signed in at least once', active7: 'Active in last 7 days', students: 'Students on the app', enrolled: 'Enrolled (gr. 1–5)',
    lessons: 'Lessons taught', home_sends: 'Practice sent home', practice: 'Practice rounds', quizzes: 'Teacher quizzes passed',
    breakdown: 'By {{level}}', open: 'Open', unassigned: 'Not assigned', active_days: 'Active days', last_active: 'Last active',
    empty_activity: 'Activity numbers fill in as teachers start using the app.', coverage: 'Teacher sign-in coverage',
    units: '{{districts}} districts · {{blocks}} blocks · {{clusters}} clusters',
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
    subjects: 'विषय', academic_years: 'शैक्षणिक वर्ष', home: 'होम',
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
    remove: 'खाता हटाएँ', remove_q: '{{name}} को हटाएँ? वे फिर साइन इन नहीं कर पाएँगे।', still_default: 'अभी डिफ़ॉल्ट पासवर्ड',
    filter_role: 'सभी भूमिकाएँ',
  },
  masters: {
    add: '{{what}} जोड़ें', edit: '{{what}} बदलें', readonly: 'मास्टर केवल सुपर एडमिन बदल सकते हैं। आप अपना क्षेत्र देख सकते हैं।',
    deactivate_q: '{{name}} को निष्क्रिय करें? यह इतिहास में रहेगा पर सूचियों से हट जाएगा।',
    parent_first: 'पहले {{what}} चुनें',
  },
  reports: {
    title: 'प्रगति रिपोर्ट', period: 'पिछले {{days}} दिन', schools: 'विद्यालय', principals: 'प्रधानाध्यापक', teachers: 'शिक्षक',
    logged_in: 'कम से कम एक बार साइन इन', active7: 'पिछले 7 दिन में सक्रिय', students: 'ऐप पर बच्चे', enrolled: 'नामांकित (कक्षा 1–5)',
    lessons: 'पढ़ाए गए पाठ', home_sends: 'घर भेजा अभ्यास', practice: 'अभ्यास राउंड', quizzes: 'पास शिक्षक क्विज़',
    breakdown: '{{level}} अनुसार', open: 'खोलें', unassigned: 'तय नहीं', active_days: 'सक्रिय दिन', last_active: 'पिछली सक्रियता',
    empty_activity: 'शिक्षक जैसे-जैसे ऐप इस्तेमाल करेंगे, गतिविधि के आँकड़े भरते जाएँगे।', coverage: 'शिक्षकों का साइन इन',
    units: '{{districts}} ज़िले · {{blocks}} ब्लॉक · {{clusters}} संकुल',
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
