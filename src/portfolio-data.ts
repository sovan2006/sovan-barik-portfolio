export const profile = {
  name: 'Sovan Barik',
  role: 'AI/ML Engineer | Generative AI & Full-Stack AI Developer',
  location: 'Gurgaon, Haryana, India',
  email: 'sovanbarik07@gmail.com',
  phone: '+91 96410 56162',
  portrait: '/portfolio/sovan-hero-portrait.webp',
  portraitArtwork: '/portfolio/sovan-portrait-artwork.webp',
  portraitAlt: 'Editorial portrait illustration of Sovan Barik',
  intro: 'I build intelligent digital systems that are simple, scalable and impactful.',
  video: '',
  videoPoster: '',
  videoCaptions: '',
  resume: '/portfolio/Sovan-Barik-Resume.docx',
  summary: 'I’m a B.Tech Computer Science and Engineering (AI & ML) student at Maharshi Dayanand University with hands-on internships in AI engineering and machine learning. I build practical applications with generative AI, RAG, NLP, computer vision, and deep learning, connecting model training and evaluation to Python inference APIs and modern frontends.',
  socials: [
    ['GitHub', 'https://github.com/sovan2006'],
    ['LinkedIn', 'https://www.linkedin.com/in/sovan-barik-711bba326/'],
    ['Kaggle', 'https://www.kaggle.com/sovanbarik'],
  ],
}

export const navigation = [['Home', '/'], ['About', '/about'], ['Services', '/services'], ['Projects', '/projects'], ['Blogs', '/blogs'], ['Contact', '/contact']] as const

export const education = [
  'Bachelor of Technology (B.Tech)',
  'Computer Science & Engineering',
  'Artificial Intelligence & Machine Learning',
  'Maharshi Dayanand University',
  '2024–2028',
] as const
export const credentials = [
  ['Data Science and Machine Learning', 'Coursera', '2025'],
  ['Prompt Engineering', 'St Andrew’s Institute of Technology and Management', '2025'],
  ['Python Programming (three courses)', 'Codetantra', '2025'],
  ['AI/ML', 'APNA College', '2026'],
] as const
export const achievements = [
  'Solved 150+ data structures and algorithms problems and led AI/ML prototypes across multiple hackathons.',
  'Captained a 15+ member college football squad in inter-college tournaments.',
] as const

const photoAsset = (folder: string, name: string, alt: string) => {
  const base = `/portfolio/${folder}/${name}`
  return { src: `${base}.webp`, srcSet: `${base}-480.webp 480w, ${base}-960.webp 960w, ${base}.webp 1600w`, alt }
}
const editorialPhoto = (name: string, alt: string, width = 1600) => {
  const base = `/portfolio/photography/${name}`
  const middle = width > 960 ? `${base}-960.webp 960w, ` : ''
  return { src: `${base}.webp`, srcSet: `${base}-480.webp 480w, ${middle}${base}.webp ${width}w`, alt }
}
const screenshot = (name: string, alt: string) => photoAsset('project-captures', name, alt)

export const workspacePhotos = {
  about: editorialPhoto('research-workspace', 'Laptop and two desktop monitors displaying code on a daylit workstation'),
  aboutDesk: editorialPhoto('about-desk', 'Laptop, notebook and pencil on a light desk beside a plant'),
  aboutNetworks: editorialPhoto('about-networks', 'Orange network cables plugged into rack-mounted equipment'),
  aboutNotebook: editorialPhoto('about-notebook', 'Open spiral notebook on a light wood desk'),
  education: editorialPhoto('mdu-library', 'Vivekananda Library entrance and landscaped grounds at Maharshi Dayanand University, Rohtak', 800),
  contact: editorialPhoto('contact-workspace', 'Daylit meeting room with wood floors, a simple table and a tall plant'),
  contactDesk: editorialPhoto('contact-desk', 'Notebook and pen on a white desk beside small plants'),
  skills: editorialPhoto('research-hardware', 'Central aisle framed by rows of server racks'),
  resultsDocuments: editorialPhoto('results-documents', 'Overhead view of printed charts and notes on a research table'),
  resultsReliability: editorialPhoto('results-reliability', 'Terminal output on a laptop screen'),
  resultsDemo: editorialPhoto('results-demo', 'Overhead view of an editorial team working with laptops and paper notes'),
}

