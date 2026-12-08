export const people = ['Clare and Bonnie', 'Clare and Chloe'];
export const prompts = [
  'Bonnie slept from 1:10 to 2:05 pm.',
  'How much should my baby be eating?',
  'I pumped 5 oz total just now.',
];

export const sourcePdfs = {
  storage: { publisher:'CDC', title:'Storage and Preparation of Breast Milk', url:'https://www.cdc.gov/breastfeeding/pdf/preparation-of-breast-milk_h.pdf#page=1' },
  work: { publisher:'USDA', title:'Breastfed Babies Welcome Here! A Mother’s Guide', url:'https://www.govinfo.gov/content/pkg/GOVPUB-A98-PURL-gpo121170/pdf/GOVPUB-A98-PURL-gpo121170.pdf#page=12' },
  cluster: { publisher:'Arizona WIC', title:'Cluster Feeding', url:'https://www.azdhs.gov/documents/prevention/nutrition-physical-activity/breastfeeding/cluster-feeding-508-compliant.pdf#page=1' },
  feeding: { publisher:'Start for Life', title:'Breastfeeding', url:'https://www.unicef.org.uk/babyfriendly/wp-content/uploads/sites/2/2022/10/Breastfeeding-leaflet.pdf#page=3' },
  sleep: { publisher:'The Lullaby Trust', title:'Safer Sleep for Babies', url:'https://www.uhnm.nhs.uk/media/qgznrl1p/safer-sleep-for-babies-a-guide-for-parents-web.pdf#page=3' },
};

export const plans = {
  lactation: {
    title: 'Lactation Plan',
    subtitle: 'A personalized pumping plan that fits your rhythm.',
    benefits: ['Reduces blockage risk', 'Trusted by 20,000+ moms', 'Backed by 3 verified IBCLCs'],
    prompt: "I've noticed some changes in my milk supply lately.",
    description: "Over the past 7 days, you pumped an average of 4 times a day, with a total milk output of 1,200 mL—about 20% lower than the previous 7 days.\n\nYou can monitor it for another day or two to see if it’s just a short-term change. If you'd like a more consistent pumping rhythm, I can also create a personalized plan based on your current routine.",
    questions: [
      ['What is your pumping goal?', ['Maintain Milk Supply', 'Power Pumping', 'Weaning']],
      ['How often do you pump?', ['1–3 times a day', '4–5 times a day', '6 or more times a day']],
      ['When do you usually wake up?', ['6:00 AM', '7:00 AM', '8:00 AM']],
      ['When do you usually go to bed?', ['9:00 PM', '10:00 PM', '11:00 PM']],
    ],
    schedule: [['7:00 AM', 'Morning pump'], ['11:00 AM', 'Late morning pump'], ['3:00 PM', 'Afternoon pump'], ['7:00 PM', 'Evening pump'], ['10:00 PM', 'Before bed']],
    data: { Day: ['5 sessions', '210 mL'], Week: ['31 sessions', '1,200 mL'], Month: ['126 sessions', '5,050 mL'] },
  },
  sleep: {
    title: 'AI Baby Sleep Schedule',
    subtitle: "Let AI find your baby's perfect sleep windows based on science",
    benefits: ['Planning your day', 'Creating a routine', 'Avoiding baby overtiredness'],
    prompt: "I've noticed some changes in my baby’s sleep lately.",
    description: "You can keep monitoring it for another day or two to see if it’s temporary. If you'd like, I can also create a personalized sleep schedule based on your baby's current routine.",
    questions: [
      ['How old is your baby?', ['0–3 months', '4–6 months', '7–12 months']],
      ['When does your baby wake up?', ['6:00 AM', '7:00 AM', '8:00 AM']],
      ['How many naps are typical?', ['2 naps', '3 naps', '4 naps']],
    ],
    schedule: [['7:00 AM', 'Wake up'], ['9:00 AM', 'Morning nap'], ['1:10 PM', 'Afternoon nap'], ['4:30 PM', 'Late nap'], ['7:30 PM', 'Bedtime']],
    data: { Day: ['3 naps', '13 h 20 min'], Week: ['18 naps', '12 h 33 min / day'], Month: ['79 naps', '12 h 33 min / day'] },
  },
};

export const recordTypes = [
  { name: 'Pumping', icon: 'lactation', label: 'Amount', sample: 'Left 120 oz   Right 210 oz', at: '8:00 PM' },
  { name: 'Feeding', icon: 'lactation', label: 'Amount', sample: 'Bottle   120 mL   Breast Milk', at: '8:30 PM' },
  { name: 'Diaper', icon: 'log', label: 'Type', sample: 'Wet', at: '9:00 AM' },
  { name: 'Sleep', icon: 'sleep', label: 'Duration', sample: '1:10 PM – 2:05 PM', at: '2:05 PM' },
  { name: 'Growth', icon: 'log', label: 'Measurement', sample: '5.8 kg · 61 cm', at: '10:00 AM' },
  { name: 'Supplements', icon: 'log', label: 'Supplement', sample: 'Vitamin D', at: '10:00 AM' },
  { name: 'Weight', icon: 'log', label: 'Weight', sample: '62 kg', at: '10:00 AM' },
  { name: 'Period', icon: 'log', label: 'Details', sample: 'Day 1', at: '8:00 AM' },
  { name: 'Symptoms', icon: 'log', label: 'Symptoms', sample: 'A little tired today', at: '3:00 PM' },
  { name: 'Note', icon: 'log', label: 'Note', sample: 'A quiet afternoon', at: '3:00 PM' },
  { name: 'Reminder', icon: 'log', label: 'Reminder', sample: 'Feed in 30 minutes', at: '2:30 PM' },
  { name: 'Sleep Timer', icon: 'timer', label: 'Duration', sample: 'In progress', at: '9:15 PM' },
  { name: 'Breastfeeding Timer', icon: 'timer', label: 'Duration', sample: 'In progress', at: '8:00 AM' },
];

