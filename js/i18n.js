/* Labels printed on the biodata, per language. UI stays in English. */
window.LANGS = {
  en: { name: 'English' },
  te: { name: 'తెలుగు (Telugu)', fh: "'Tiro Telugu', 'Noto Serif Telugu', serif", fb: "'Noto Serif Telugu', serif" },
  hi: { name: 'हिन्दी (Hindi)', fh: "'Tiro Devanagari Hindi', 'Noto Serif Devanagari', serif", fb: "'Noto Serif Devanagari', serif" },
  ta: { name: 'தமிழ் (Tamil)', fh: "'Tiro Tamil', 'Noto Serif Tamil', serif", fb: "'Noto Serif Tamil', serif" }
};

window.LABELS = {
  title:     { en: 'Marriage Biodata', te: 'వివాహ బయోడేటా', hi: 'विवाह बायोडाटा', ta: 'திருமண சுயவிவரம்' },
  personal:  { en: 'Personal Details', te: 'వ్యక్తిగత వివరాలు', hi: 'व्यक्तिगत विवरण', ta: 'தனிப்பட்ட விவரங்கள்' },
  horoscope: { en: 'Horoscope Details', te: 'జాతక వివరాలు', hi: 'कुंडली विवरण', ta: 'ஜாதக விவரங்கள்' },
  family:    { en: 'Family Details', te: 'కుటుంబ వివరాలు', hi: 'पारिवारिक विवरण', ta: 'குடும்ப விவரங்கள்' },
  contact:   { en: 'Contact Details', te: 'సంప్రదింపు వివరాలు', hi: 'संपर्क विवरण', ta: 'தொடர்பு விவரங்கள்' },
  aboutSec:  { en: 'About', te: 'గురించి', hi: 'परिचय', ta: 'பற்றி' },

  name:       { en: 'Name', te: 'పేరు', hi: 'नाम', ta: 'பெயர்' },
  dob:        { en: 'Date of Birth', te: 'పుట్టిన తేదీ', hi: 'जन्म तिथि', ta: 'பிறந்த தேதி' },
  tob:        { en: 'Time of Birth', te: 'పుట్టిన సమయం', hi: 'जन्म समय', ta: 'பிறந்த நேரம்' },
  pob:        { en: 'Place of Birth', te: 'పుట్టిన స్థలం', hi: 'जन्म स्थान', ta: 'பிறந்த இடம்' },
  height:     { en: 'Height', te: 'ఎత్తు', hi: 'ऊंचाई', ta: 'உயரம்' },
  religion:   { en: 'Religion', te: 'మతం', hi: 'धर्म', ta: 'மதம்' },
  caste:      { en: 'Caste', te: 'కులం', hi: 'जाति', ta: 'சாதி' },
  education:  { en: 'Education', te: 'విద్య', hi: 'शिक्षा', ta: 'கல்வி' },
  occupation: { en: 'Occupation', te: 'ఉద్యోగం', hi: 'व्यवसाय', ta: 'தொழில்' },
  income:     { en: 'Annual Income', te: 'వార్షిక ఆదాయం', hi: 'वार्षिक आय', ta: 'ஆண்டு வருமானம்' },
  rasi:       { en: 'Rasi', te: 'రాశి', hi: 'राशि', ta: 'ராசி' },
  nakshatra:  { en: 'Nakshatra', te: 'నక్షత్రం', hi: 'नक्षत्र', ta: 'நட்சத்திரம்' },
  gotra:      { en: 'Gotra', te: 'గోత్రం', hi: 'गोत्र', ta: 'கோத்திரம்' },
  father:     { en: "Father's Name", te: 'తండ్రి పేరు', hi: 'पिता का नाम', ta: 'தந்தை பெயர்' },
  fatherOcc:  { en: "Father's Occupation", te: 'తండ్రి వృత్తి', hi: 'पिता का व्यवसाय', ta: 'தந்தை தொழில்' },
  mother:     { en: "Mother's Name", te: 'తల్లి పేరు', hi: 'माता का नाम', ta: 'தாய் பெயர்' },
  motherOcc:  { en: "Mother's Occupation", te: 'తల్లి వృత్తి', hi: 'माता का व्यवसाय', ta: 'தாய் தொழில்' },
  siblings:   { en: 'Siblings', te: 'తోబుట్టువులు', hi: 'भाई-बहन', ta: 'உடன்பிறப்புகள்' },
  native:     { en: 'Native Place', te: 'స్వస్థలం', hi: 'मूल निवास', ta: 'சொந்த ஊர்' },
  address:    { en: 'Address', te: 'చిరునామా', hi: 'पता', ta: 'முகவரி' },
  phone:      { en: 'Phone', te: 'ఫోన్', hi: 'फ़ोन', ta: 'தொலைபேசி' },
  about:      { en: 'About Me', te: 'నా గురించి', hi: 'मेरे बारे में', ta: 'என்னைப் பற்றி' },
  expect:     { en: 'Partner Expectations', te: 'భాగస్వామి నుండి ఆశించేవి', hi: 'जीवनसाथी से अपेक्षाएँ', ta: 'வாழ்க்கைத் துணை எதிர்பார்ப்பு' }
};

