export const SEED_MATERIALS = [
  {
    id: 'mat-dsa-master',
    title: 'Data Structures & Algorithms — Complete Semester Handwritten Notes',
    description:
      'Covers Arrays, Linked Lists, Stacks, Queues, Trees, Graphs, Dynamic Programming & Time Complexity cheat-tables with solved dry-run examples.',
    stream: 'B.Tech / Engineering',
    subject: 'Computer Science',
    semester: 'Sem 3–4',
    contentType: 'Handwritten Notes',
    language: 'English',
    contributor: 'Aarav Sharma',
    contributorRole: 'B.Tech CSE · Topper',
    tags: ['DSA', 'Trees', 'DP', 'B.Tech', 'Placements'],
    uploadMode: 'note',
    format: 'NOTE',
    fileSize: '42 KB',
    pages: 38,
    downloads: 1842,
    likes: 412,
    featuredRank: 1,
    createdAt: '2026-12-10T10:30:00.000Z',
    noteContent: `# Data Structures & Algorithms — Quick Revision & Handwritten Summary

## 1. Big-O Time Complexity Cheat Sheet
- **Binary Search**: O(log n) time | O(1) iterative space
- **Merge Sort**: O(n log n) worst/avg | O(n) space | Stable
- **Quick Sort**: O(n log n) avg, O(n²) worst | O(log n) stack space | In-place
- **Heap Sort**: O(n log n) worst | O(1) space
- **BFS / DFS on Graph**: O(V + E) time | O(V) space

## 2. Trees & Binary Search Trees (PYQ Favorites)
1. **Inorder Traversal of BST** always yields elements in **sorted ascending order**.
2. Height of balanced BST with N nodes is **O(log N)**.
3. **AVL Rotations**: LL (Right Rotate), RR (Left Rotate), LR (Left then Right), RL (Right then Left).

## 3. Dynamic Programming Pattern Checklist
- **0/1 Knapsack**: \`dp[i][w] = max(dp[i-1][w], val[i] + dp[i-1][w - wt[i]])\`
- **Longest Common Subsequence (LCS)**:
  - If \`s1[i] == s2[j]\`: \`1 + dp[i-1][j-1]\`
  - Else: \`max(dp[i-1][j], dp[i][j-1])\`
- **Kadane's Algorithm (Max Subarray Sum)**: Track \`curr = max(a[i], curr + a[i])\`, \`best = max(best, curr)\`.

## 4. Most Asked Semester Exam Questions
1. Differentiate between B-Tree and B+ Tree with an insertion example of order 4.
2. Trace Dijkstra's Shortest Path algorithm on a weighted directed graph (6 vertices).
3. Explain KMP Pattern Matching prefix function (LPS array) with O(n+m) proof.`,
    comments: [
      {
        id: 'c-101',
        author: 'Riya Verma',
        text: 'The DP recurrence table saved me right before my end-sem exam. Thank you!',
        createdAt: '2026-12-12T14:20:00.000Z',
      },
    ],
  },
  {
    id: 'mat-class12-physics-pyq',
    title: 'Class 12 Physics — Last 10 Years Solved Board PYQ Compendium (2016–2026)',
    description:
      'Chapter-wise Board PYQs with step-by-step derivations for Electrostatics, Current Electricity, Optics, Magnetism & Modern Physics.',
    stream: 'Class 11–12',
    subject: 'Physics',
    semester: 'Class 12 Boards',
    contentType: 'PYQ Paper',
    language: 'Bilingual',
    contributor: 'Dr. Meera Nair',
    contributorRole: 'Physics Faculty · 9 yrs exp',
    tags: ['CBSE', 'Class 12', 'Physics', 'PYQ', 'Derivations'],
    uploadMode: 'note',
    format: 'NOTE',
    fileSize: '58 KB',
    pages: 64,
    downloads: 1625,
    likes: 389,
    featuredRank: 2,
    createdAt: '2026-12-11T09:15:00.000Z',
    noteContent: `# Class 12 Physics — High-Yield Board PYQs & Derivations

## Unit 1: Electrostatics (8 Marks)
- **Gauss's Law**: Total electric flux through a closed surface is \`Φ = q_enclosed / ε₀\`.
  - **PYQ (2024, 2022, 2019)**: Derive electric field due to an infinitely long straight uniformly charged wire: \`E = λ / (2π ε₀ r)\`.
  - **PYQ (2025, 2020)**: Derive capacitance of a parallel plate capacitor with dielectric slab of thickness \`t\`:
    \`C = ε₀ A / (d - t + t/K)\`

## Unit 2: Current Electricity
- **Drift Velocity & Mobility**: \`I = n e A v_d\`, where \`v_d = (e E / m) τ\`.
- **Kirchhoff's Laws + Wheatstone Bridge Balance Condition**: \`R₁ / R₂ = R₃ / R₄\`.

## Unit 3: Ray & Wave Optics (Most Repeated 5-Mark Questions)
1. **Lens Maker's Formula**: \`1/f = (μ - 1)(1/R₁ - 1/R₂)\`.
2. **Young's Double Slit Experiment (YDSE)**: Fringe width \`β = λ D / d\`.
3. **Photoelectric Effect**: Einstein's Equation \`hν = φ₀ + K_max\`.

> **Exam Tip (हिंदी + English):** Always draw neat ray diagrams with arrows — CBSE & State Boards award 1 full mark specifically for arrow direction!`,
    comments: [
      {
        id: 'c-102',
        author: 'Karan Singh',
        text: 'Are State Board derivations included in Lens Maker section? Everything matches NCERT!',
        createdAt: '2026-12-13T11:05:00.000Z',
      },
    ],
  },
  {
    id: 'mat-dbms-formulas',
    title: 'DBMS, SQL & Normalization — One-Night Revision Formula Sheet',
    description:
      'Complete ER-diagram rules, Functional Dependencies, 1NF to BCNF decomposition algorithm, ACID properties, and 40+ SQL interview/exam queries.',
    stream: 'B.Tech / Engineering',
    subject: 'Computer Science',
    semester: 'Sem 5',
    contentType: 'Formula Sheet',
    language: 'English',
    contributor: 'Priya Kulkarni',
    contributorRole: 'M.Tech TA · DBMS',
    tags: ['DBMS', 'SQL', 'BCNF', 'GATE', 'Semester'],
    uploadMode: 'note',
    format: 'NOTE',
    fileSize: '31 KB',
    pages: 14,
    downloads: 1390,
    likes: 344,
    featuredRank: 3,
    createdAt: '2026-12-12T16:40:00.000Z',
    noteContent: `# DBMS & SQL — One-Night Exam Revision Sheet

## 1. Normal Forms Quick Decision Tree
- **1NF**: Atomic values only (no multi-valued / nested attributes).
- **2NF**: 1NF + No **Partial Dependency** (non-prime attribute depends on part of a candidate key).
- **3NF**: 2NF + No **Transitive Dependency** (for \`X -> Y\`, either \`X\` is superkey OR \`Y\` is prime).
- **BCNF**: For every non-trivial FD \`X -> Y\`, \`X\` MUST be a **superkey**.

## 2. Transaction ACID Properties
- **Atomicity**: All or nothing (Recovery Manager — Log undo/redo).
- **Consistency**: Preserves DB invariants.
- **Isolation**: Concurrent transactions don't interfere (2PL / Timestamp ordering).
- **Durability**: Committed changes survive crashes.

## 3. Must-Know SQL Queries
\`\`\`sql
-- Find 2nd highest salary
SELECT MAX(salary) FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);

-- Count students per department having > 50 students
SELECT dept, COUNT(*) AS total
FROM students
GROUP BY dept
HAVING COUNT(*) > 50;
\`\`\``,
    comments: [],
  },
  {
    id: 'mat-class10-maths',
    title: 'Class 10 Maths — Trigonometry, Quadratic & Mensuration Formula Book',
    description:
      'All NCERT Class 10 formulas, trigonometric identity proofs, surface area & volume tables, and board-level solved examples in Hindi & English.',
    stream: 'Class 9–10',
    subject: 'Mathematics',
    semester: 'Class 10 Boards',
    contentType: 'E-Book / PDF',
    language: 'Hindi',
    contributor: 'Vikram Aditya',
    contributorRole: 'Maths Mentor · Class 9-12',
    tags: ['Class 10', 'Maths', 'Trigonometry', 'NCERT', 'Hindi'],
    uploadMode: 'note',
    format: 'NOTE',
    fileSize: '36 KB',
    pages: 22,
    downloads: 1120,
    likes: 278,
    createdAt: '2026-12-13T08:10:00.000Z',
    noteContent: `# Class 10 गणित (Maths) — सम्पूर्ण सूत्र पुस्तिका (Formula Book)

## 1. त्रिकोणमिति (Trigonometry)
- \`sin²θ + cos²θ = 1\`
- \`1 + tan²θ = sec²θ\`
- \`1 + cot²θ = cosec²θ\`
- मान सारणी (Standard Values):
  - \`sin 30° = 1/2\`, \`sin 45° = 1/√2\`, \`sin 60° = √3/2\`
  - \`tan 45° = 1\`, \`tan 60° = √3\`

## 2. द्विघात समीकरण (Quadratic Equations)
- मानक रूप: \`ax² + bx + c = 0\`
- श्रीधराचार्य सूत्र: \`x = (-b ± √(b² - 4ac)) / 2a\`
- विविक्तकर (Discriminant) \`D = b² - 4ac\`:
  - \`D > 0\`: दो भिन्न वास्तविक मूल
  - \`D = 0\`: दो बराबर वास्तविक मूल
  - \`D < 0\`: कोई वास्तविक मूल नहीं

## 3. पृष्ठीय क्षेत्रफल और आयतन (Mensuration)
- **बेलन (Cylinder)**: वक्र पृष्ठ \`2πrh\`, आयतन \`πr²h\`
- **शंकु (Cone)**: वक्र पृष्ठ \`πrl\`, आयतन \`(1/3)πr²h\`
- **गोला (Sphere)**: पृष्ठ क्षेत्रफल \`4πr²\`, आयतन \`(4/3)πr³\``,
    comments: [],
  },
  {
    id: 'mat-organic-chem',
    title: 'Organic Chemistry Named Reactions & Mechanisms (JEE / Class 12)',
    description:
      'Aldol, Cannizzaro, Friedel-Crafts, Grignard, Reimer-Tiemann & Hoffmann Bromamide mapped with reagents, intermediates and stereochemistry.',
    stream: 'Class 11–12',
    subject: 'Chemistry',
    semester: 'Class 11–12',
    contentType: 'Handwritten Notes',
    language: 'English',
    contributor: 'Sneha Joshi',
    contributorRole: 'Chemistry Scholar · IIT-B',
    tags: ['Organic Chemistry', 'Named Reactions', 'Class 12', 'JEE', 'NEET'],
    uploadMode: 'note',
    format: 'NOTE',
    fileSize: '29 KB',
    pages: 19,
    downloads: 984,
    likes: 231,
    createdAt: '2026-12-14T12:00:00.000Z',
    noteContent: `# Organic Chemistry — Top 15 Named Reactions Summary

1. **Aldol Condensation**: Aldehydes/ketones with α-H + dil. NaOH → β-hydroxy aldehyde → α,β-unsaturated carbonyl on heating.
2. **Cannizzaro Reaction**: Aldehydes WITHOUT α-H (e.g., HCHO, C₆H₅CHO) + conc. NaOH → Alcohol + Carboxylate salt (Disproportionation).
3. **Reimer-Tiemann Reaction**: Phenol + CHCl₃ + aq. NaOH → Salicylaldehyde (electrophile is dichlorocarbene \`:CCl₂\`).
4. **Kolbe's Reaction**: Phenol + NaOH + CO₂ (140°C, 4-7 atm) → Salicylic acid.
5. **Hoffmann Bromamide Degradation**: \`R-CONH₂ + Br₂ + 4KOH → R-NH₂\` (Step-down reaction: 1 carbon less!).`,
    comments: [],
  },
  {
    id: 'mat-python-lab',
    title: 'Python & Pandas Data Science Lab Manual + Viva Questions',
    description:
      '12 executable college lab experiments covering NumPy arrays, Pandas DataFrames, Matplotlib plots, Linear Regression & 25 common external viva questions.',
    stream: 'Coding & CS',
    subject: 'Computer Science',
    semester: 'Sem 4–6',
    contentType: 'Lab / Assignment',
    language: 'English',
    contributor: 'Rohan Deshmukh',
    contributorRole: 'CS Mentor · Open Source',
    tags: ['Python', 'Pandas', 'Lab Manual', 'Viva', 'ML'],
    uploadMode: 'note',
    format: 'NOTE',
    fileSize: '24 KB',
    pages: 26,
    downloads: 876,
    likes: 195,
    createdAt: '2026-12-15T15:30:00.000Z',
    noteContent: `# Python Data Science Lab Manual & Viva Prep

## Experiment 1: Data Cleaning with Pandas
\`\`\`python
import pandas as pd
df = pd.read_csv('students.csv')
df['marks'] = df['marks'].fillna(df['marks'].mean())
toppers = df[df['marks'] >= 85].sort_values('marks', ascending=False)
print(toppers.head(5))
\`\`\`

## Top Viva Questions
1. **Difference between Series and DataFrame?** Series is 1D labeled array; DataFrame is 2D tabular structure with labeled axes.
2. **loc vs iloc?** \`loc\` uses label-based indexing (inclusive end); \`iloc\` uses integer position indexing (exclusive end).
3. **Why vectorization in NumPy?** Operations run in compiled C loops without Python interpreter overhead.`,
    comments: [],
  },
  {
    id: 'mat-economics-bcom',
    title: 'Macroeconomics & Indian Economy — B.Com / BA Honours Complete Unit Notes',
    description:
      'National Income (GDP/GNP), Keynesian Multiplier, Monetary Policy tools (Repo/CRR/SLR), Balance of Payments & Fiscal Deficit explained clearly.',
    stream: 'B.Sc / B.Com / BA',
    subject: 'Economics & Commerce',
    semester: 'Sem 2–3',
    contentType: 'E-Book / PDF',
    language: 'Bilingual',
    contributor: 'Ananya Gupta',
    contributorRole: 'SRCC Alumna · Economics',
    tags: ['B.Com', 'Economics', 'GDP', 'RBI', 'Semester Notes'],
    uploadMode: 'note',
    format: 'NOTE',
    fileSize: '33 KB',
    pages: 30,
    downloads: 740,
    likes: 164,
    createdAt: '2026-12-16T09:45:00.000Z',
    noteContent: `# Macroeconomics — Core Concepts & Exam Answers

## 1. National Income Identities
- **GDP at Market Price** = \`C + I + G + (X - M)\`
- **GNP** = \`GDP + NFIA\` (Net Factor Income from Abroad)
- **NNP at Factor Cost (National Income)** = \`GNP_MP - Depreciation - Net Indirect Taxes\`

## 2. Investment Multiplier (Keynes)
- \`k = ΔY / ΔI = 1 / (1 - MPC) = 1 / MPS\`
- Higher Marginal Propensity to Consume (MPC) leads to a larger multiplier effect.

## 3. RBI Monetary Policy Tools
- **Quantitative**: Repo Rate, Reverse Repo, CRR, SLR, Open Market Operations (OMO).
- **Qualitative**: Margin requirements, Moral suasion, Credit rationing.`,
    comments: [],
  },
  {
    id: 'mat-os-pyq',
    title: 'Operating Systems — University PYQ Solved (Scheduling, Deadlocks & Paging)',
    description:
      'Solved numericals for SJF/SRTF/Round Robin Gantt charts, Banker’s Algorithm safety sequence, Page Replacement (FIFO, LRU, Optimal) & Semaphore sync.',
    stream: 'B.Tech / Engineering',
    subject: 'Computer Science',
    semester: 'Sem 4',
    contentType: 'PYQ Paper',
    language: 'English',
    contributor: 'Aarav Sharma',
    contributorRole: 'B.Tech CSE · Topper',
    tags: ['OS', 'Deadlock', 'Paging', 'PYQ', 'B.Tech'],
    uploadMode: 'note',
    format: 'NOTE',
    fileSize: '27 KB',
    pages: 18,
    downloads: 912,
    likes: 221,
    createdAt: '2026-12-17T11:20:00.000Z',
    noteContent: `# Operating Systems — High-Scoring Numericals (PYQ Solved)

## 1. CPU Scheduling Formulas
- **Turnaround Time (TAT)** = \`Completion Time - Arrival Time\`
- **Waiting Time (WT)** = \`Turnaround Time - Burst Time\`
- **Response Time** = \`First CPU Allocation Time - Arrival Time\`

## 2. Deadlock Conditions (Coffman — All 4 must hold)
1. Mutual Exclusion
2. Hold and Wait
3. No Preemption
4. Circular Wait

## 3. Belady's Anomaly
In **FIFO Page Replacement**, increasing the number of page frames can paradoxically *increase* the number of page faults. LRU and Optimal are stack algorithms and never suffer from Belady's anomaly.`,
    comments: [],
  },
];