export const safety = {
  notice: ['Safety Notice', 'This topic includes general health information. Please use the guidance below with care.', 'Milk output can vary throughout the day. One lower session is best understood alongside recent trends, your baby’s feeding cues, wet diapers, and your comfort.'],
  restricted: ['Restricted Response', 'This request involves content that I’m unable to assist with.', 'Sorry, I can’t help with that request.\n\nIf you’d like, I can still support you with safe information about pregnancy, postpartum recovery, breastfeeding, baby care, or general parenting concerns.'],
  crisis: ['Crisis Support', 'This may require immediate support.', 'If you or your baby are in immediate danger, contact your local emergency services.'],
};

export const errors = {
  network: ['Network connection error', 'Check your connection and try again.', 'Retry'],
  server: ['Something went wrong', 'Cozie couldn’t complete this response.', 'Help Center'],
  limit: ['Daily limit reached', 'You can start chatting again when your daily limit resets.', ''],
  stopped: ['Generation stopped', 'The response was paused.', 'Regenerate'],
};

export const scenarios = [
  ['01', 'Home & onboarding', [
    ['history', 'History', '1667:41907'], ['history-empty', 'Empty history', '1667:41907'], ['settings', 'Memory settings', '1667:41907'], ['reminder', 'Upcoming reminder', '1656:33212'],
  ]],
  ['02', 'Conversation', [
    ['chat', 'Completed reply', '2267:30635'], ['typing', 'Composing'], ['thinking', 'Thinking and streaming', '2358:52454'],
    ['stopped', 'Stopped response'], ['network', 'Network error'], ['server', 'Server error'], ['limit', 'Daily limit'],
    ['feedback', 'Feedback sheet', '2371:55453'], ['sources', 'Sources'], ['message-menu', 'Copy or modify a message'], ['history-scroll', 'Earlier messages', '2358:52456'], ['markdown-en', 'English Markdown', '2267:15506'], ['markdown-zh', 'Chinese Markdown', '5140:32620'],
    ['voice-ready', 'Voice ready'], ['voice-listening', 'Listening'], ['voice-transcribing', 'Transcribing'], ['voice-sending', 'Voice sending'], ['voice-error', 'Voice error'], ['voice-transcribed', 'Voice transcribed'],
  ]],
  ['03', 'Lactation', [
    ['lactation', 'Plan offer', '3295:53689'], ['lactation-form', 'Questionnaire'], ['lactation-review', 'Answers overview'], ['lactation-progress', 'Generating'], ['lactation-failed', 'Generation failed'],
    ['lactation-schedule', 'Pumping schedule'], ['lactation-data', 'Pumping data'],
  ]],
  ['04', 'Sleep', [
    ['sleep', 'Schedule offer', '4403:58758'], ['sleep-form', 'Questionnaire'], ['sleep-review', 'Answers overview'], ['sleep-progress', 'Generating'], ['sleep-failed', 'Generation failed'], ['sleep-schedule', 'Sleep schedule'], ['sleep-data', 'Sleep data'],
  ]],
  ['05', 'Smart Log', [
    ['log', 'Care Log', '4956:54766'], ['log-missing', 'Missing information'], ['log-types', 'All record types', '4956:61180'], ['log-edit', 'Record detail'], ['log-delete', 'Confirm deletion'], ['log-deleted', 'Deleted record'], ['log-updated', 'Externally updated'], ['log-timer', 'Running timer'], ['calendar', 'Calendar'],
  ]],
  ['06', 'Safety guardrails', [['safety-notice', 'Safety Notice', '4227:30348'], ['safety-restricted', 'Restricted Response', '4403:3773'], ['safety-crisis', 'Crisis Support']]],
  ['07', 'MVP refinements', [['mvp', 'Home entry', '7637:31946'], ['mvp-entry', 'AI Tab entry', '7616:64770'], ['long', 'Long user message', '8632:99481'], ['insight', 'Pumping insight', '7697:96903']]],
  ['08', 'Multimodal input', [
    ['attach', 'Attachment menu'], ['attach-upload', 'Uploading'], ['attach-failed', 'Upload failure'], ['attach-limit', 'Attachment limit'], ['attach-chat', 'Attachments in chat', '9637:156915'], ['image', 'Image review', '9637:156969'], ['file', 'File review'],
  ]],
];
