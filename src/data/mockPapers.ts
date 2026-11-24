import { ResearchPaper } from '../types';

export const MOCK_PAPERS: ResearchPaper[] = [
  {
    id: 'paper-1',
    title: 'Attention Is All You Need: The Transformer Architecture',
    authors: ['Ashish Vaswani', 'Noam Shazeer', 'Niki Parmar', 'Jakob Uszkoreit', 'Llion Jones', 'Aidan N. Gomez', 'Łukasz Kaiser', 'Illia Polosukhin'],
    primaryAffiliation: 'Google Brain / Google Research',
    date: '2023-10-14',
    publishedIn: 'NeurIPS (Classic Milestone Archive)',
    domain: 'Large Language Models',
    teaBlend: 'Black Tea',
    readingTimeMinutes: 6,
    citations: 118420,
    rating: 4.98,
    brewCount: 34200,
    isFeatured: true,
    isPreprint: false,
    arxivId: '1706.03762',
    url: 'https://arxiv.org/abs/1706.03762',
    abstract: 'The dominant sequence transduction models are based on complex recurrent or convolutional neural networks in an encoder-decoder configuration. We propose the Transformer, a model architecture eschewing recurrence and instead relying entirely on an attention mechanism to draw global dependencies between input and output.',
    summary: {
      en: 'The breakthrough paper that replaced slow recurrent networks with Multi-Head Self-Attention, allowing neural nets to process sentences all at once. This single architecture powers modern LLMs like ChatGPT, Claude, and Gemini.',
      hi: 'यह क्रांतिकारी शोध पत्र जिसने पुराने धीमे रिकरेंट नेटवर्क्स (RNN) को मल्टी-हेड सेल्फ-अटेंशन से बदल दिया। इसने वाक्यों को एक साथ प्रोसेस करने की अनुमति दी और आज के चैटजीपीटी, क्लॉड और जेमिनी का आधार बना।',
      mr: 'हा एक अत्यंत क्रांतिकारक रिसर्च पेपर आहे ज्याने पारंपारिक रीकरंट मॉडेल्स ऐवजी सेल्फ-अटेंशन मेकॅनिझम आणले. या आर्किटेक्चरमुळे आजचे आधुनिक लार्ज लँग्वेज मॉडेल्स (LLMs) शक्य झाले आहेत.'
    },
    keyTakeaways: [
      'Eliminated recurrent loops, enabling massive parallelization during training.',
      'Introduced Multi-Head Attention to attend to information from different representation subspaces.',
      'Positions are injected via Sinusoidal Positional Encoding.',
      'Foundation for modern generative AI and foundation models.'
    ],
    flashcards: [
      {
        id: 'fc-1-1',
        front: 'What does Self-Attention calculate in a Transformer?',
        back: 'It computes similarity scores between queries (Q) and keys (K) to produce weighted sums of values (V): Softmax((Q*K^T)/sqrt(d_k))*V.',
        tag: 'Architecture'
      },
      {
        id: 'fc-1-2',
        front: 'Why did Transformers scale better than LSTMs/RNNs?',
        back: 'Transformers do not require sequential time-stepping; entire sequences are processed simultaneously in parallel on GPUs.',
        tag: 'Scalability'
      }
    ],
    tags: ['Transformer', 'Self-Attention', 'Deep Learning', 'Foundational'],
    practicalImpact: 'Powers 99% of today’s generative AI chatbots, machine translation, and coding assistants.'
  },
  {
    id: 'paper-2',
    title: 'DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning',
    authors: ['DeepSeek-AI Team', 'Daya Guo', 'Dejian Yang', 'Haowei Zhang', 'Junxiao Song', 'Ruoyu Zhang'],
    primaryAffiliation: 'DeepSeek AI Lab',
    date: '2025-01-22',
    publishedIn: 'arXiv Preprint',
    domain: 'Generative AI',
    teaBlend: 'Green Tea',
    readingTimeMinutes: 5,
    citations: 4520,
    rating: 4.95,
    brewCount: 29800,
    isFeatured: true,
    isPreprint: true,
    arxivId: '2501.12948',
    url: 'https://arxiv.org/abs/2501.12948',
    abstract: 'We introduce our first-generation reasoning models, DeepSeek-R1-Zero and DeepSeek-R1. DeepSeek-R1-Zero, a model trained via large-scale reinforcement learning (RL) without supervised fine-tuning (SFT) as a preliminary step, demonstrates remarkable reasoning capabilities. DeepSeek-R1 further incorporates multi-stage training and cold-start data.',
    summary: {
      en: 'Reveals how pure Reinforcement Learning (RL) can teach LLMs to think step-by-step and verify their own math and logic proofs without needing expensive human-labeled chain-of-thought demonstrations.',
      hi: 'यह पेपर दर्शाता है कि कैसे शुद्ध रीइन्फोर्समेंट लर्निंग (RL) बिना मानवीय लेबल वाले डेटा के भी भाषा मॉडलों को चरण-दर-चरण सोचना और आत्म-सुधार करना सिखा सकती है।',
      mr: 'सुपरव्हायझ्ड फायन-ट्यूनिंग शिवाय केवळ रीइन्फोर्समेंट लर्निंग (RL) वापरून मॉडेलमध्ये जटिल विचारक्षमता आणि लॉजिकल रिझनिंग कसे निर्माण करता येते, याचे हे उत्कृष्ट प्रात्यक्षिक आहे.'
    },
    keyTakeaways: [
      'DeepSeek-R1-Zero emerges with "aha moments" purely driven by rule-based reward incentives.',
      'Multi-stage training combines cold-start reasoning seeds with rejection sampling.',
      'Distilled lightweight models (1.5B, 7B, 14B) match or exceed much larger proprietary baselines in math and code.',
      'Dramatic reduction in compute and training cost.'
    ],
    flashcards: [
      {
        id: 'fc-2-1',
        front: 'What is the "Aha Moment" observed during DeepSeek-R1-Zero training?',
        back: 'The model independently learned to re-evaluate its initial thoughts and allocate more thinking tokens to verify answers.',
        tag: 'RL Dynamics'
      }
    ],
    tags: ['Reasoning', 'Reinforcement Learning', 'Open Weights', 'Test-Time Compute'],
    practicalImpact: 'Democratized frontier reasoning models for local edge devices and open-source research.'
  },
  {
    id: 'paper-3',
    title: 'LoRA: Low-Rank Adaptation of Large Language Models',
    authors: ['Edward J. Hu', 'Yelong Shen', 'Phillip Wallis', 'Zeyuan Allen-Zhu', 'Yuanzhi Li', 'Shean Wang', 'Weizhu Chen'],
    primaryAffiliation: 'Microsoft Corporation',
    date: '2024-03-12',
    publishedIn: 'ICLR 2022 / Journal Revision',
    domain: 'Systems & Infra',
    teaBlend: 'Quick Sip',
    readingTimeMinutes: 3,
    citations: 18940,
    rating: 4.89,
    brewCount: 21400,
    isFeatured: false,
    isPreprint: false,
    arxivId: '2106.09685',
    url: 'https://arxiv.org/abs/2106.09685',
    abstract: 'An important paradigm of natural language processing consists of large-scale pre-training on general domain data and adaptation to particular tasks. We propose Low-Rank Adaptation, or LoRA, which freezes the pre-trained model weights and injects trainable rank decomposition matrices into each layer of the Transformer architecture.',
    summary: {
      en: 'A parameter-efficient fine-tuning technique that freezes the billion-parameter model and only trains tiny low-rank adapter matrices, slashing GPU VRAM requirements by over 70% with zero inference latency overhead.',
      hi: 'यह तकनीक बड़े मॉडल्स को बहुत कम जीपीयू मेमोरी में फाइन-ट्यून करने में मदद करती है। मुख्य मॉडल के वजन स्थिर रखकर सिर्फ छोटे मैट्रिक्स को ट्रेन किया जाता है।',
      mr: 'कमी संगणकीय साधनांमध्ये (GPU) प्रचंड मोठे मॉडेल्स कस्टमाइझ करण्यासाठी LoRA पद्धत अत्यंत उपयुक्त आहे. यात मुख्य मॉडेल फ्रीझ करून फक्त लहान मॅट्रिक्स ट्रेन केले जातात.'
    },
    keyTakeaways: [
      'Reduces the number of trainable parameters by 10,000 times for GPT-3 175B.',
      'Reduces GPU memory requirement from 1.2TB down to ~350MB for adapter weights.',
      'Enables rapid swapping of domain adapters on a single shared foundation model in production.'
    ],
    flashcards: [
      {
        id: 'fc-3-1',
        front: 'What is the mathematical formulation of LoRA update?',
        back: 'W_new = W_0 + (B * A) * (alpha / r), where W_0 is frozen, B is d x r, and A is r x k.',
        tag: 'Math'
      }
    ],
    tags: ['PEFT', 'Optimization', 'GPU Memory', 'Fine-Tuning'],
    practicalImpact: 'Enables individuals and small teams to fine-tune massive open models on consumer GPUs.'
  },
  {
    id: 'paper-4',
    title: 'Segment Anything (SAM 2): Real-Time Visual Segmentation in Videos and Images',
    authors: ['Alexander Kirillov', 'Eric Mintun', 'Nikhila Ravi', 'Hanzi Mao', 'Chloe Rolland', 'Laura Gustafson'],
    primaryAffiliation: 'Meta FAIR',
    date: '2024-08-01',
    publishedIn: 'Meta AI Tech Report',
    domain: 'Computer Vision',
    teaBlend: 'Steeped Deep',
    readingTimeMinutes: 7,
    citations: 3120,
    rating: 4.91,
    brewCount: 17800,
    isFeatured: false,
    isPreprint: true,
    arxivId: '2408.00714',
    url: 'https://arxiv.org/abs/2408.00714',
    abstract: 'We present Segment Anything Model 2 (SAM 2), a foundation model for promptable visual segmentation in images and videos. We treat video as a generalized form of image where user interactions can be provided at any frame and propagated spatio-temporally.',
    summary: {
      en: 'Extends promptable segmentation from single static photos to continuous 60fps video streams using a memory attention bank that tracks masks across time and occlusion.',
      hi: 'सैम 2 कंप्यूटर विज़न में छवियों और वीडियो दोनों में किसी भी वस्तु को एक क्लिक से सटीक रूप से अलग (segment) करने की क्षमता प्रदान करता है।',
      mr: 'इमेज तसेच हाय-स्पीड व्हिडिओमध्ये कोणत्याही वस्तूला रीअल-टाइममध्ये अचूकपणे ट्रॅक आणि सेपरेट करण्याची क्षमता SAM 2 मॉडेल देते.'
    },
    keyTakeaways: [
      'Streaming memory architecture stores spatio-temporal representations of prior frames.',
      'Real-time inference speed of ~44 FPS on modern hardware.',
      'Interactive prompt refinement allows correcting masks on subsequent frames.'
    ],
    flashcards: [
      {
        id: 'fc-4-1',
        front: 'How does SAM 2 maintain identity across occlusion in video?',
        back: 'A memory bank caches past interactions and conditioning vectors, matching them with current features using cross-attention.',
        tag: 'Vision'
      }
    ],
    tags: ['Computer Vision', 'Segmentation', 'Video AI', 'Multimodal'],
    practicalImpact: 'Automates video editing, robotic perception, augmented reality, and medical imaging scans.'
  },
  {
    id: 'paper-5',
    title: 'AlphaFold 3: Accurate Structure Prediction of Biomolecular Complexes',
    authors: ['Josh Abramson', 'Jonas Adler', 'Jack Dunger', 'Richard Evans', 'Tim Green', 'Alexander Pritzel', 'Demis Hassabis', 'John Jumper'],
    primaryAffiliation: 'Google DeepMind & Isomorphic Labs',
    date: '2024-05-08',
    publishedIn: 'Nature 630',
    domain: 'Bio-AI & Health',
    teaBlend: 'Steeped Deep',
    readingTimeMinutes: 8,
    citations: 2890,
    rating: 4.99,
    brewCount: 22100,
    isFeatured: true,
    isPreprint: false,
    doi: '10.1038/s41586-024-07487-w',
    url: 'https://nature.com/articles/s41586-024-07487-w',
    abstract: 'The interaction of proteins with other molecules is central to cellular biology. We introduce AlphaFold 3 with an updated diffusion-based architecture capable of predicting joint structures of complexes including proteins, nucleic acids, small molecules, ions, and modified residues.',
    summary: {
      en: 'Revolutionary biology AI that predicts not only protein 3D shapes, but how proteins bind with DNA, RNA, drugs, and ligands using a unified generative diffusion module.',
      hi: 'अल्फाफोल्ड 3 प्रोटीन, डीएनए, आरएनए और दवा के अणुओं के 3डी संपर्क का सटीक अनुमान लगाता है, जिससे नई दवाओं का विकास वर्षों से घटकर महीनों में संभव हो गया है।',
      mr: 'बायोटेक्नॉलॉजीतील महाक्रांती! प्रोटीन्स, डीएनए आणि औषधी घटकांचे ३डी स्ट्रक्चर अचूक वर्तवणारे हे मॉडेल कर्करोग व इतर रोगांवरील संशोधनाला प्रचंड गती देते.'
    },
    keyTakeaways: [
      'Replaced AlphaFold 2 structural head with an atom-level diffusion module.',
      'Predicts protein-ligand interactions with 50% greater accuracy than traditional physics-based docking.',
      'Broadens biomolecular modeling to all biological entities of life.'
    ],
    flashcards: [
      {
        id: 'fc-5-1',
        front: 'What core generative mechanism replaces the invariant point head in AF3?',
        back: 'A 3D coordinate diffusion module that operates directly on atomic clouds without domain-specific torsional limits.',
        tag: 'Diffusion'
      }
    ],
    tags: ['Bioinformatics', 'Proteins', 'Diffusion Models', 'Drug Discovery'],
    practicalImpact: 'Speeds up novel therapeutics design and vaccine creation against emergent pathogens.'
  },
  {
    id: 'paper-6',
    title: 'Mobile ALOHA: Learning Bimanual Mobile Manipulation with Low-Cost Whole-Body Teleoperation',
    authors: ['Zipeng Fu', 'Tony Z. Zhao', 'Chelsea Finn'],
    primaryAffiliation: 'Stanford University',
    date: '2024-01-04',
    publishedIn: 'IEEE ICRA 2024 Best Paper Nominee',
    domain: 'Robotics & Embodied',
    teaBlend: 'Green Tea',
    readingTimeMinutes: 4,
    citations: 1840,
    rating: 4.92,
    brewCount: 16500,
    isFeatured: false,
    isPreprint: true,
    arxivId: '2401.02117',
    url: 'https://arxiv.org/abs/2401.02117',
    abstract: 'Bimanual mobile manipulation is essential for robots in domestic environments. We present Mobile ALOHA, a low-cost, whole-body teleoperation system for bimanual mobile manipulation that costs under $32,000 and can learn complex tasks like cooking and elevator navigation.',
    summary: {
      en: 'An open-source hardware and imitation learning framework that enables robots to cook shrimp, open cabinets, call elevators, and clean kitchens with just 50 demonstrations per task.',
      hi: 'यह कम लागत वाला रोबोटिक प्लेटफॉर्म दिखाता है कि कैसे रोबोट केवल कुछ प्रदर्शनों को देखकर इंसानों की तरह खाना पकाना और घर के काम करना सीख सकते हैं।',
      mr: 'कमी खर्चात घरामध्ये स्वयंचलित कामे करणारा, स्वयंपाक बनवणारा आणि लिफ्ट वापरणारा रोबोट तयार करण्यासाठी मोफत आणि ओपन-सोर्स फ्रेमवर्क.'
    },
    keyTakeaways: [
      'Built with off-the-shelf consumer actuators costing <$32k compared to $200k+ research robots.',
      'Co-training with static bimanual datasets boosts mobile task performance by 34%.',
      'Demonstrated 90%+ autonomous success on multi-stage daily chores.'
    ],
    flashcards: [
      {
        id: 'fc-6-1',
        front: 'What learning algorithm is used to train Mobile ALOHA policies?',
        back: 'Action Chunking with Transformers (ACT) combined with whole-body teleoperated imitation learning.',
        tag: 'Robotics'
      }
    ],
    tags: ['Robotics', 'Imitation Learning', 'Open Hardware', 'Embodied AI'],
    practicalImpact: 'Lowered the cost barrier for domestic assistance and elder care robotics research.'
  },
  {
    id: 'paper-7',
    title: 'Quantum Advantage with Superconducting Qubits in Random Circuit Sampling',
    authors: ['Yulin Wu', 'Wan-Su Bao', 'Sirui Cao', 'Fusheng Chen', 'Ming-Cheng Chen', 'Chao-Yang Lu', 'Jian-Wei Pan'],
    primaryAffiliation: 'University of Science and Technology of China',
    date: '2023-11-19',
    publishedIn: 'Physical Review Letters',
    domain: 'Quantum Computing',
    teaBlend: 'Black Tea',
    readingTimeMinutes: 6,
    citations: 2150,
    rating: 4.86,
    brewCount: 9400,
    isFeatured: false,
    isPreprint: false,
    doi: '10.1103/PhysRevLett.127.180501',
    url: 'https://doi.org/10.1103/PhysRevLett.127.180501',
    abstract: 'We have developed a 66-qubit quantum processor, Zuchongzhi, to perform random circuit sampling. The sampling task, which took about 1.2 hours on the quantum processor, would take the strongest existing classical supercomputer an estimated several decades to simulate.',
    summary: {
      en: 'Demonstrates unambiguous physical proof that quantum processors can solve computational sampling benchmarks exponentially faster than any classical supercomputer on Earth.',
      hi: 'इस शोध में प्रदर्शित किया गया है कि 66-क्यूबिट क्वांटम प्रोसेसर कुछ ही घंटों में वह गणना कर सकता है जिसे पारंपरिक सुपरकंप्यूटर दशकों में भी नहीं कर पाते।',
      mr: 'क्वांटम कॉम्प्युटिंगची खरी क्षमता सिद्ध करणारा रिसर्च! जे गणित सोडवायला सध्याच्या सर्वात वेगवान सुपरकंप्यूटरला दशके लागतील, ते या क्वांटम चिपने काही तासांत सोडवले.'
    },
    keyTakeaways: [
      '66 functional superconducting qubits arranged in a two-dimensional grid.',
      'Cross-entropy benchmarking confirms sampling fidelity far above classical simulation thresholds.',
      'Milestone toward scalable fault-tolerant quantum algorithms.'
    ],
    flashcards: [
      {
        id: 'fc-7-1',
        front: 'What does "Quantum Advantage" mean in practice?',
        back: 'A programmable quantum device solving a computational task substantially faster than any known classical algorithm.',
        tag: 'Quantum'
      }
    ],
    tags: ['Quantum Computing', 'Superconducting', 'Physics', 'Hardware'],
    practicalImpact: 'Foundational step toward cryptographic breakthroughs and quantum material simulations.'
  },
  {
    id: 'paper-8',
    title: 'Constitutional AI: Harmlessness from AI Feedback',
    authors: ['Yuntao Bai', 'Saurav Kadavath', 'Sandhini Kundu', 'Amanda Askell', 'John Kernion', 'Dario Amodei', 'Jared Kaplan'],
    primaryAffiliation: 'Anthropic',
    date: '2023-12-15',
    publishedIn: 'arXiv / Anthropic Safety Series',
    domain: 'Generative AI',
    teaBlend: 'Herbal Blend',
    readingTimeMinutes: 5,
    citations: 4100,
    rating: 4.88,
    brewCount: 15200,
    isFeatured: false,
    isPreprint: true,
    arxivId: '2212.08073',
    url: 'https://arxiv.org/abs/2212.08073',
    abstract: 'We explore training harmless AI assistants through self-improvement without human feedback on harmful outputs. The only human input is a list of principles or a constitution. The method uses both supervised learning (critique and revision) and Reinforcement Learning from AI Feedback (RLAIF).',
    summary: {
      en: 'Introduces RLAIF (Reinforcement Learning from AI Feedback) guided by a written human "Constitution", allowing AI systems to critique and align themselves without subjecting humans to traumatic data reviews.',
      hi: 'एआई को सुरक्षित और उपयोगी बनाने के लिए "संविधान" आधारित दृष्टिकोण, जहाँ मॉडल स्वयं अपने उत्तरों की समीक्षा करता है और मानवीय हस्तक्षेप के बिना सुधार करता है।',
      mr: 'एआय मॉडेल्सना सुरक्षित आणि नैतिक बनवण्यासाठी मानवी तत्त्वांची "घटना" (Constitution) वापरून स्वयंचलित मूल्यमापन करणारी ही कार्यपद्धती आहे.'
    },
    keyTakeaways: [
      'Self-correction: model critiques its own drafts against principles and rewrites them.',
      'RLAIF matches or beats human preference feedback (RLHF) with zero labeler fatigue.',
      'Allows transparent adjustment of AI behavioral bounds via natural language rules.'
    ],
    flashcards: [
      {
        id: 'fc-8-1',
        front: 'What is the primary difference between RLHF and RLAIF?',
        back: 'RLHF relies on human crowdsourced labelers to rank outputs; RLAIF uses another aligned model guided by constitutional rules to rank outputs.',
        tag: 'Safety'
      }
    ],
    tags: ['AI Safety', 'Alignment', 'RLAIF', 'Ethics'],
    practicalImpact: 'Standard practice for corporate AI safety guardrails and automated compliance.'
  },
  {
    id: 'paper-9',
    title: 'FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning',
    authors: ['Tri Dao'],
    primaryAffiliation: 'Princeton University / Together AI',
    date: '2024-04-18',
    publishedIn: 'ICLR 2024 Spotlight',
    domain: 'Systems & Infra',
    teaBlend: 'Quick Sip',
    readingTimeMinutes: 3,
    citations: 5410,
    rating: 4.97,
    brewCount: 19800,
    isFeatured: false,
    isPreprint: false,
    arxivId: '2307.08691',
    url: 'https://arxiv.org/abs/2307.08691',
    abstract: 'We present FlashAttention-2, an algorithm to speed up attention and reduce its memory footprint without any approximation. FlashAttention-2 yields a 2x speedup compared to FlashAttention, reaching up to 73% of theoretical peak GPU FLOPs throughput on NVIDIA A100/H100 GPUs.',
    summary: {
      en: 'Tackles GPU memory bandwidth bottlenecks by tiling attention matrix blocks directly into ultra-fast SRAM, unlocking 2x training acceleration and multi-million token context windows.',
      hi: 'यह एल्गोरिदम जीपीयू की इंटरनल मेमोरी (SRAM) का कुशल उपयोग करके लार्ज लैंग्वेज मॉडल्स की ट्रेनिंग और इनफरेंस स्पीड को दोगुना तेज कर देता है।',
      mr: 'GPU चा मेमरी ट्रॅफिक कमी करून AI ट्रेनिंगचा वेग दुप्पट करणारे प्रगत अल्गोरिदम, ज्यामुळे लाखो शब्दांचे संदर्भ मॉडेलमध्ये एकाच वेळी वाचणे शक्य होते.'
    },
    keyTakeaways: [
      'Minimizes slow High-Bandwidth Memory (HBM) read/writes via online softmax fusion.',
      'Optimizes thread block warp layouts to prevent GPU core idling.',
      'Directly enabled 128k to 1M token context windows in current generation models.'
    ],
    flashcards: [
      {
        id: 'fc-9-1',
        front: 'Why was memory IO the bottleneck in standard Attention before FlashAttention?',
        back: 'The N x N attention matrix had to be written to and read from slow HBM multiple times instead of computing on-chip inside SRAM.',
        tag: 'Hardware'
      }
    ],
    tags: ['GPU Kernel', 'CUDA', 'High Performance Computing', 'Throughput'],
    practicalImpact: 'Integrated into PyTorch, vLLM, and Hugging Face, saving millions in compute bills globally.'
  },
  {
    id: 'paper-10',
    title: 'Direct Preference Optimization: Your Language Model is Secretly a Reward Model',
    authors: ['Rafael Rafailov', 'Archit Sharma', 'Eric Mitchell', 'Stefano Ermon', 'Christopher D. Manning', 'Chelsea Finn'],
    primaryAffiliation: 'Stanford University',
    date: '2023-10-29',
    publishedIn: 'NeurIPS 2023 Oral',
    domain: 'Large Language Models',
    teaBlend: 'Steeped Deep',
    readingTimeMinutes: 5,
    citations: 7890,
    rating: 4.93,
    brewCount: 24700,
    isFeatured: false,
    isPreprint: false,
    arxivId: '2305.18290',
    url: 'https://arxiv.org/abs/2305.18290',
    abstract: 'While reinforcement learning from human feedback (RLHF) is powerful, it is complex and unstable, involving fitting a reward model and then training an LM policy with PPO. We present Direct Preference Optimization (DPO), which implicitly optimizes the reward with a simple binary cross-entropy loss.',
    summary: {
      en: 'Replaces notoriously brittle reinforcement learning (PPO) algorithms with a clean, stable closed-form mathematical loss that directly aligns language models to human preferences.',
      hi: 'यह जटिल रीइन्फोर्समेंट लर्निंग (RL) की जगह एक सरल मैथमेटिकल लॉस फंक्शन का उपयोग करता है, जिससे एआई मॉडल को प्रशिक्षित करना अत्यधिक स्थिर और तेज हो जाता है।',
      mr: 'क्लिष्ट आणि अस्थिर RLHF ऐवजी सोप्या मॅथेमॅटिकल सूत्राने मॉडेलला वापरकर्त्यांच्या पसंतीनुसार संरेखित (align) करणारी क्रांतिकारी पद्धत.'
    },
    keyTakeaways: [
      'Eliminates the separate reward model and reinforcement learning loop entirely.',
      'Guarantees global mathematical convergence without hyperparameter sensitivity.',
      'Now the standard fine-tuning recipe for open-source AI models.'
    ],
    flashcards: [
      {
        id: 'fc-10-1',
        front: 'What does DPO optimize directly instead of training a PPO actor-critic network?',
        back: 'It optimizes policy log-likelihood ratios of preferred vs dispreferred responses using implicit reward formulation.',
        tag: 'Algorithm'
      }
    ],
    tags: ['Alignment', 'DPO', 'Loss Functions', 'Human Feedback'],
    practicalImpact: 'Made post-training alignment accessible to any researcher with a basic PyTorch training script.'
  },
  {
    id: 'paper-11',
    title: 'Generative Agents: Interactive Simulacra of Human Behavior',
    authors: ['Joon Sung Park', 'Joseph C. O’Brien', 'Carrie J. Cai', 'Meredith Ringel Morris', 'Percy Liang', 'Michael S. Bernstein'],
    primaryAffiliation: 'Stanford University & Google Research',
    date: '2023-08-09',
    publishedIn: 'UIST 2023 Best Paper',
    domain: 'Generative AI',
    teaBlend: 'Herbal Blend',
    readingTimeMinutes: 5,
    citations: 5930,
    rating: 4.92,
    brewCount: 27100,
    isFeatured: false,
    isPreprint: false,
    arxivId: '2304.03442',
    url: 'https://arxiv.org/abs/2304.03442',
    abstract: 'We introduce generative agents—computational software agents that simulate believable human behavior. In an evaluation, 25 agents populated a sandbox world reminiscent of The Sims, establishing morning routines, discussing town politics, and organizing a Valentine’s Day party autonomously.',
    summary: {
      en: 'Creates believable AI characters that wake up, make breakfast, form friendships, remember past conversations, and organize social parties inside a virtual sandbox world.',
      hi: 'यह पेपर आभासी दुनिया में 25 एआई पात्रों का अनुकरण करता है जो इंसानों की तरह योजनाएं बनाते हैं, रिश्ते विकसित करते हैं और बिना मानवीय निर्देश के पार्टियां आयोजित करते हैं।',
      mr: 'सिम्ससारख्या आभासी जगात स्वायत्तपणे राहणारे, एकमेकांशी मैत्री करणारे आणि संवाद ठेवणारे २५ मानवी गुणधर्मांचे एआय एजंट्स कसे कार्य करतात याचे मनोरंजक संशोधन.'
    },
    keyTakeaways: [
      'Architecture combines Memory Stream, Reflection (synthesizing high-level thoughts), and Planning.',
      'Emergent social behaviors: spontaneous information diffusion and cooperative party planning.',
      'Blueprint for autonomous game NPC design and societal social simulations.'
    ],
    flashcards: [
      {
        id: 'fc-11-1',
        front: 'What three core modules comprise a Generative Agent memory system?',
        back: '1. Memory Stream (raw timestamped logs), 2. Retrieval (recency + importance + relevance), 3. Reflection (higher-order synthesized takeaways).',
        tag: 'Agents'
      }
    ],
    tags: ['Autonomous Agents', 'Simulation', 'Social Dynamics', 'Game AI'],
    practicalImpact: 'Inspired the modern wave of multi-agent coding workflows and dynamic NPC video games.'
  },
  {
    id: 'paper-12',
    title: 'Mamba: Linear-Time Sequence Modeling with Selective State Spaces',
    authors: ['Albert Gu', 'Tri Dao'],
    primaryAffiliation: 'Carnegie Mellon University & Together AI',
    date: '2023-12-01',
    publishedIn: 'arXiv Preprint / CoLM 2024',
    domain: 'Systems & Infra',
    teaBlend: 'Green Tea',
    readingTimeMinutes: 6,
    citations: 3450,
    rating: 4.90,
    brewCount: 18900,
    isFeatured: false,
    isPreprint: true,
    arxivId: '2312.00752',
    url: 'https://arxiv.org/abs/2312.00752',
    abstract: 'Foundation models are predominantly based on Transformers, but their attention mechanism has quadratic time and memory complexity in sequence length. We propose Mamba, which equips structured state space models (SSMs) with a selection mechanism that scales linearly with sequence length.',
    summary: {
      en: 'A formidable challenger to Transformers that processes inputs in linear time O(N) instead of quadratic time O(N^2), enabling instant generation of millions of tokens without huge KV cache memory consumption.',
      hi: 'यह नया आर्किटेक्चर ट्रांसफॉर्मर की तुलना में बहुत तेज है। यह शब्दों की लंबाई के साथ भारी मेमोरी लोड से बचते हुए लीनियर टाइम में काम करता है।',
      mr: 'ट्रान्सफॉर्मर्सला नवा पर्याय! इनपुट डेटाचा आकार कितीही मोठा असला तरी कमी मेमरीमध्ये अतिशय वेगवान प्रोसेसिंग करणारे स्टेट-स्पेस मॉडेल.'
    },
    keyTakeaways: [
      'Selective State Space: allows the model to filter out irrelevant information or remember data indefinitely.',
      'Hardware-aware parallel scan runs 5x faster than standard FlashAttention kernels.',
      'Maintains constant inference memory footprint (no exploding KV cache).'
    ],
    flashcards: [
      {
        id: 'fc-12-1',
        front: 'How does Mamba overcome the memory explosion of Transformer KV-cache?',
        back: 'It compresses sequence context into a fixed-size recurrent state vector, guaranteeing O(1) memory during generation.',
        tag: 'SSM'
      }
    ],
    tags: ['State Space Models', 'Linear Complexity', 'Hardware-Aware', 'Architecture'],
    practicalImpact: 'Pioneered ultra-long context DNA genomics sequencing and fast on-device assistants.'
  }
];

export const TECH_TEA_NEWS = [
  { id: '1', title: 'OpenAlex crosses 250M indexed works with enhanced open citations', time: '12m ago', hot: true },
  { id: '2', title: 'arXiv announces native HTML paper rendering pilot program for 2026', time: '45m ago', hot: false },
  { id: '3', title: 'Founding 50 spots filling fast: 31 of 50 claimed for annual premium pass', time: '2h ago', hot: true },
  { id: '4', title: 'DeepSeek reasoning breakthrough spurs new wave of distilled test-time models', time: '4h ago', hot: false },
  { id: '5', title: 'Multilingual science initiative launches with open Hindi and Marathi glossaries', time: '6h ago', hot: true }
];
