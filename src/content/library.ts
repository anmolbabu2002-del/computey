/** The library: the best free things to read, watch and try, one shelf per world. Links checked in December 2026. */
export type Kind = 'book' | 'course' | 'video' | 'play' | 'read' | 'code' | 'data';
/** w: world, k: kind, lv: 1 easy, 2 medium, 3 hard, spine: short name for the back of the book. */
export type Res = { id: string; w: string; k: Kind; lv: 1 | 2 | 3; t: string; spine: string; by: string; why: string; url: string };
export const KINDS: Record<Kind, { name: string; e: string }> = { book: { name: 'Book', e: '📕' }, course: { name: 'Course', e: '🎓' }, video: { name: 'Videos', e: '🎬' }, play: { name: 'Try it', e: '🕹️' }, read: { name: 'Article', e: '📰' }, code: { name: 'Code', e: '💻' }, data: { name: 'Data', e: '🗂️' } };

const shelf = (w: string, rows: [Kind, 1 | 2 | 3, string, string, string, string, string][]): Res[] => rows.map(([k, lv, t, spine, by, why, url]) => ({ id: spine.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, ''), w, k, lv, t, spine, by, why, url }));

export const LIBRARY: Res[] = [
  ...shelf('boot', [
    ['read', 1, 'A Visual Introduction to Machine Learning', 'Visual Intro', 'R2D3', 'Scroll, and a model grows before your eyes. The prettiest first page there is.', 'https://r2d3.us/visual-intro-to-machine-learning-part-1/'],
    ['course', 1, 'Machine Learning Crash Course', 'Crash Course', 'Google', 'Short videos, small quizzes. A second voice for everything you learn here.', 'https://developers.google.com/machine-learning/crash-course'],
    ['read', 1, 'MLU-Explain', 'MLU-Explain', 'Amazon ML University', 'One moving picture story per idea: trees, testing, precision, neural networks.', 'https://mlu-explain.github.io/'],
    ['course', 1, 'ML for Beginners', 'ML for Beginners', 'Microsoft', 'Twelve weeks of small lessons with quizzes, all free on GitHub.', 'https://github.com/microsoft/ML-For-Beginners'],
  ]),
  ...shelf('nums', [
    ['course', 1, 'Khan Academy Math', 'Khan Math', 'Khan Academy', 'Rusty at fractions or powers? Practise exactly that, for free, as often as you like.', 'https://www.khanacademy.org/math'],
    ['video', 1, 'Logarithm Fundamentals', 'Logarithms', '3Blue1Brown', 'The friendliest hour ever spent on logarithms.', 'https://www.3blue1brown.com/lessons/ldm-logarithms/'],
    ['book', 2, 'Mathematics for Machine Learning', 'Maths for ML', 'Deisenroth, Faisal, Ong', 'All the maths of this field in one free book. Keep it open through Worlds 2 to 6.', 'https://mml-book.github.io/'],
  ]),
  ...shelf('code', [
    ['book', 1, 'Think Python, 3rd edition', 'Think Python', 'Allen B. Downey', 'The kindest Python book. Every chapter is a notebook you can run.', 'https://allendowney.github.io/ThinkPython'],
    ['book', 2, 'Python Data Science Handbook', 'Data Science Handbook', 'Jake VanderPlas', 'NumPy, pandas and plots, explained by somebody who builds them. Free online.', 'https://jakevdp.github.io/PythonDataScienceHandbook/'],
    ['code', 2, '100 NumPy exercises', '100 NumPy', 'Nicolas P. Rougier', 'From “make an array” to brain twisters. Do three a day.', 'https://github.com/rougier/numpy-100'],
    ['code', 1, 'Pandas exercises', 'Pandas Gym', 'Guilherme Samora', 'Real little tables, real questions, and answers to check yourself.', 'https://github.com/guipsamora/pandas_exercises'],
    ['course', 1, 'Pandas on Kaggle Learn', 'Kaggle Pandas', 'Kaggle', 'Four hours in the browser, nothing to install.', 'https://www.kaggle.com/learn/pandas'],
  ]),
  ...shelf('linalg', [
    ['video', 1, 'Essence of Linear Algebra', 'Linear Algebra Films', '3Blue1Brown', 'Vectors and matrices as moving pictures. Millions of people finally got it here.', 'https://www.3blue1brown.com/?topic=linear-algebra'],
    ['course', 2, 'Linear Algebra, 18.06', 'Strang 18.06', 'Gilbert Strang, MIT', 'The most loved maths lectures in the world, with problems and solutions.', 'https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/'],
    ['course', 1, 'Linear Algebra', 'Khan Vectors', 'Khan Academy', 'Slow, step by step, with practice for each step.', 'https://www.khanacademy.org/math/linear-algebra'],
  ]),
  ...shelf('calc', [
    ['video', 1, 'Essence of Calculus', 'Calculus Films', '3Blue1Brown', 'See why derivatives are what they are, instead of learning them by heart.', 'https://www.3blue1brown.com/lessons/essence-of-calculus/'],
    ['read', 3, 'The Matrix Calculus You Need for Deep Learning', 'Matrix Calculus', 'Terence Parr, Jeremy Howard', 'The bridge from school calculus to backpropagation. Nothing you don’t need.', 'https://explained.ai/matrix-calculus/'],
    ['read', 2, 'Why Momentum Really Works', 'Momentum', 'Gabriel Goh, Distill', 'Drag the ball and watch it swing. The best article on optimisers.', 'https://distill.pub/2017/momentum/'],
    ['course', 2, 'Multivariable Calculus', 'Khan Slopes', 'Khan Academy', 'Partial derivatives and gradients, calmly, with exercises.', 'https://www.khanacademy.org/math/multivariable-calculus'],
    ['book', 3, 'Convex Optimization', 'Convex Optimization', 'Boyd, Vandenberghe', 'The classic. Free PDF. Read chapters 1 to 5 when you feel brave.', 'https://web.stanford.edu/~boyd/cvxbook/'],
  ]),
  ...shelf('prob', [
    ['play', 1, 'Seeing Theory', 'Seeing Theory', 'Brown University', 'Flip coins and drag bells in the browser. Probability you can touch.', 'https://seeing-theory.brown.edu/'],
    ['course', 2, 'Statistics 110', 'Stat 110', 'Joe Blitzstein, Harvard', 'The famous probability course: all lectures, a free book, many puzzles.', 'https://stat110.hsites.harvard.edu/'],
    ['video', 1, 'StatQuest', 'StatQuest', 'Josh Starmer', 'Statistics with songs and tiny steps. BAM!', 'https://statquest.org/video_index.html'],
    ['code', 2, 'Think Stats', 'Think Stats', 'Allen B. Downey', 'Learn statistics by programming it, with real data about real people.', 'https://github.com/AllenDowney/ThinkStats'],
    ['code', 2, 'Think Bayes', 'Think Bayes', 'Allen B. Downey', 'Bayes with a few lines of Python instead of long formulas.', 'https://github.com/AllenDowney/ThinkBayes2'],
    ['book', 3, 'Causal Inference for the Brave and True', 'Brave and True', 'Matheus Facure', 'Did it work, or was it luck? Causality with code and good jokes.', 'https://matheusfacure.github.io/python-causality-handbook/'],
  ]),
  ...shelf('data', [
    ['data', 1, 'Kaggle Datasets', 'Kaggle Data', 'Kaggle', 'Hundreds of thousands of data sets. Pick one you love: football, music, dinosaurs …', 'https://www.kaggle.com/datasets'],
    ['course', 2, 'Feature Engineering', 'Feature Craft', 'Kaggle Learn', 'Six lessons on turning columns into clues.', 'https://www.kaggle.com/learn/feature-engineering'],
    ['course', 1, 'Data Cleaning', 'Data Cleaning', 'Kaggle Learn', 'Holes, typos, odd dates: a short course in tidying up.', 'https://www.kaggle.com/learn/data-cleaning'],
    ['read', 2, 'Rules of Machine Learning', '43 Rules', 'Martin Zinkevich, Google', '43 honest rules from somebody who shipped it all. Rule 1: start without ML.', 'https://developers.google.com/machine-learning/guides/rules-of-ml/'],
  ]),
  ...shelf('classic', [
    ['book', 2, 'An Introduction to Statistical Learning', 'ISLP', 'James, Witten, Hastie, Tibshirani, Taylor', 'If you only read one book about machine learning, read this one. Free, with Python labs.', 'https://www.statlearning.com/'],
    ['course', 1, 'scikit-learn MOOC', 'sklearn MOOC', 'Inria', 'From the people who make scikit-learn. Notebooks and quizzes.', 'https://inria.github.io/scikit-learn-mooc/'],
    ['read', 2, 'scikit-learn User Guide', 'sklearn Guide', 'scikit-learn', 'The best manual of any tool. Every model, with pictures and advice.', 'https://scikit-learn.org/stable/user_guide.html'],
    ['course', 2, 'Machine Learning Zoomcamp', 'ML Zoomcamp', 'DataTalks.Club', 'Four months of real projects with thousands of others. Free.', 'https://github.com/DataTalksClub/machine-learning-zoomcamp'],
  ]),
  ...shelf('forest', [
    ['book', 3, 'The Elements of Statistical Learning', 'Elements', 'Hastie, Tibshirani, Friedman', 'The big sister of ISLP. Written by the people who invented half of it.', 'https://hastie.su.domains/ElemStatLearn/'],
    ['book', 2, 'Forecasting: Principles and Practice', 'Forecasting', 'Hyndman, Athanasopoulos', 'Everything about time series, free online.', 'https://otexts.com/fpp3/'],
    ['read', 2, 'Gradient Boosting, Explained', 'Boosting', 'Terence Parr, Jeremy Howard', 'Boosting as golf: each stroke gets you closer to the hole.', 'https://explained.ai/gradient-boosting/'],
    ['play', 2, 'Kaggle Playground', 'Kaggle Playground', 'Kaggle', 'A new friendly competition every month. Your forest against the world.', 'https://www.kaggle.com/competitions'],
  ]),
  ...shelf('neuron', [
    ['play', 1, 'TensorFlow Playground', 'NN Playground', 'Daniel Smilkov, Shan Carter', 'Press play and watch neurons find the pattern. You’ll lose an hour, happily.', 'https://playground.tensorflow.org/'],
    ['video', 1, 'Neural Networks', 'Network Films', '3Blue1Brown', 'What a network is, how it learns, and what backpropagation really does.', 'https://www.3blue1brown.com/lessons/neural-networks/'],
    ['course', 2, 'Neural Networks: Zero to Hero', 'Zero to Hero', 'Andrej Karpathy', 'Build everything from an empty file, up to a small GPT. Do not only watch: type!', 'https://karpathy.ai/zero-to-hero.html'],
    ['book', 1, 'Neural Networks and Deep Learning', 'Nielsen', 'Michael Nielsen', 'A short online book that explains backpropagation better than anybody.', 'http://neuralnetworksanddeeplearning.com/'],
    ['book', 2, 'Dive into Deep Learning', 'Dive into DL', 'Zhang, Lipton, Li, Smola', 'A thousand pages you can run, each idea next to its code.', 'https://d2l.ai/'],
    ['course', 1, 'Learn the Basics of PyTorch', 'PyTorch Basics', 'PyTorch', 'The official first steps: tensors, data, training, saving.', 'https://docs.pytorch.org/tutorials/beginner/basics/intro.html'],
    ['read', 3, 'Deep Learning Tuning Playbook', 'Tuning Playbook', 'Google Research', 'How professionals choose settings, step by step.', 'https://github.com/google-research/tuning_playbook'],
  ]),
  ...shelf('vision', [
    ['play', 1, 'CNN Explainer', 'CNN Explainer', 'Polo Club, Georgia Tech', 'Click on any pixel and see where its number comes from.', 'https://poloclub.github.io/cnn-explainer/'],
    ['course', 2, 'CS231n: Deep Learning for Vision', 'CS231n', 'Stanford', 'The legendary vision course. The notes alone are gold.', 'https://cs231n.github.io/'],
    ['course', 1, 'Practical Deep Learning for Coders', 'fast.ai', 'Jeremy Howard', 'A working image classifier in lesson 1, the why later.', 'https://course.fast.ai/'],
    ['code', 2, 'Roboflow Notebooks', 'Vision Notebooks', 'Roboflow', 'Detection, segmentation, tracking: ready notebooks to take apart.', 'https://github.com/roboflow/notebooks'],
  ]),
  ...shelf('lang', [
    ['read', 1, 'The Illustrated Transformer', 'Illustrated Transformer', 'Jay Alammar', 'The drawings that explained attention to a whole generation.', 'https://jalammar.github.io/illustrated-transformer/'],
    ['book', 2, 'Speech and Language Processing', 'Jurafsky & Martin', 'Dan Jurafsky, James H. Martin', 'The language book, always up to date, free from the authors.', 'https://web.stanford.edu/~jurafsky/slp3/'],
    ['course', 3, 'CS224N: NLP with Deep Learning', 'CS224N', 'Stanford', 'Lectures, notes and homework of the best language course.', 'https://web.stanford.edu/class/cs224n/'],
    ['read', 3, 'The Annotated Transformer', 'Annotated', 'Harvard NLP', 'The famous paper, line by line, as code that runs.', 'https://nlp.seas.harvard.edu/annotated-transformer/'],
    ['play', 1, 'Transformer Explainer', 'Transformer Live', 'Polo Club, Georgia Tech', 'A real GPT-2 in your browser. Type and watch attention light up.', 'https://poloclub.github.io/transformer-explainer/'],
  ]),
  ...shelf('llm', [
    ['course', 2, 'The LLM Course', 'HF LLM Course', 'Hugging Face', 'Use, fine-tune and share models with the tools everybody uses.', 'https://huggingface.co/learn'],
    ['code', 2, 'Build a Large Language Model', 'LLMs from Scratch', 'Sebastian Raschka', 'All the code to build a small GPT yourself, step by step.', 'https://github.com/rasbt/LLMs-from-scratch'],
    ['play', 1, 'LLM Visualization', 'LLM in 3D', 'Brendan Bycroft', 'Fly through a tiny GPT in 3D and follow a single number.', 'https://bbycroft.net/llm'],
    ['code', 3, 'nanochat', 'nanochat', 'Andrej Karpathy', 'A whole chatbot, from tokeniser to web page, in code you can read.', 'https://github.com/karpathy/nanochat'],
    ['course', 3, 'CS336: Language Modeling from Scratch', 'CS336', 'Stanford', 'Hard and wonderful: data, training, scaling, alignment, all by hand.', 'https://cs336.stanford.edu/'],
    ['read', 1, 'Prompt Engineering Guide', 'Prompt Guide', 'DAIR.AI', 'Every prompting trick with an example.', 'https://github.com/dair-ai/Prompt-Engineering-Guide'],
    ['course', 2, 'AI Agents Course', 'Agents Course', 'Hugging Face', 'Build agents with tools, then test them against others. With a certificate.', 'https://huggingface.co/learn/agents-course/en/unit1/introduction'],
  ]),
  ...shelf('dream', [
    ['play', 1, 'Diffusion Explainer', 'Diffusion Live', 'Polo Club, Georgia Tech', 'Change the words and see how noise turns into another picture.', 'https://poloclub.github.io/diffusion-explainer/'],
    ['read', 3, 'What are Diffusion Models?', 'Lil’Log Diffusion', 'Lilian Weng', 'The article everybody quotes. All the maths, neatly in order.', 'https://lilianweng.github.io/posts/2021-07-11-diffusion-models/'],
    ['course', 2, 'Diffusion Models Course', 'HF Diffusion', 'Hugging Face', 'Train a small picture maker of your own.', 'https://github.com/huggingface/diffusion-models-class'],
    ['book', 2, 'Understanding Deep Learning', 'UDL', 'Simon J. D. Prince', 'The clearest modern book. The chapters on GANs, flows and diffusion shine.', 'https://udlbook.github.io/udlbook/'],
  ]),
  ...shelf('reward', [
    ['book', 2, 'Reinforcement Learning: An Introduction', 'Sutton & Barto', 'Richard Sutton, Andrew Barto', 'The bible of rewards, by two Turing Award winners. Free PDF.', 'http://incompleteideas.net/book/the-book.html'],
    ['course', 2, 'Deep RL Course', 'HF Deep RL', 'Hugging Face', 'Teach a lander to land, and let your agents play against others.', 'https://huggingface.co/learn/deep-rl-course/en/unit0/introduction'],
    ['read', 3, 'Spinning Up in Deep RL', 'Spinning Up', 'OpenAI', 'Short and exact, with clean code for PPO and friends.', 'https://spinningup.openai.com/en/latest/'],
    ['code', 1, 'Gymnasium', 'Gymnasium', 'Farama Foundation', 'The playground for agents: poles, cars, games. Install it and go.', 'https://gymnasium.farama.org/'],
  ]),
  ...shelf('ship', [
    ['course', 2, 'Made With ML', 'Made With ML', 'Goku Mohandas', 'From a notebook to a real product, with tests and monitoring.', 'https://madewithml.com/'],
    ['course', 2, 'MLOps Zoomcamp', 'MLOps Zoomcamp', 'DataTalks.Club', 'Tracking, pipelines, deployment, monitoring. Nine weeks, free.', 'https://datatalks.club/courses/mlops-zoomcamp'],
    ['course', 2, 'Full Stack Deep Learning', 'Full Stack DL', 'FSDL', 'What nobody tells you about building AI products.', 'https://fullstackdeeplearning.com/course/2022/'],
    ['book', 3, 'ML Engineering', 'ML Engineering', 'Stas Bekman', 'Notes from somebody who trained giant models. For when machines misbehave.', 'https://github.com/stas00/ml-engineering'],
  ]),
  ...shelf('trust', [
    ['book', 2, 'Interpretable Machine Learning', 'Interpretable ML', 'Christoph Molnar', 'SHAP, LIME and all the others, with their weak spots. Free online.', 'https://christophm.github.io/interpretable-ml-book/'],
    ['book', 2, 'Fairness and Machine Learning', 'Fair ML Book', 'Barocas, Hardt, Narayanan', 'What fair means, why it’s hard, and what you can do.', 'https://fairmlbook.org/'],
    ['course', 2, 'Technical AI Safety', 'AI Safety', 'BlueDot Impact', 'A free course in small groups on keeping strong AI on our side.', 'https://bluedot.org/courses/technical-ai-safety'],
    ['read', 3, 'A Mathematical Framework for Transformer Circuits', 'Circuits', 'Anthropic', 'Take a transformer apart like a clock. The start of a whole field.', 'https://transformer-circuits.pub/2021/framework/'],
    ['code', 3, 'ARENA', 'ARENA', 'Callum McDougall and others', 'Tough, fun exercises: interpretability, RL and evaluation in PyTorch.', 'https://github.com/callummcdougall/ARENA_3.0'],
  ]),
  ...shelf('frontier', [
    ['read', 2, 'A Gentle Introduction to Graph Neural Networks', 'Gentle GNNs', 'Distill', 'Interactive, beautiful, and short enough for one evening.', 'https://distill.pub/2021/gnn-intro/'],
    ['course', 3, 'CS224W: Machine Learning with Graphs', 'CS224W', 'Stanford', 'Everything about graphs, from random walks to big networks.', 'https://web.stanford.edu/class/cs224w/'],
    ['book', 3, 'Gaussian Processes for Machine Learning', 'Gaussian Processes', 'Rasmussen, Williams', 'The book on doubt. Free from the authors.', 'https://gaussianprocess.org/gpml/'],
    ['book', 3, 'Probabilistic Machine Learning', 'Murphy 1 & 2', 'Kevin P. Murphy', 'Two huge volumes that contain nearly everything. Free PDFs.', 'https://probml.github.io/pml-book/'],
    ['book', 3, 'Geometric Deep Learning', 'Geometric DL', 'Bronstein, Bruna, Cohen, Veličković', 'One idea, symmetry, that explains all the others.', 'https://geometricdeeplearning.com/book'],
    ['read', 3, 'How to Scale Your Model', 'Scaling Book', 'Google DeepMind', 'What really happens on thousands of chips, with exercises.', 'https://jax-ml.github.io/scaling-book/'],
    ['book', 2, 'Machine Learning Interviews', 'ML Interviews', 'Chip Huyen', 'How hiring works, and 200 questions to practise.', 'https://huyenchip.com/ml-interviews-book/'],
    ['code', 3, 'Annotated Paper Implementations', 'Papers as Code', 'labml.ai', 'Sixty famous papers as short programs with notes beside them.', 'https://nn.labml.ai/'],
  ]),
];