/* Invocation lines printed above the title. Users can also type their own. */
window.INVOCATIONS = [
  { id: 'ganesha', label: 'Shree Ganeshaya Namah',
    en: '|| Shree Ganeshaya Namah ||', te: '|| శ్రీ గణేశాయ నమః ||', hi: '|| श्री गणेशाय नमः ||', ta: '|| ஸ்ரீ விநாயகர் துணை ||' },
  { id: 'venkatesa', label: 'Sri Venkateswara',
    en: '|| Sri Venkateswara Prasanna ||', te: '|| శ్రీ వేంకటేశ్వర ప్రసన్న ||', hi: '|| श्री वेंकटेश्वर प्रसन्न ||', ta: '|| ஸ்ரீ வெங்கடாஜலபதி துணை ||' },
  { id: 'shiva', label: 'Om Namah Shivaya',
    en: '|| Om Namah Shivaya ||', te: '|| ఓం నమః శివాయ ||', hi: '|| ॐ नमः शिवाय ||', ta: '|| ஓம் நமசிவாய ||' },
  { id: 'bismillah', label: 'Bismillah',
    en: 'Bismillah ir-Rahman ir-Rahim', te: 'బిస్మిల్లాహ్ హిర్రహ్మాన్ నిర్రహీమ్', hi: 'बिस्मिल्लाह हिर्रहमान निर्रहीम', ta: 'பிஸ்மில்லாஹ் ஹிர்ரஹ்மான் நிர்ரஹீம்' },
  { id: 'love', label: 'God is Love',
    en: '|| God is Love ||', te: '|| దేవుడు ప్రేమాస్వరూపి ||', hi: '|| परमेश्वर प्रेम है ||', ta: '|| தேவன் அன்பாகவே இருக்கிறார் ||' },
  { id: 'waheguru', label: 'Ik Onkar',
    en: '|| Ik Onkar Satnam ||', te: '|| ఇక్ ఓంకార్ సత్నామ్ ||', hi: '|| इक ओंकार सतनाम ||', ta: '|| இக் ஓங்கார் சத்நாம் ||' },
  { id: 'none', label: 'No line', en: '', te: '', hi: '', ta: '' }
];

/* Which fields go in which section, in print order. */
window.SECTIONS = [
  { id: 'personal',  fields: ['name', 'dob', 'tob', 'pob', 'height', 'religion', 'caste', 'education', 'occupation', 'income'] },
  { id: 'family',    fields: ['father', 'fatherOcc', 'mother', 'motherOcc', 'siblings', 'native'] },
  { id: 'horoscope', fields: ['rasi', 'nakshatra', 'gotra'] },
  { id: 'contact',   fields: ['address', 'phone'] },
  { id: 'aboutSec',  fields: ['about', 'expect'], prose: true }
];

/* Sample shown before the user types anything. */
window.SAMPLE = {
  name: 'Ananya Krishna', dob: '14 March 1997', tob: '6:42 AM', pob: 'Guntur', height: "5' 4\"",
  religion: 'Hindu', caste: '', education: 'B.Tech (CSE), JNTU Kakinada', occupation: 'Software Engineer, Hyderabad',
  income: '₹12 LPA', rasi: 'Kanya', nakshatra: 'Hasta', gotra: '',
  father: 'K. Venkata Krishna', fatherOcc: 'Retired Bank Manager', mother: 'K. Padmavathi', motherOcc: 'Homemaker',
  siblings: '1 younger brother (studying M.Tech)', native: 'Guntur, Andhra Pradesh',
  address: 'Kukatpally, Hyderabad', phone: '+91 98xxx xxxxx',
  about: 'Calm and family-oriented. Enjoys Carnatic music, cooking and weekend treks.',
  expect: 'Well-educated, respectful and settled in Hyderabad or Bengaluru.',
  extra: 'Mother tongue: Telugu'
};