export const SEED_QUIZZES = [
  {
    id: 'q-1',
    stream: 'B.Tech / Engineering',
    subject: 'Computer Science',
    question: 'Which traversal of a Binary Search Tree (BST) always produces nodes in non-decreasing sorted order?',
    options: ['Preorder', 'Inorder', 'Postorder', 'Level-order'],
    correctIndex: 1,
    explanation: 'Inorder traversal visits Left → Root → Right, which naturally visits BST values in sorted order.',
    author: 'Aarav Sharma',
  },
  {
    id: 'q-2',
    stream: 'Class 11–12',
    subject: 'Physics',
    question: 'In Young’s Double Slit Experiment, if the distance between the slits (d) is halved and screen distance (D) is doubled, the fringe width β becomes:',
    options: ['Same', '2 times', '4 times', 'Half'],
    correctIndex: 2,
    explanation: 'Fringe width β = λD / d. Doubling D and halving d multiplies β by 2 / (1/2) = 4 times.',
    author: 'Dr. Meera Nair',
  },
  {
    id: 'q-3',
    stream: 'B.Tech / Engineering',
    subject: 'Computer Science',
    question: 'A relation is in BCNF if for every non-trivial functional dependency X → Y:',
    options: [
      'Y is a prime attribute',
      'X is a superkey',
      'X is a proper subset of candidate key',
      'No transitive dependencies exist only',
    ],
    correctIndex: 1,
    explanation: 'BCNF strictly requires the determinant X of every non-trivial FD X → Y to be a superkey.',
    author: 'Priya Kulkarni',
  },
  {
    id: 'q-4',
    stream: 'Class 11–12',
    subject: 'Chemistry',
    question: 'Which aldehyde undergoes the Cannizzaro reaction when heated with concentrated NaOH?',
    options: ['Acetaldehyde (CH₃CHO)', 'Propanal', 'Benzaldehyde (C₆H₅CHO)', 'Acetone'],
    correctIndex: 2,
    explanation: 'Cannizzaro reaction occurs only with aldehydes lacking an α-hydrogen, such as HCHO and Benzaldehyde.',
    author: 'Sneha Joshi',
  },
  {
    id: 'q-5',
    stream: 'Class 9–10',
    subject: 'Mathematics',
    question: 'For the quadratic equation ax² + bx + c = 0, if the discriminant D = b² - 4ac = 0, the roots are:',
    options: [
      'Imaginary and unequal',
      'Real and distinct',
      'Real and equal',
      'Irrational only',
    ],
    correctIndex: 2,
    explanation: 'When D = 0, both roots equal -b / (2a), so the equation has two real and equal roots.',
    author: 'Vikram Aditya',
  },
];
