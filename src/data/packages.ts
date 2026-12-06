import { ExamPackage } from '../types/exam';
import { mathBasicPackQuestions } from './mathBasicPack';
import { mathPack1Questions } from './mathPack1';
import { mathPack2Questions } from './mathPack2';
import { mathPack3Questions } from './mathPack3';
import { mathPack4Questions } from './mathPack4';
import { mathPack5Questions } from './mathPack5';
import { pedagogikBasicPackQuestions } from './pedagogikBasicPack';
import { pedagogikPack1Questions } from './pedagogikPack1';
import { pedagogikPack2Questions } from './pedagogikPack2';
import { pedagogikPack3Questions } from './pedagogikPack3';

export const examPackages: ExamPackage[] = [
  {
    id: 'math-basic',
    category: 'matematika',
    packageNumber: 0,
    isFoundation: true,
    title: 'High School Math Foundations (Easy Level)',
    subtitle:
      'Warm-up practice on core exponents, radicals, logarithms, quadratic equations, linear systems, basic trigonometry, limits, derivatives, probability, and statistics with extra-detailed step-by-step solutions.',
    durationMinutes: 40,
    passingScore: 70,
    topics: ['Basic Algebra', 'Equations & Functions', 'Basic Trigonometry', 'Basic Calculus', 'Statistics & Probability'],
    questions: mathBasicPackQuestions,
  },
  {
    id: 'ped-basic',
    category: 'pedagogik',
    packageNumber: 0,
    isFoundation: true,
    title: 'Math Pedagogy & Teaching Foundations (Easy Level)',
    subtitle:
      'Introductory concepts covering facilitator roles, prior-knowledge activation, diagnostic assessment, adolescent cognitive stages, foundational lesson syntax, and constructive feedback.',
    durationMinutes: 25,
    passingScore: 75,
    topics: ['Teacher Role & Warm-Up', 'Basic Assessment', 'Student Development', 'Media & Motivation'],
    questions: pedagogikBasicPackQuestions,
  },
  {
    id: 'math-1',
    category: 'matematika',
    packageNumber: 1,
    title: 'Algebra, Functions, Logic & Matrices',
    subtitle:
      'Mastery of exponents, logarithms, equations & inequalities, functions, matrices, polynomials, sequences & series, and mathematical logic.',
    durationMinutes: 60,
    passingScore: 70,
    topics: ['Exponents & Logarithms', 'Functions & Quadratics', 'Matrices & Linear Systems', 'Polynomials & Series', 'Logic'],
    questions: mathPack1Questions,
  },
  {
    id: 'math-2',
    category: 'matematika',
    packageNumber: 2,
    title: 'Geometry, Trigonometry & Vectors',
    subtitle:
      'In-depth practice on trigonometric identities and equations, laws of sines and cosines, circles, conic sections, vectors, geometric transformations, and 3D geometry.',
    durationMinutes: 60,
    passingScore: 70,
    topics: ['Trigonometry', 'Circles & Conic Sections', 'Vectors', 'Transformations', '3D Geometry'],
    questions: mathPack2Questions,
  },
  {
    id: 'math-3',
    category: 'matematika',
    packageNumber: 3,
    title: 'Differential & Integral Calculus',
    subtitle:
      'Algebraic and trigonometric limits, continuity, implicit differentiation & applications, substitution and integration by parts, area under curves, and volumes of revolution.',
    durationMinutes: 60,
    passingScore: 70,
    topics: ['Limits & Continuity', 'Derivatives & Applications', 'Indefinite & Definite Integrals', 'Area & Volume'],
    questions: mathPack3Questions,
  },
  {
    id: 'math-4',
    category: 'matematika',
    packageNumber: 4,
    title: 'Statistics, Probability & Combinatorics',
    subtitle:
      'Counting principles, permutations, combinations, Bayes theorem, binomial & normal distributions, and measures of central tendency and dispersion.',
    durationMinutes: 60,
    passingScore: 70,
    topics: ['Counting & Combinatorics', 'Probability & Bayes', 'Binomial & Normal Distributions', 'Statistics'],
    questions: mathPack4Questions,
  },
  {
    id: 'math-5',
    category: 'matematika',
    packageNumber: 5,
    title: 'Mixed HOTS High School Teacher Simulation',
    subtitle:
      'Comprehensive advanced simulation covering number theory, inequalities, the Fundamental Theorem of Calculus, the Pigeonhole Principle, and cross-topic reasoning.',
    durationMinutes: 60,
    passingScore: 70,
    topics: ['Number Theory', 'HOTS Algebra', 'Advanced Geometry & Vectors', 'Advanced Calculus', 'HOTS Combinatorics'],
    questions: mathPack5Questions,
  },
  {
    id: 'ped-1',
    category: 'pedagogik',
    packageNumber: 1,
    title: 'Learning Theories, Cognition & Curriculum Design',
    subtitle:
      'Application of Piaget, Vygotsky, Bruner, Ausubel, Van Hiele, and Gagné, aligning learning outcomes and objectives, and differentiated instruction in high school classrooms.',
    durationMinutes: 35,
    passingScore: 75,
    topics: ['Math Learning Theories', 'Van Hiele & ZPD', 'Curriculum Alignment', 'Differentiation & SEL'],
    questions: pedagogikPack1Questions,
  },
  {
    id: 'ped-2',
    category: 'pedagogik',
    packageNumber: 2,
    title: 'Instructional Models, RME, TPACK & Media',
    subtitle:
      'PBL, Discovery Learning, and PjBL syntax, Realistic Mathematics Education (RME), GeoGebra integration in the TPACK framework, mathematical literacy, and Open-Ended tasks.',
    durationMinutes: 35,
    passingScore: 75,
    topics: ['PBL, PjBL & Discovery', 'RME & Ethnomathematics', 'TPACK & GeoGebra', 'Mathematical Literacy'],
    questions: pedagogikPack2Questions,
  },
  {
    id: 'ped-3',
    category: 'pedagogik',
    packageNumber: 3,
    title: 'Authentic Assessment, Action Research & Ethics',
    subtitle:
      'Diagnostic, formative, and summative assessment, item difficulty & discrimination analysis, remedial and enrichment programs, Classroom Action Research (CAR), Lesson Study, and teacher ethics.',
    durationMinutes: 35,
    passingScore: 75,
    topics: ['Assessment & Rubrics', 'Item Analysis', 'Remedial & Enrichment', 'Action Research & Ethics'],
    questions: pedagogikPack3Questions,
  },
];
