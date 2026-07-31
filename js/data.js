/**
 * Updated Dataset for LET Review Progress Tracker
 * Fully updated with explicit Topic numbers, subtopics, item counts, and full LET curriculum specifications.
 */

const INITIAL_LET_DATA = [
  {
    id: "domain-a",
    code: "Domain A",
    title: "The Teaching Profession",
    itemCount: 23,
    description: "Foundations of teaching-learning, professional standards, laws on education, and 21st-century teacher roles.",
    topics: [
      {
        id: "domain-a-topic-1",
        topicNumber: 1,
        title: "Topic 1: Foundations of the Teaching-Learning Process",
        subtopics: [
          {
            id: "domain-a-topic-1-sub-1",
            title: "Philosophical Foundations",
            description: "Idealism, Realism, Pragmatism, Existentialism, Constructivism, Essentialism, Perennialism, and Progressivism applied to teaching.",
            objectives: [
              {
                id: "obj-a1",
                title: "Explain Idealism and its influence on teaching and learning.",
                description: "Focus on mental/spiritual realm, teacher as role model, search for absolute truth, and Socratic method."
              },
              {
                id: "obj-a2",
                title: "Explain Realism and its application in classroom instruction.",
                description: "Focus on physical world, objective facts, scientific method, and direct sensory experience."
              },
              {
                id: "obj-a3",
                title: "Analyze Pragmatism as a learner-centered philosophy.",
                description: "Focus on experimentalism, practical application, problem-solving, and John Dewey's learning by doing."
              },
              {
                id: "obj-a4",
                title: "Describe Existentialism and its connection to learner freedom and responsibility.",
                description: "Focus on individual choice, personal responsibility, self-actualization, and unique identity."
              },
              {
                id: "obj-a5",
                title: "Explain Constructivism and how learners build knowledge through experience.",
                description: "Active knowledge construction, prior knowledge integration, scaffolding, and authentic contexts."
              },
              {
                id: "obj-a6",
                title: "Compare Essentialism, Perennialism, and Progressivism in education.",
                description: "Traditional core subjects vs enduring classical truths vs learner-centered progressive curriculum."
              }
            ]
          },
          {
            id: "domain-a-topic-1-sub-2",
            title: "Sociological Foundations",
            description: "School as a social institution, teacher's role in community transformation, culture, and socialization.",
            objectives: [
              {
                id: "obj-a7",
                title: "Explain the school as a social institution.",
                description: "Function of schools in social reproduction, value transmission, and community development."
              },
              {
                id: "obj-a8",
                title: "Describe the teacher's role in community transformation.",
                description: "Teacher as change agent, community leader, and liaison between school and society."
              },
              {
                id: "obj-a9",
                title: "Analyze the relationship between culture, education, and socialization.",
                description: "Enculturation vs acculturation, cultural preservation, and social integration."
              }
            ]
          },
          {
            id: "domain-a-topic-1-sub-3",
            title: "Special & Inclusive Education",
            description: "Principles, laws protecting special needs learners (RA 7277, DepEd policies), and accommodations.",
            objectives: [
              {
                id: "obj-a10",
                title: "Explain the basic principles and foundational theories of inclusive education.",
                description: "Equal access, non-discrimination, diversity acceptance, least restrictive environment, and social model of disability."
              },
              {
                id: "obj-a11",
                title: "Discuss RA 7277 Magna Carta for Disabled Persons.",
                description: "Rights, privileges, educational provisions, and legal safeguards for persons with disabilities in the Philippines."
              },
              {
                id: "obj-a12",
                title: "Understand DepEd Inclusive Education policy.",
                description: "DepEd Order provisions on SPED, inclusive policy frameworks, and implementation guidelines."
              },
              {
                id: "obj-a13",
                title: "Differentiate accommodations and modifications for learners with special needs.",
                description: "Adjustments to how learning occurs (accommodations) vs adjustments to what is learned (modifications)."
              }
            ]
          }
        ]
      },
      {
        id: "domain-a-topic-2",
        topicNumber: 2,
        title: "Topic 2: The Professional Teacher",
        subtopics: [
          {
            id: "domain-a-topic-2-sub-1",
            title: "Professional Standards & Laws",
            description: "Code of Ethics, PPST domains/indicators, and Key Philippine Laws on Education.",
            objectives: [
              {
                id: "obj-a14",
                title: "Explain the Code of Ethics for Professional Teachers.",
                description: "Preamble and obligations to students, community, colleagues, and higher authorities."
              },
              {
                id: "obj-a15",
                title: "Analyze Philippine Professional Standards for Teachers (PPST).",
                description: "Understand the 7 domains, strands, and career stage indicators for Filipino teachers."
              },
              {
                id: "obj-a16",
                title: "Understand RA 7836 Philippine Teachers Professionalization Act & RA 9293.",
                description: "Licensure requirement, Board for Professional Teachers, and registration qualification amendments."
              },
              {
                id: "obj-a17",
                title: "Explain RA 10533 Enhanced Basic Education Act (K-12 Act).",
                description: "Mandatory kindergarten, 6 years elementary, 6 years secondary, curriculum standards, and medium of instruction."
              },
              {
                id: "obj-a18",
                title: "Discuss RA 4670 Magna Carta for Public School Teachers.",
                description: "Recruitment, tenure, compensation, leave benefits, study leave, and working hours safeguards."
              }
            ]
          },
          {
            id: "domain-a-topic-2-sub-2",
            title: "21st-Century Teacher Roles",
            description: "Catalyst of school culture, transformational leadership, and educational resource management.",
            objectives: [
              {
                id: "obj-a19",
                title: "Analyze the teacher as a school culture catalyst.",
                description: "Building positive learning environments, shared values, and supportive school climate."
              },
              {
                id: "obj-a20",
                title: "Describe the teacher as a transformational leader.",
                description: "Inspiring innovation, mentoring peers, and driving continuous school improvement."
              },
              {
                id: "obj-a21",
                title: "Explain educational resource manager responsibilities.",
                description: "Managing instructional materials, classroom budget, tech tools, and time management."
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "domain-b",
    code: "Domain B",
    title: "Curriculum, Methods & Educational Technology",
    itemCount: 45,
    description: "Curriculum design models, lesson planning (4As/5Es/Bloom's), 21st-century literacies, ICT frameworks (SAMR/TPACK), and inclusive strategies.",
    topics: [
      {
        id: "domain-b-topic-1",
        topicNumber: 1,
        title: "Topic 1: The Teacher and the School Curriculum",
        subtopics: [
          {
            id: "domain-b-topic-1-sub-1",
            title: "Curriculum Planning, Design & Development",
            description: "Classical curriculum development frameworks by Tyler, Taba, and Saylor & Alexander.",
            objectives: [
              {
                id: "obj-b1",
                title: "Explain Tyler's Curriculum Model.",
                description: "Deductive model focusing on objectives, educational experiences, organization, and evaluation."
              },
              {
                id: "obj-b2",
                title: "Explain Taba's Curriculum Model.",
                description: "Inductive teacher-driven approach starting with diagnosis of needs to evaluation."
              },
              {
                id: "obj-b3",
                title: "Explain Saylor and Alexander Curriculum Model.",
                description: "Four-step process: goals/objectives, curriculum design, implementation, and evaluation."
              }
            ]
          },
          {
            id: "domain-b-topic-1-sub-2",
            title: "Curriculum Evaluation Models & Stakeholders",
            description: "Stakeholder roles, Stufflebeam's CIPP model, and Stake's Countenance model.",
            objectives: [
              {
                id: "obj-b4",
                title: "Identify curriculum evaluation stakeholders.",
                description: "Roles of learners, teachers, school heads, parents, community, DepEd, and professional organizations."
              },
              {
                id: "obj-b5",
                title: "Explain Stufflebeam's CIPP Evaluation Model.",
                description: "Context, Input, Process, and Product evaluation framework for informed decision-making."
              },
              {
                id: "obj-b6",
                title: "Explain Stake's Countenance Model.",
                description: "Antecedents, Transactions, and Outcomes comparing intentions vs actual observations."
              }
            ]
          },
          {
            id: "domain-b-topic-1-sub-3",
            title: "K-to-12 Spiral Curriculum",
            description: "Concepts, features, vertical progression, and outcome alignment across grade levels.",
            objectives: [
              {
                id: "obj-b7",
                title: "Understand K-to-12 Spiral Curriculum structure.",
                description: "Revisiting core concepts continuously with increasing depth, complexity, and vertical integration across key stages."
              }
            ]
          }
        ]
      },
      {
        id: "domain-b-topic-2",
        topicNumber: 2,
        title: "Topic 2: Methods and Strategies of Teaching",
        subtopics: [
          {
            id: "domain-b-topic-2-sub-1",
            title: "Lesson Planning Frameworks",
            description: "Developmentally sequenced lesson design, Daily Lesson Log (DLL), 4As, 5Es, and Bloom's Taxonomy.",
            objectives: [
              {
                id: "obj-b8",
                title: "Develop developmentally sequenced lesson plans (Detailed Lesson Plan & DLL).",
                description: "Aligning learning outcomes, activities, procedures, materials, and assessments with learner readiness."
              },
              {
                id: "obj-b9",
                title: "Apply the 4As lesson planning model.",
                description: "Activity, Analysis, Abstraction, and Application in constructivist lesson delivery."
              },
              {
                id: "obj-b10",
                title: "Apply the 5Es instructional model.",
                description: "Engage, Explore, Explain, Elaborate, and Evaluate inquiry framework."
              },
              {
                id: "obj-b11",
                title: "Apply Bloom's Taxonomy.",
                description: "Cognitive domain levels: Remember, Understand, Apply, Analyze, Evaluate, Create."
              }
            ]
          },
          {
            id: "domain-b-topic-2-sub-2",
            title: "21st-Century Literacies",
            description: "Multicultural, Global, Social, Media, Financial, Digital/Cyber, Ecological, and Arts/Creativity literacies.",
            objectives: [
              {
                id: "obj-b12",
                title: "Explain Multicultural and Global Literacy.",
                description: "Understanding diversity, global citizenship, cross-cultural competence, and international perspectives."
              },
              {
                id: "obj-b13",
                title: "Explain Social, Media, and Digital/Cyber Literacy.",
                description: "Critical evaluation of online information, digital citizenship, cyber safety, and social skills."
              },
              {
                id: "obj-b14",
                title: "Explain Financial, Ecological (Eco-literacy), and Arts/Creativity Literacy.",
                description: "Financial management basics, environmental stewardship, and creative problem solving."
              }
            ]
          },
          {
            id: "domain-b-topic-2-sub-3",
            title: "Teaching Approaches",
            description: "Direct vs Indirect, Inquiry-based, Project-based, Differentiated, and Interdisciplinary learning.",
            objectives: [
              {
                id: "obj-b15",
                title: "Compare Direct vs Indirect Instruction.",
                description: "Expository/deductive teaching vs discovery/inductive guided learning."
              },
              {
                id: "obj-b16",
                title: "Apply Inquiry-Based and Project-Based Learning (PBL).",
                description: "Student-driven research, problem-solving, real-world projects, and authentic artifacts."
              },
              {
                id: "obj-b17",
                title: "Apply Differentiated and Interdisciplinary Learning.",
                description: "Customizing instruction for diverse readiness and integrating subjects across curriculum bounds."
              }
            ]
          }
        ]
      },
      {
        id: "domain-b-topic-3",
        topicNumber: 3,
        title: "Topic 3: Educational Technology",
        subtopics: [
          {
            id: "domain-b-topic-3-sub-1",
            title: "ICT Integration Frameworks",
            description: "SAMR Model, TPACK Framework, conventional vs non-conventional ICT tools.",
            objectives: [
              {
                id: "obj-b18",
                title: "Explain the SAMR Model.",
                description: "Substitution, Augmentation, Modification, and Redefinition tech integration spectrum."
              },
              {
                id: "obj-b19",
                title: "Explain TPACK Framework.",
                description: "Interplay of Technological Knowledge, Pedagogical Knowledge, and Content Knowledge."
              },
              {
                id: "obj-b20",
                title: "Differentiate conventional and non-conventional ICT resources.",
                description: "Traditional visual aids/blackboards vs digital apps, online simulations, AI tools, and LMS platforms."
              }
            ]
          },
          {
            id: "domain-b-topic-3-sub-2",
            title: "Inclusive Strategies & Indigenous Learners",
            description: "Culturally responsive teaching and strategies for learners from indigenous communities.",
            objectives: [
              {
                id: "obj-b21",
                title: "Apply culturally responsive teaching strategies.",
                description: "Integrating cultural heritage, background knowledge, and local context into tech and lesson activities."
              },
              {
                id: "obj-b22",
                title: "Implement strategies for learners from indigenous groups (IP Education).",
                description: "Respecting indigenous knowledge systems (IKSP), mother-tongue context, and community-partnered learning."
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "domain-c",
    code: "Domain C",
    title: "The Child and Adolescent Learners & Learning Principles",
    itemCount: 30,
    description: "Biological, cognitive, psychosocial, moral & ecological developmental theories, learner diversity, and metacognition.",
    topics: [
      {
        id: "domain-c-topic-1",
        topicNumber: 1,
        title: "Topic 1: Headstart for Toddlers, Child, and Adolescent Development",
        subtopics: [
          {
            id: "domain-c-topic-1-sub-1",
            title: "Biological/Physical Development",
            description: "Fine and gross motor skills growth and physical milestones across stages.",
            objectives: [
              {
                id: "obj-c1",
                title: "Explain physical development and motor skill milestones.",
                description: "Cephalocaudal and proximodistal trends, gross motor (running/jumping) and fine motor (writing/drawing) growth."
              }
            ]
          },
          {
            id: "domain-c-topic-1-sub-2",
            title: "Cognitive/Linguistic Development",
            description: "Piaget's Cognitive Stages, Vygotsky's ZPD, and Scaffolding.",
            objectives: [
              {
                id: "obj-c2",
                title: "Explain Piaget's Stages of Cognitive Development.",
                description: "Sensorimotor, Preoperational, Concrete Operational, and Formal Operational stages."
              },
              {
                id: "obj-c3",
                title: "Explain Vygotsky's Zone of Proximal Development (ZPD) and Scaffolding.",
                description: "Social constructivism, More Knowledgeable Other (MKO), language as cognitive tool, and instructional scaffolding."
              }
            ]
          },
          {
            id: "domain-c-topic-1-sub-3",
            title: "Socio-Cultural/Psychosocial Development",
            description: "Erikson's Psychosocial Stages, Kohlberg's Moral Development, Bronfenbrenner's Ecological Systems.",
            objectives: [
              {
                id: "obj-c4",
                title: "Explain Erikson's Psychosocial Stages.",
                description: "Eight developmental crises from Trust vs Mistrust to Identity vs Role Confusion and Integrity vs Despair."
              },
              {
                id: "obj-c5",
                title: "Explain Kohlberg's Stages of Moral Development.",
                description: "Pre-conventional (punishment/reward), Conventional (social rules), and Post-conventional (universal ethics)."
              },
              {
                id: "obj-c6",
                title: "Explain Bronfenbrenner's Ecological Systems Theory.",
                description: "Microsystem, Mesosystem, Exosystem, Macrosystem, and Chronosystem environmental influences."
              }
            ]
          },
          {
            id: "domain-c-topic-1-sub-4",
            title: "Learner Diversity & Differentiated Instruction",
            description: "Gender, learning styles, Gardner's Multiple Intelligences, and socioeconomic/family backgrounds.",
            objectives: [
              {
                id: "obj-c7",
                title: "Differentiate instruction based on gender, learning styles, and strengths.",
                description: "Modifying content, process, product, and environment for individual readiness and interests."
              },
              {
                id: "obj-c8",
                title: "Explain Gardner's Multiple Intelligences Theory.",
                description: "Linguistic, Logical-Math, Spatial, Bodily-Kinesthetic, Musical, Interpersonal, Intrapersonal, Naturalist."
              },
              {
                id: "obj-c9",
                title: "Manage diverse socioeconomic, cultural, and family backgrounds.",
                description: "Fostering equity, trauma-informed care, and overcoming socioeconomic learning barriers."
              }
            ]
          },
          {
            id: "domain-c-topic-1-sub-5",
            title: "Pedagogical Approaches & Self-Regulation",
            description: "Metacognitive strategies, self-regulated learning, and Developmentally Appropriate Practices (DAP).",
            objectives: [
              {
                id: "obj-c10",
                title: "Apply metacognitive strategies.",
                description: "Teaching learners to plan, monitor, evaluate, and reflect on their own thinking processes."
              },
              {
                id: "obj-c11",
                title: "Promote self-regulated learning and Developmentally Appropriate Practices (DAP).",
                description: "Goal-setting, time management, self-motivation, and aligning practices with child age/individual readiness."
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "domain-d",
    code: "Domain D",
    title: "Assessment of Learning",
    itemCount: 22,
    description: "Assessment types, test construction rules (TOS), basic statistics (Mean/SD/Z-score), and feedback/reporting.",
    topics: [
      {
        id: "domain-d-topic-1",
        topicNumber: 1,
        title: "Topic 1: Validating Theoretical Knowledge in Actual Assessment",
        subtopics: [
          {
            id: "domain-d-topic-1-sub-1",
            title: "Types of Assessment",
            description: "Diagnostic, Formative, Summative, Placement, Traditional vs Authentic/Alternative.",
            objectives: [
              {
                id: "obj-d1",
                title: "Explain Diagnostic and Placement Assessment.",
                description: "Identifying prior knowledge, entry skills, learning gaps, and student sectioning before instruction."
              },
              {
                id: "obj-d2",
                title: "Explain Formative vs Summative Assessment.",
                description: "Assessment FOR learning (ongoing feedback) vs Assessment OF learning (end-of-unit grading)."
              },
              {
                id: "obj-d3",
                title: "Differentiate Traditional vs Alternative/Authentic Assessment.",
                description: "Paper-and-pencil tests vs real-world performance tasks, rubrics, and student portfolios."
              }
            ]
          },
          {
            id: "domain-d-topic-1-sub-2",
            title: "Test Construction Rules",
            description: "Principles of test construction, Validity, Reliability, Usability, Objectivity, and Table of Specifications (TOS).",
            objectives: [
              {
                id: "obj-d4",
                title: "Apply principles of test construction.",
                description: "Writing clear item stems, plausible distractors, avoiding ambiguity, and aligning with learning targets."
              },
              {
                id: "obj-d5",
                title: "Explain Validity, Reliability, Usability, and Objectivity.",
                description: "Content/criterion/construct validity, internal consistency reliability, practical administration, and scoring fairness."
              },
              {
                id: "obj-d6",
                title: "Design a Table of Specifications (TOS).",
                description: "Building TOS grids mapping cognitive taxonomy levels, instruction hours, item counts, and weight percentages."
              }
            ]
          },
          {
            id: "domain-d-topic-1-sub-3",
            title: "Basic Statistics in Assessment",
            description: "Central Tendency (Mean/Median/Mode), Variability (SD/Variance/Range), Standard Scores (z/t-scores), Percentiles.",
            objectives: [
              {
                id: "obj-d7",
                title: "Compute Measures of Central Tendency (Mean, Median, Mode).",
                description: "Calculating average score, middle score, and most frequent score in assessment distributions."
              },
              {
                id: "obj-d8",
                title: "Understand Measures of Variability (Standard Deviation, Range, Variance).",
                description: "Measuring score dispersion, spread, and homogeneity/heterogeneity of student performance."
              },
              {
                id: "obj-d9",
                title: "Explain Standard Scores (z-score, t-score) and Percentile Ranks.",
                description: "Converting raw scores to standard normal distribution scores for comparative student ranking."
              }
            ]
          },
          {
            id: "domain-d-topic-1-sub-4",
            title: "Feedback and Reporting",
            description: "Communicating progress and constructive feedback to learners and parents.",
            objectives: [
              {
                id: "obj-d10",
                title: "Communicate assessment progress and constructive feedback.",
                description: "Conducting parent-teacher conferences, report card reporting, and providing actionable feedback to learners."
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "domain-e",
    code: "Domain E",
    title: "Field Study and Teaching Internship",
    itemCount: 30,
    description: "Classroom immersion, portfolio documentation, reflective teaching cycles (Gibbs/Schön), and Action Research steps.",
    topics: [
      {
        id: "domain-e-topic-1",
        topicNumber: 1,
        title: "Topic 1: Documentation of Experiential Learning",
        subtopics: [
          {
            id: "domain-e-topic-1-sub-1",
            title: "Classroom Immersion",
            description: "Observation techniques, teaching assistantship, mentored teaching, and portfolio preparation.",
            objectives: [
              {
                id: "obj-e1",
                title: "Apply classroom observation techniques and mentored teaching.",
                description: "Structured observation checklists, anecdotal logs, assistantship duties, and co-teaching."
              },
              {
                id: "obj-e2",
                title: "Prepare teaching portfolio and document learner behavior.",
                description: "Compiling lesson logs, evidence of motivation strategies, classroom management logs, and student work samples."
              }
            ]
          },
          {
            id: "domain-e-topic-1-sub-2",
            title: "Reflective Teaching",
            description: "Reflection cycles (Gibbs' Reflective Cycle, Schön's Reflection-in-Action / Reflection-on-Action).",
            objectives: [
              {
                id: "obj-e3",
                title: "Apply Gibbs' Reflective Cycle.",
                description: "Description, Feelings, Evaluation, Analysis, Conclusion, and Action Plan phases in teacher reflection."
              },
              {
                id: "obj-e4",
                title: "Explain Schön's Reflection-in-Action and Reflection-on-Action.",
                description: "Real-time decision making during classroom teaching vs retrospective analysis after lesson completion."
              }
            ]
          }
        ]
      },
      {
        id: "domain-e-topic-2",
        topicNumber: 2,
        title: "Topic 2: Action Research",
        subtopics: [
          {
            id: "domain-e-topic-2-sub-1",
            title: "Action Research Steps",
            description: "Identifying problems, designing interventions, data gathering, analysis, and research-backed recommendations.",
            objectives: [
              {
                id: "obj-e5",
                title: "Identify teaching-learning problems in classroom settings.",
                description: "Diagnosing reading difficulties, low participation, behavioral issues, or conceptual misconceptions."
              },
              {
                id: "obj-e6",
                title: "Design intervention strategies and data gathering methods.",
                description: "Formulating research questions, planning educational interventions, pre/post testing, and observation logs."
              },
              {
                id: "obj-e7",
                title: "Analyze classroom results and propose research-backed recommendations.",
                description: "Evaluating intervention impact using qualitative/quantitative analysis and sharing actionable insights."
              }
            ]
          }
        ]
      }
    ]
  }
];

const INITIAL_GEN_ED_DATA = [
  {
    id: "gen-ed-1",
    code: "GE 1",
    title: "Purposive Communication in English",
    itemCount: 15,
    description: "Use the English language with ease in effective communication.",
    topics: [
      {
        id: "gen-ed-1-topic-1",
        topicNumber: 1,
        title: "Competency 1.1",
        subtopics: [
          {
            id: "gen-ed-1-topic-1-sub-1",
            title: "Competency 1.1",
            description: "Use the English language with ease in effective communication.",
            objectives: [
              {
                id: "gen-ed-1-obj-1",
                title: "Use the English language with ease in effective communication.",
                description: ""
              }
            ]
          }
        ]
      },
      {
        id: "gen-ed-1-topic-2",
        topicNumber: 2,
        title: "Competency 1.2",
        subtopics: [
          {
            id: "gen-ed-1-topic-2-sub-1",
            title: "Competency 1.2",
            description: "Use the English language confidently for special purposes.",
            objectives: [
              {
                id: "gen-ed-1-obj-2",
                title: "Use the English language confidently for special purposes.",
                description: ""
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "gen-ed-2",
    code: "GE 2",
    title: "Malayuning Komunikasyon sa Wikang Filipino",
    itemCount: 15,
    description: "Nagagamit ang wikang Filipino sa larangang akademiko.",
    topics: [
      {
        id: "gen-ed-2-topic-1",
        topicNumber: 1,
        title: "Competency 2.1",
        subtopics: [
          {
            id: "gen-ed-2-topic-1-sub-1",
            title: "Competency 2.1",
            description: "Nagagamit ang wikang Filipino sa larangang akademiko.",
            objectives: [
              {
                id: "gen-ed-2-obj-1",
                title: "Nagagamit ang wikang Filipino sa larangang akademiko.",
                description: ""
              }
            ]
          }
        ]
      },
      {
        id: "gen-ed-2-topic-2",
        topicNumber: 2,
        title: "Competency 2.2",
        subtopics: [
          {
            id: "gen-ed-2-topic-2-sub-1",
            title: "Competency 2.2",
            description: "Nagagamit ang wikang Filipino sa iba't ibang uri ng sulatin.",
            objectives: [
              {
                id: "gen-ed-2-obj-2",
                title: "Nagagamit ang wikang Filipino sa iba't ibang uri ng sulatin.",
                description: ""
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "gen-ed-3",
    code: "GE 3",
    title: "Readings in Philippine History and Society",
    itemCount: 15,
    description: "Demonstrate understanding of the significant periods in Philippine history.",
    topics: [
      {
        id: "gen-ed-3-topic-1",
        topicNumber: 1,
        title: "Competency 3.1",
        subtopics: [
          {
            id: "gen-ed-3-topic-1-sub-1",
            title: "Competency 3.1",
            description: "Demonstrate understanding of the significant periods in Philippine history.",
            objectives: [
              {
                id: "gen-ed-3-obj-1",
                title: "Demonstrate understanding of the significant periods in Philippine history.",
                description: ""
              }
            ]
          }
        ]
      },
      {
        id: "gen-ed-3-topic-2",
        topicNumber: 2,
        title: "Competency 3.2",
        subtopics: [
          {
            id: "gen-ed-3-topic-2-sub-1",
            title: "Competency 3.2",
            description: "Relate the significant periods of Philippine history with the transformation of society.",
            objectives: [
              {
                id: "gen-ed-3-obj-2",
                title: "Relate the significant periods of Philippine history with the transformation of society.",
                description: ""
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "gen-ed-4",
    code: "GE 4",
    title: "The Life and Works of Rizal",
    itemCount: 15,
    description: "Manifest the ability to analyze how the thoughts, works and valor of Rizal influenced the nation.",
    topics: [
      {
        id: "gen-ed-4-topic-1",
        topicNumber: 1,
        title: "Competency 4.1",
        subtopics: [
          {
            id: "gen-ed-4-topic-1-sub-1",
            title: "Competency 4.1",
            description: "Manifest the ability to analyze how the thoughts, works and valor of Rizal influenced the nation.",
            objectives: [
              {
                id: "gen-ed-4-obj-1",
                title: "Manifest the ability to analyze how the thoughts, works and valor of Rizal influenced the nation.",
                description: ""
              }
            ]
          }
        ]
      },
      {
        id: "gen-ed-4-topic-2",
        topicNumber: 2,
        title: "Competency 4.2",
        subtopics: [
          {
            id: "gen-ed-4-topic-2-sub-1",
            title: "Competency 4.2",
            description: "Show how Rizal's feats of valor influenced the other Philippine heroes.",
            objectives: [
              {
                id: "gen-ed-4-obj-2",
                title: "Show how Rizal's feats of valor influenced the other Philippine heroes.",
                description: ""
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "gen-ed-5",
    code: "GE 5",
    title: "The Contemporary World",
    itemCount: 15,
    description: "Illustrate ways of relating global issues and concerns with local and global realities.",
    topics: [
      {
        id: "gen-ed-5-topic-1",
        topicNumber: 1,
        title: "Competency 5.1",
        subtopics: [
          {
            id: "gen-ed-5-topic-1-sub-1",
            title: "Competency 5.1",
            description: "Illustrate ways of relating global issues and concerns with local and global realities.",
            objectives: [
              {
                id: "gen-ed-5-obj-1",
                title: "Illustrate ways of relating global issues and concerns with local and global realities.",
                description: ""
              }
            ]
          }
        ]
      },
      {
        id: "gen-ed-5-topic-2",
        topicNumber: 2,
        title: "Competency 5.2",
        subtopics: [
          {
            id: "gen-ed-5-topic-2-sub-1",
            title: "Competency 5.2",
            description: "Identify ways by which the Philippines may participate in efforts to mitigate global problems.",
            objectives: [
              {
                id: "gen-ed-5-obj-2",
                title: "Identify ways by which the Philippines may participate in efforts to mitigate global problems.",
                description: ""
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "gen-ed-6",
    code: "GE 6",
    title: "Art Appreciation",
    itemCount: 15,
    description: "Demonstrate the ability to interpret artistic creations as expressions of the finer things in life.",
    topics: [
      {
        id: "gen-ed-6-topic-1",
        topicNumber: 1,
        title: "Competency 6.1",
        subtopics: [
          {
            id: "gen-ed-6-topic-1-sub-1",
            title: "Competency 6.1",
            description: "Demonstrate the ability to interpret artistic creations as expressions of the finer things in life.",
            objectives: [
              {
                id: "gen-ed-6-obj-1",
                title: "Demonstrate the ability to interpret artistic creations as expressions of the finer things in life.",
                description: ""
              }
            ]
          }
        ]
      },
      {
        id: "gen-ed-6-topic-2",
        topicNumber: 2,
        title: "Competency 6.2",
        subtopics: [
          {
            id: "gen-ed-6-topic-2-sub-1",
            title: "Competency 6.2",
            description: "Manifest informed appreciation of various forms of art.",
            objectives: [
              {
                id: "gen-ed-6-obj-2",
                title: "Manifest informed appreciation of various forms of art.",
                description: ""
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "gen-ed-7",
    code: "GE 7",
    title: "Science and Technology",
    itemCount: 15,
    description: "Use scientific knowledge to explain natural phenomena and protect Earth's resources.",
    topics: [
      {
        id: "gen-ed-7-topic-1",
        topicNumber: 1,
        title: "Competency 7.1",
        subtopics: [
          {
            id: "gen-ed-7-topic-1-sub-1",
            title: "Competency 7.1",
            description: "Use scientific knowledge to explain natural phenomena and protect Earth's resources.",
            objectives: [
              {
                id: "gen-ed-7-obj-1",
                title: "Use scientific knowledge to explain natural phenomena and protect Earth's resources.",
                description: ""
              }
            ]
          }
        ]
      },
      {
        id: "gen-ed-7-topic-2",
        topicNumber: 2,
        title: "Competency 7.2",
        subtopics: [
          {
            id: "gen-ed-7-topic-2-sub-1",
            title: "Competency 7.2",
            description: "Utilize understanding of science to illustrate how technology has become beneficial to mankind.",
            objectives: [
              {
                id: "gen-ed-7-obj-2",
                title: "Utilize understanding of science to illustrate how technology has become beneficial to mankind.",
                description: ""
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "gen-ed-8",
    code: "GE 8",
    title: "Mathematics",
    itemCount: 15,
    description: "Exhibit competence in mathematical concepts and procedures.",
    topics: [
      {
        id: "gen-ed-8-topic-1",
        topicNumber: 1,
        title: "Competency 8.1",
        subtopics: [
          {
            id: "gen-ed-8-topic-1-sub-1",
            title: "Competency 8.1",
            description: "Exhibit competence in mathematical concepts and procedures.",
            objectives: [
              {
                id: "gen-ed-8-obj-1",
                title: "Exhibit competence in mathematical concepts and procedures.",
                description: ""
              }
            ]
          }
        ]
      },
      {
        id: "gen-ed-8-topic-2",
        topicNumber: 2,
        title: "Competency 8.2",
        subtopics: [
          {
            id: "gen-ed-8-topic-2-sub-1",
            title: "Competency 8.2",
            description: "Relate Mathematics with the real and concrete through problems that occur in daily life.",
            objectives: [
              {
                id: "gen-ed-8-obj-2",
                title: "Relate Mathematics with the real and concrete through problems that occur in daily life.",
                description: ""
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "gen-ed-9",
    code: "GE 9",
    title: "Ethics",
    itemCount: 15,
    description: "Demonstrate understanding of what is good for individuals and society.",
    topics: [
      {
        id: "gen-ed-9-topic-1",
        topicNumber: 1,
        title: "Competency 9.1",
        subtopics: [
          {
            id: "gen-ed-9-topic-1-sub-1",
            title: "Competency 9.1",
            description: "Demonstrate understanding of what is good for individuals and society.",
            objectives: [
              {
                id: "gen-ed-9-obj-1",
                title: "Demonstrate understanding of what is good for individuals and society.",
                description: ""
              }
            ]
          }
        ]
      },
      {
        id: "gen-ed-9-topic-2",
        topicNumber: 2,
        title: "Competency 9.2",
        subtopics: [
          {
            id: "gen-ed-9-topic-2-sub-1",
            title: "Competency 9.2",
            description: "Utilize logical inferential skills in resolving moral dilemmas.",
            objectives: [
              {
                id: "gen-ed-9-obj-2",
                title: "Utilize logical inferential skills in resolving moral dilemmas.",
                description: ""
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "gen-ed-10",
    code: "GE 10",
    title: "Understanding the Self",
    itemCount: 15,
    description: "Show familiarity with the factors and forces that affect the development of self-identity.",
    topics: [
      {
        id: "gen-ed-10-topic-1",
        topicNumber: 1,
        title: "Competency 10.1",
        subtopics: [
          {
            id: "gen-ed-10-topic-1-sub-1",
            title: "Competency 10.1",
            description: "Show familiarity with the factors and forces that affect the development of self-identity.",
            objectives: [
              {
                id: "gen-ed-10-obj-1",
                title: "Show familiarity with the factors and forces that affect the development of self-identity.",
                description: ""
              }
            ]
          }
        ]
      },
      {
        id: "gen-ed-10-topic-2",
        topicNumber: 2,
        title: "Competency 10.2",
        subtopics: [
          {
            id: "gen-ed-10-topic-2-sub-1",
            title: "Competency 10.2",
            description: "Demonstrate the commitment to accomplish self-understanding as the means to a successful teaching career.",
            objectives: [
              {
                id: "gen-ed-10-obj-2",
                title: "Demonstrate the commitment to accomplish self-understanding as the means to a successful teaching career.",
                description: ""
              }
            ]
          }
        ]
      }
    ]
  }
];