export const photoCredits = {
  education: { author: 'MDU Rohtak', source: 'https://commons.wikimedia.org/wiki/File:Vivekanand_Library_At_MDU_Campus..jpg', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', edits: 'Resized and converted to WebP' },
  suvidha: { author: 'Mhmd.abdrzg', source: 'https://commons.wikimedia.org/wiki/File:Tomato_Greenhouse_in_a_Libyan_Farm.jpg', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', edits: 'Cropped and converted to WebP' },
  vision: { author: 'Stussll', source: 'https://commons.wikimedia.org/wiki/File:Tomato_plants_being_grown_in_a_greenhouse.jpg', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', edits: 'Cropped and converted to WebP' },
  leaf: { author: 'Dwight Sipler', source: 'https://commons.wikimedia.org/wiki/File:Late_blight_on_tomato_leaf_(7871756748).jpg', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', edits: 'Cropped and converted to WebP' },
} as const

export const expertisePhotos = {
  ai: editorialPhoto('applied-ai', 'Eyeglasses in front of a monitor displaying source code'),
  modelTraining: editorialPhoto('note-training', 'Laptop and tablet displaying data visualizations'),
  backend: editorialPhoto('note-validation', 'Close-up of input validation code on a monitor'),
  pipelines: editorialPhoto('note-pipelines', 'Printed charts and data tables next to a laptop'),
}

export const projectFilters = ['All Projects', 'Generative AI', 'NLP', 'Computer Vision', 'Deep Learning', 'Machine Learning'] as const
type ProjectFilter = Exclude<(typeof projectFilters)[number], 'All Projects'>
const desktopPreview = { width: 1440, height: 900 } as const
export type ProjectPreview = {
  viewport: { width: number; height: number }
  embedding: 'allowed' | 'blocked'
  delay: number
}
export type Project = {
  slug: string
  shortName: string
  title: string
  category: string
  filters: readonly ProjectFilter[]
  photo: ReturnType<typeof screenshot>
  context?: { photo: ReturnType<typeof editorialPhoto>; caption: string; credit?: keyof typeof photoCredits }
  archived?: boolean
  extra?: readonly { photo: ReturnType<typeof screenshot>; caption: string }[]
  featured?: boolean
  galleryCategory?: string
  caseStudy: {
    audience: string
    dataset: string
    decision: string
    next: string
    scores?: { split: string; values: readonly { label: string; percent: number }[] }
  }
  summary: string
  metric: string
  stack: readonly string[]
  problem: string
  objective: string
  architecture: readonly string[]
  pipeline: string
  features: readonly string[]
  evaluation: string
  deployment: string
  limitations: string
  github: string
  demo?: string
  demoStatus?: 'unverified'
  preview?: ProjectPreview
}

export const projects: readonly Project[] = [
  {
    slug: 'hybrid-rag-knowledge-assistant', shortName: 'DocuMind AI', title: 'DocuMind AI — Intelligent PDF Knowledge Assistant', category: 'Generative AI · RAG · Full-Stack AI', filters: ['Generative AI', 'NLP'], featured: true,
    photo: screenshot('documind', 'DocuMind AI document workspace with chat, PDF library, and source evidence panel'),
    context: { photo: editorialPhoto('context-documents', 'Open book with papers on a warm study desk'), caption: 'Source material · The documents behind a research question' },
    summary: 'Upload PDFs, ask questions, and get context-aware answers with citations back to the source documents.',
    metric: '2 retrieval methods · dense + BM25', stack: ['Python', 'FastAPI', 'React', 'TypeScript', 'LangChain', 'Gemini', 'ChromaDB', 'BM25', 'Sentence Transformers', 'Docker'],
    problem: 'Relevant evidence may be spread across multiple documents, making manual lookup slow and hard to audit.',
    objective: 'Retrieve relevant passages from uploaded PDFs and let users check the evidence behind generated answers.',
    architecture: ['React chat workspace', 'FastAPI document service', 'ChromaDB + BM25 retrieval', 'Gemini answer with citations'],
    pipeline: 'Extract and chunk PDF text, embed passages with Sentence Transformers, index vectors in ChromaDB, and combine semantic matches with BM25 keyword results before generating an answer.',
    features: ['Multiple PDF uploads and indexing', 'Semantic and keyword retrieval', 'Gemini question answering', 'Source citations and PDF evidence viewer', 'React conversational workspace'],
    evaluation: 'The system combines two retrieval methods. The public materials do not establish a quantitative retrieval or answer-accuracy benchmark.',
    deployment: 'The React workspace is hosted on Netlify. The FastAPI service can be packaged with Docker.',
    limitations: 'Indexing and answering require a reachable FastAPI backend configured with Gemini credentials. Use non-sensitive sample PDFs on shared deployments.',
    github: 'https://github.com/sovan2006/AI-PDF-Chatbot',
    galleryCategory: 'Generative AI / RAG',
    caseStudy: { audience: 'Readers and researchers who need to trace answers back to source material.', dataset: 'User-supplied PDFs form the searchable corpus. Sentence Transformers embed the extracted chunks; Gemini produces answers from retrieved evidence.', decision: 'Dense retrieval covers paraphrases while BM25 can recover exact terms. Citations let readers inspect the evidence rather than relying on the generated answer alone.', next: 'Build a labeled, non-sensitive evaluation set and report recall at k and citation accuracy before tuning generation.' },
    demo: 'https://documind-ai-sovan.netlify.app/',
    preview: { viewport: desktopPreview, embedding: 'allowed', delay: 0 },
  },
  {
    slug: 'ai-text-summarization-api', shortName: 'SummarIQ AI', title: 'SummarIQ AI — Intelligent Text & Dialogue Summarizer', category: 'Generative AI · NLP · Transformers', filters: ['Generative AI', 'NLP', 'Deep Learning'], featured: true,
    photo: screenshot('summariq', 'SummarIQ AI homepage with a blue-and-white document illustration and summarization workspace preview'),
    context: { photo: editorialPhoto('context-transcripts', 'Notebook, tablet and computer keyboard on a sunlit desk'), caption: 'Research notes · From long conversations to a concise record' },
    summary: 'Turns conversations, meeting transcripts, chat logs, and long text into concise summaries with a fine-tuned transformer.',
    metric: 'T5-Small fine-tuned on SAMSum', stack: ['Python', 'PyTorch', 'Hugging Face Transformers', 'T5-Small', 'SAMSum', 'FastAPI', 'React', 'TypeScript', 'Vite', 'Tailwind CSS'],
    problem: 'Long transcripts and conversations can be difficult to review and share.',
    objective: 'Make it easy to compare a concise generated summary with its source and export the result.',
    architecture: ['React summarizer dashboard', 'FastAPI inference endpoint', 'T5-Small generation', 'Summary comparison and export'],
    pipeline: 'Fine-tune T5-Small on SAMSum dialogue-summary pairs. At inference, tokenize submitted text, generate an abstractive summary, and decode it for display.',
    features: ['Text input and TXT upload', 'Abstractive dialogue summarization', 'Original and summary comparison', 'Summary history', 'TXT and Markdown export'],
    evaluation: 'SAMSum is the documented fine-tuning dataset. No summary-quality score is claimed for the hosted application.',
    deployment: 'The React/Vite frontend is hosted on Netlify; FastAPI serves model inference separately.',
    limitations: 'The public homepage loads, but the documented deep link to the summarizer did not load directly during verification. Generation requires a reachable backend, and summaries should be checked against the source.',
    github: 'https://github.com/sovan2006/text-summarizer-fastapi',
    galleryCategory: 'NLP / Transformers',
    caseStudy: { audience: 'Readers reviewing meeting transcripts, chats, or long conversations.', dataset: 'SAMSum pairs short conversations with human-written summaries for fine-tuning T5-Small.', decision: 'The comparison view keeps the source available while reviewing generated text, separating the inference step from review and export.', next: 'Evaluate factual consistency on held-out examples and test longer transcripts separately from SAMSum conversations.' },
    demo: 'https://lustrous-elf-519a00.netlify.app/',
    preview: { viewport: desktopPreview, embedding: 'allowed', delay: -1.8 },
  },
  {
    slug: 'supportsense-ai', shortName: 'SupportSense AI', title: 'SupportSense AI — Customer Support Intelligence', category: 'NLP · Deep Learning', filters: ['NLP', 'Deep Learning'], featured: true,
    photo: screenshot('supportsense', 'SupportSense AI dashboard with a blue neural network graphic, model cards, and intent analytics navigation'),
    context: { photo: editorialPhoto('context-support', 'Customer support agents wearing headsets at a shared workstation'), caption: 'Customer support · Editorial photograph, not the project team' },
    summary: 'Classifies customer support queries by intent and exposes confidence, model comparison, and dataset exploration in a React dashboard.',
    metric: '99.50% ANN test accuracy · notebook', stack: ['Python', 'TensorFlow', 'Keras', 'ANN', 'LSTM', 'NLP', 'FastAPI', 'React', 'TypeScript', 'Tailwind CSS'],
    problem: 'Support messages can be difficult to triage consistently when users describe the same issue in different ways.',
    objective: 'Compare ANN and LSTM intent classifiers and make model outputs and confidence inspectable.',
    architecture: ['React intent dashboard', 'FastAPI inference API', 'Keras intent classifier', 'Label and confidence'],
    pipeline: 'Use 26,872 reference samples across 27 intents. Encode customer queries and compare ANN and LSTM models against the notebook’s held-out split.',
    features: ['Intent prediction and confidence', 'Intent analytics', 'Dataset explorer', 'Prediction history', 'ANN and LSTM model comparison'],
    evaluation: 'The repository records 99.50% ANN and 98.57% LSTM test accuracy in its notebook experiment. These are dataset-specific results, not production support metrics.',
    deployment: 'The React dashboard is on Netlify. Live inference and API-backed features use a separate FastAPI service.',
    limitations: 'Live predictions require a configured backend. Confidence scores are model outputs, not guarantees of correctness on new support traffic.',
    github: 'https://github.com/sovan2006/SupportSense',
    galleryCategory: 'NLP / Deep Learning',
    caseStudy: { audience: 'Support workflow builders and analysts exploring how incoming messages can be routed by intent.', dataset: '26,872 reference examples across 27 intents; the notebook compares ANN and LSTM models on its test split.', decision: 'Compare two model families and surface their predicted label and confidence instead of treating every routed message as equally certain.', next: 'Measure per-intent precision and recall on fresh support text and test a low-confidence manual-review path.', scores: { split: 'Notebook test accuracy', values: [{ label: 'ANN', percent: 99.5 }, { label: 'LSTM', percent: 98.57 }] } },
    demo: 'https://supportsense-ai.netlify.app/',
    preview: { viewport: desktopPreview, embedding: 'allowed', delay: -3.2 },
  },
  {
    slug: 'plant-disease-detection', shortName: 'AgriVision AI', title: 'AgriVision AI — AI-Powered Plant Disease Detection', category: 'Computer Vision · Deep Learning', filters: ['Computer Vision', 'Deep Learning'], featured: true,
    photo: screenshot('agrivision', 'AgriVision AI green crop-health homepage with a leaf photograph and model overview'),
    context: { photo: editorialPhoto('context-leaf', 'Dark late blight lesions on the surface of a tomato leaf'), caption: 'Field reference · Late blight on a tomato leaf; not a model prediction', credit: 'leaf' },
    summary: 'Classifies healthy and diseased plant leaf images using computer vision and EfficientNetB0 transfer learning.',
    metric: '96.94% validation accuracy · notebook', stack: ['Python', 'TensorFlow', 'Keras', 'CNN', 'EfficientNetB0', 'Transfer Learning', 'Streamlit'],
    problem: 'Similar-looking leaf symptoms are difficult to distinguish from an image alone.',
    objective: 'Build an image-upload workflow that returns a confidence-scored class from the PlantVillage label set.',
    architecture: ['Leaf image upload', 'Image preprocessing', 'EfficientNetB0 classifier', 'Class and confidence'],
    pipeline: 'The PlantVillage dataset contains 54,305 images across 38 classes and 14 crop groups. Compare a baseline CNN with a transfer-learning EfficientNetB0 model.',
    features: ['Interactive leaf image upload', 'Healthy and diseased leaf classes', 'Confidence-scored predictions', 'Crop and disease class overview'],
    evaluation: 'The notebook records 96.94% EfficientNetB0 validation accuracy. The hosted overview previously reported 95.7%; the repository does not establish an independent test-set or field accuracy for that figure.',
    deployment: 'The public AgriVision site is hosted on Netlify. The original Streamlit implementation is documented in the repository.',
    limitations: 'The separately hosted frontend integration is not documented in the repository. PlantVillage results do not establish reliability under field conditions.',
    github: 'https://github.com/sovan2006/plant-disease-detection-cnn-transfer-learning',
    galleryCategory: 'Computer Vision',
    caseStudy: { audience: 'Learners and researchers experimenting with image-based crop symptom classification.', dataset: 'PlantVillage provides 54,305 labeled leaf images in 38 classes. The notebook compares a baseline CNN with an EfficientNetB0 transfer-learning model.', decision: 'Transfer learning reuses learned image features; the class prediction and confidence are shown together without presenting either as a field diagnosis.', next: 'Validate on independently collected field images with clutter, varying lighting, and different cameras.', scores: { split: 'Notebook validation accuracy', values: [{ label: 'EfficientNetB0', percent: 96.94 }] } },
    demo: 'https://agrivision-ai-sovan.netlify.app/',
    preview: { viewport: desktopPreview, embedding: 'allowed', delay: -4.6 },
  },
  {
    slug: 'sonar-rock-vs-mine', shortName: 'SONAR', title: 'SONAR — Underwater Object Classification', category: 'Machine Learning', filters: ['Machine Learning'],
    photo: screenshot('sonar', 'Dark SONAR prediction interface with a measurement input and a prediction button'),
    summary: 'A binary classification benchmark using 60 frequency-based SONAR features per sample.',
    metric: '60 measurements per sample', stack: ['Python', 'Scikit-learn', 'Logistic Regression', 'NumPy', 'Pandas', 'Flask'],
    problem: 'This educational benchmark explores classification from numerical features rather than images.',
    objective: 'Present a simple interface for comparing input measurements with a trained baseline.',
    architecture: ['Measurement form', 'Flask application', 'Scikit-learn baseline', 'Class label'],
    pipeline: 'The repository uses tabular benchmark measurements with a logistic regression baseline.',
    features: ['Interactive measurement input', 'Binary class prediction'],
    evaluation: 'The feature count is a dataset property, not an accuracy claim. This case study does not report operational performance.',
    deployment: 'The prediction interface is hosted on Render.',
    limitations: 'This is a benchmark demonstration only, not a system for identifying objects in the field.',
    github: 'https://github.com/sovan2006/SONAR-Rock-vs-Mine-Prediction',
    caseStudy: { audience: 'Students learning binary classification from numerical measurements.', dataset: 'The benchmark represents each observation with 60 frequency-derived measurements and a binary class label.', decision: 'A logistic regression baseline makes it possible to explore the tabular classification problem without requiring an image model or field data.', next: 'Publish cross-validation results and per-class errors on the benchmark; keep the demo separate from operational use.' },
    demo: 'https://sonar-rock-vs-mine-prediction.onrender.com/',
    demoStatus: 'unverified',
  },
  {
    slug: 'credit-card-fraud-detection', shortName: 'Fraud Detection', title: 'Credit Card Fraud Detection', category: 'Machine Learning · Financial Analytics', filters: ['Machine Learning'],
    photo: screenshot('fraud', 'Credit Card Fraud Detection application with a transaction-feature form and prediction button'),
    extra: [{ photo: screenshot('fraud-result', 'Archived fraud detection interface showing an example transaction classification'), caption: 'Example output · archived repository screenshot, not an evaluation result' }],
    summary: 'An educational logistic regression application that flags suspicious transactions from supplied transaction features.',
    metric: 'Binary classification · logistic regression', stack: ['Python', 'Scikit-learn', 'Logistic Regression', 'Pandas', 'NumPy', 'Flask'],
    problem: 'Suspicious transactions are uncommon, making aggregate accuracy alone a poor signal of model usefulness.',
    objective: 'Explore supervised classification and expose the result through a simple transaction form.',
    architecture: ['Transaction form', 'Flask prediction endpoint', 'Logistic regression', 'Predicted class and probability'],
    pipeline: 'Transform structured transaction inputs into the features expected by the trained classifier and return a binary prediction.',
    features: ['Structured transaction inputs', 'Classification and probability display'],
    evaluation: 'The repository discusses precision, recall, and confusion-matrix evaluation. No performance number is claimed for the web deployment.',
    deployment: 'The web form is hosted on Render.',
    limitations: 'Educational only. Do not enter card details or use predictions to authorize or deny a payment.',
    github: 'https://github.com/sovan2006/Credit_card_Fraud_Detection',
    caseStudy: { audience: 'Learners studying class imbalance in transaction classification.', dataset: 'The model uses structured transaction features; the portfolio demo is not intended for real payment data.', decision: 'The form exposes an example classification while the evaluation discussion separates fraud-class precision and recall from overall accuracy.', next: 'Compare precision–recall curves and threshold trade-offs on a held-out split before making any performance claim.' },
    demo: 'https://credit-card-fraud-detection-1s7i.onrender.com',
    demoStatus: 'unverified',
  },
  {
    slug: 'loan-approval-prediction', shortName: 'Loan Approval', title: 'Loan Approval Prediction', category: 'Machine Learning', filters: ['Machine Learning'],
    photo: screenshot('loan', 'Archived Loan Approval Prediction form with applicant, loan, and credit details'),
    archived: true,
    summary: 'An educational supervised-learning application exploring loan approval classification with structured applicant features.',
    metric: 'Structured inputs · logistic regression', stack: ['Python', 'Scikit-learn', 'Logistic Regression', 'Pandas', 'Flask', 'Joblib'],
    problem: 'Structured applicant features need consistent preprocessing before they can be passed to a classifier.',
    objective: 'Explore an end-to-end supervised-learning workflow from tabular features to a browser form.',
    architecture: ['Applicant feature form', 'Flask application', 'Joblib model artifact', 'Example classification'],
    pipeline: 'Prepare categorical and numeric applicant features and run logistic regression with the same feature representation at inference time.',
    features: ['Structured applicant and loan inputs', 'Educational approval classification'],
    evaluation: 'The public README does not supply a completed benchmark score. No accuracy or lending-quality claim is made.',
    deployment: 'Source and an archived interface screenshot are available on GitHub.',
    limitations: 'The Render page loads but uses browser-side rules rather than the repository’s trained classifier, so it is not linked as a live model demo. Do not use this experiment for lending decisions.',
    github: 'https://github.com/sovan2006/Loan-Approval-Prediction',
    caseStudy: { audience: 'Learners practicing categorical preprocessing and serving a tabular model.', dataset: 'Applicant, credit and loan attributes are represented as categorical and numeric features for a logistic regression model.', decision: 'The archived interface is shown separately from the model artifact because the public browser rules do not establish parity with the trained classifier.', next: 'Verify feature parity end to end and document the benchmark split before considering a new model-backed demo.' },
  },
  {
    slug: 'stock-price-forecasting', shortName: 'Stock Forecasting', title: 'Stock Price Forecasting', category: 'Deep Learning · Time-Series Analysis', filters: ['Deep Learning'],
    photo: screenshot('stock', 'Archived stock forecasting dashboard with market inputs and an example forecast panel'),
    extra: [{ photo: screenshot('stock-result', 'Archived stock forecasting chart comparing historical points with a next-step forecast'), caption: 'Forecast chart · archived repository screenshot, not a performance benchmark' }],
    archived: true,
    summary: 'An educational LSTM experiment that explores next-day closing-price forecasts using historical S&P 500 data.',
    metric: 'LSTM · next-day forecast', stack: ['Python', 'TensorFlow', 'Keras', 'LSTM', 'Pandas', 'NumPy', 'Scikit-learn', 'Flask'],
    problem: 'Temporal dependencies make historical price series a different modeling task from independent tabular records.',
    objective: 'Explore sequence modeling and visualize an example next-step prediction against past data.',
    architecture: ['Market inputs', 'Flask application', 'LSTM forecast', 'Prediction and chart'],
    pipeline: 'Prepare historical sequential inputs, scale data for the model, and use an LSTM to estimate the next closing value.',
    features: ['Market feature input', 'Example next-day prediction', 'Historical chart and forecast visualization'],
    evaluation: 'The repository describes regression error metrics, but no independently verified out-of-sample score is presented here.',
    deployment: 'Source and archived dashboard screenshots are available on GitHub. The documented Railway deployment returned HTTP 404 during verification.',
    limitations: 'This educational experiment is not investment advice or evidence of trading performance.',
    github: 'https://github.com/sovan2006/Stock-Price-Prediction',
    caseStudy: { audience: 'Learners exploring sequence models for historical market data.', dataset: 'Historical S&P 500 prices are scaled and represented as sequences for next-day closing-price forecasting with an LSTM.', decision: 'The archived chart compares historical observations with an example next-step forecast, not an out-of-sample accuracy measurement.', next: 'Compare against a last-value baseline with time-ordered walk-forward evaluation and report errors in price units.' },
  },
]

export const portfolioAttachmentPath = '/portfolio/attachments/'

export const experience = [
  {
    role: 'Artificial Intelligence Engineer Intern', company: 'AIVI Intelligence Pvt. Ltd.', dates: '20 September 2026 – 17 December 2026',
    photo: editorialPhoto('experience-aivi', 'Developer holding a phone beside a laptop displaying source code'),
    photoCaption: 'Software development workspace · Editorial photograph, not AIVI premises',
    documents: [
      ['Internship completion certificate', 'aivi-completion-certificate.jpg', { width: 1876, height: 1318 }],
      ['Internship completion certificate', 'aivi-completion-certificate.pdf'],
      ['Internship offer letter', 'aivi-offer-letter.pdf'],
      ['Letter of intent', 'aivi-letter-of-intent.pdf'],
    ],
    details: [
      'Led interview orchestration and conversation flow development, implementing a deterministic six-stage interview lifecycle.',
      'Developed Python and Pydantic contracts for session metadata, versioning, and serialization.',
      'Validated 7 legal and 29 illegal state transitions; the recorded local suite passed 30 of 30 automated tests.',
      'Performed structured QA and root cause analysis across CampusOS workflows and collaborated on backend integration.',
    ],
  },
  {
    role: 'Machine Learning Intern', company: 'Suvidha Foundation', dates: 'February 2026 – April 2026',
    photo: editorialPhoto('experience-suvidha', 'Tomato plants inside a greenhouse on a farm in Libya'),
    photoCaption: 'Greenhouse crops · Field context, not a Suvidha site or training sample',
    documents: [
      ['Internship completion certificate', 'suvidha-completion-certificate.jpeg', { width: 1100, height: 700 }],
      ['Letter of recommendation', 'suvidha-recommendation.pdf'],
      ['Internship offer letter', 'suvidha-offer-letter.pdf'],
    ],
    details: [
      'Developed and evaluated YOLO-based crop and weed detectors using Python and PyTorch.',
      'Prepared and annotated computer vision datasets using OpenCV and trained models in Kaggle GPU environments.',
      'Benchmarked precision, recall, mAP, and inference performance. Received a Letter of Recommendation.',
    ],
  },
] as const

export const skills = [
  ['Programming & Databases', ['Python', 'SQL']],
  ['Machine Learning', ['Scikit-learn', 'Feature Engineering', 'Data Preprocessing', 'Model Evaluation', 'Predictive Modeling']],
  ['Deep Learning', ['PyTorch', 'TensorFlow', 'Keras', 'CNN', 'ANN', 'LSTM', 'EfficientNetB0', 'YOLO']],
  ['Generative AI', ['LLMs', 'RAG', 'LangChain', 'Hugging Face Transformers', 'ChromaDB', 'FAISS', 'Prompt Engineering', 'T5']],
  ['Backend Engineering', ['FastAPI', 'Flask', 'REST APIs', 'Pydantic', 'API Integration', 'Model Deployment']],
  ['Frontend Development', ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Streamlit']],
  ['Development & Deployment', ['Git', 'GitHub', 'Docker', 'Kaggle', 'Google Colab', 'Netlify', 'Render']],
] as const

export const services = [
  ['Artificial Intelligence', 'Applied AI for document question answering and text summarization.', ['NLP', 'Python', 'Hugging Face'], projects[1].slug, expertisePhotos.ai],
  ['Full-Stack Development', 'React workspaces that connect model inference to user-facing predictions.', ['React', 'TypeScript', 'FastAPI'], projects[2].slug, editorialPhoto('full-stack', 'Overhead view of a development desk with a laptop and external displays')],
  ['Machine Learning', 'Training, validating and deploying classification and predictive models.', ['TensorFlow', 'PyTorch', 'Scikit-learn'], projects[2].slug, expertisePhotos.modelTraining],
  ['Computer Vision', 'Transfer learning for leaf classification and YOLO for agricultural object detection.', ['EfficientNetB0', 'TensorFlow', 'YOLO'], projects[3].slug, editorialPhoto('agricultural-vision', 'Rows of tomato plants growing in a greenhouse', 960)],
  ['Backend Engineering', 'Python inference APIs and deterministic session logic with typed data contracts.', ['FastAPI', 'Pydantic', 'REST APIs'], projects[1].slug, expertisePhotos.backend],
  ['Generative AI', 'Document-grounded assistants using hybrid retrieval and source attribution.', ['LLMs', 'RAG', 'LangChain'], projects[0].slug, editorialPhoto('rag', 'Overhead view of a reader comparing an open book with a laptop')],
  ['Data Engineering', 'Dataset preparation, feature engineering and preprocessing for model training.', ['SQL', 'Pandas', 'NumPy'], projects[5].slug, expertisePhotos.pipelines],
] as const

export const process = [
  ['Research', 'Identify the problem, constraints and criteria for success.'],
  ['Architecture', 'Define the model, data flow and system interfaces.'],
  ['Development', 'Implement the pipeline and test each stage as it takes shape.'],
  ['Optimization', 'Measure performance and review failure modes.'],
] as const

export const articles = [
  ['trustworthy-rag', 'What makes a RAG system trustworthy?', 'Applied AI', 'Measure retrieval before tuning generation. Start with questions whose supporting passages you can identify, then check if those passages make it into the candidate set. Separate citation accuracy from answer accuracy, and explicitly test questions the system should decline to answer.'],
  ['api-boundaries', 'Designing APIs around failure', 'Architecture', 'Start with the caller’s recovery options. Make failure categories stable, document which calls are safe to retry, and use idempotency where a retried operation could otherwise create duplicate state.'],
  ['baseline-first', 'Build the baseline first', 'Machine Learning', 'A simple baseline gives every later experiment a reference point. Use the same train and evaluation split, pick a metric that reflects the decision the model supports, and record where the baseline fails.'],
  ['observable-pipelines', 'Making pipelines observable', 'Data Engineering', 'Record the input version, stage and outcome for each run. Give operators a way to connect summary errors to the affected data, and distinguish a transient failure from a batch that needs human review.'],
  ['accessible-states', 'Designing useful empty states', 'Full Stack', 'An empty view should say what is missing, whether that absence is expected, and what someone can do next. Distinguish no data, no matches, and network failure so the right recovery action stays visible.'],
  ['validation-layers', 'Where validation belongs', 'Backend', 'Validate inputs early for fast feedback and enforce durable invariants at the write boundary. A friendly error in the UI is useful, but it cannot replace validation on the server.'],
  ['latency-budgets', 'Set a latency budget before optimizing', 'Architecture', 'Define the response time that matters to the user and examine the slow tail, not just the average. Measure each stage before choosing whether to reduce work, cache it, or move it off the request path.'],
  ['ship-smaller', 'Design for smaller releases', 'Full Stack', 'A small release is easier to observe and reverse. Separate schema compatibility from feature activation, and agree on the signals that should pause a rollout before the first user sees the change.'],
] as const

export const articleCovers: Record<(typeof articles)[number][0], ReturnType<typeof editorialPhoto>> = {
  'trustworthy-rag': editorialPhoto('note-rag', 'Hands comparing printed charts at a wooden research table'),
  'api-boundaries': editorialPhoto('note-api', 'Network switch with visible Ethernet connections'),
  'baseline-first': editorialPhoto('note-baseline', 'Printed charts being compared with handwritten notes'),
  'observable-pipelines': editorialPhoto('note-observability', 'Overhead view of a desk with a laptop, tablet and notebook'),
  'accessible-states': editorialPhoto('note-empty', 'Three white letter tiles spelling WEB against an empty charcoal surface'),
  'validation-layers': editorialPhoto('note-input', 'Close-up of a source code editor with syntax highlighting'),
  'latency-budgets': editorialPhoto('note-latency', 'Two monitors at a workstation with low ambient lighting'),
  'ship-smaller': editorialPhoto('note-deploy', 'Close-up of a code editor on a development monitor'),
}
