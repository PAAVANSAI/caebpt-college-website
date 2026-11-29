/**
 * Official ANGRAU Academics Catalog Data
 * College of Agricultural Engineering (CAE), Bapatla
 * Constituent of Acharya N.G. Ranga Agricultural University (ANGRAU)
 *
 * Sourced directly from:
 * 1. Course outlines of B.Tech (Ag. Engg.) as per ICAR VI Deans' Committee Recommendations
 * 2. ANGRAU Post Graduate Degree Programme Guidelines for Thesis Presentation (2019 Booklet)
 * 3. ANGRAU Academic Council Resolution No. 2920 (Anti-Plagiarism Regulations & UGC 2018 Compliance)
 */

// ============================================================================
// 1. UNDERGRADUATE CURRICULUM (B.Tech. Agricultural Engineering - ICAR VI Deans')
// ============================================================================
export const ugCurriculumData = {
  degreeName: "Bachelor of Technology in Agricultural Engineering [B.Tech. (Ag. Engg.)]",
  standard: "ICAR VI Deans' Committee Recommendations",
  duration: "4 Years (8 Semesters)",
  totalCredits: "180 + 4 Non-Gradial (NG) Credits",
  creditBreakdown: {
    theoryCredits: 91,
    practicalCredits: 83,
    moocCredits: 6,
    nonGradialCredits: 4,
    grandTotal: "174 (91+83) + 6 Online/MOOC + 4 NG = 180 + 4 NG"
  },
  
  departmentWiseCredits: [
    { code: "FMPE", dept: "Farm Machinery and Power Engineering", theory: 8, practical: 4, total: 12 },
    { code: "PFE", dept: "Processing and Food Engineering", theory: 10, practical: 5, total: 15 },
    { code: "IDEN", dept: "Irrigation and Drainage Engineering", theory: 6, practical: 3, total: 9 },
    { code: "SWCE", dept: "Soil and Water Conservation Engineering", theory: 8, practical: 4, total: 12 },
    { code: "REEN", dept: "Renewable Energy Engineering", theory: 4, practical: 2, total: 6 },
    { code: "AEBE", dept: "Basic Engineering", theory: 26, practical: 21, total: 47 },
    { code: "AEAS", dept: "Agricultural Sciences", theory: 20, practical: 11, total: 31 },
    { code: "FRSP", dept: "FRSP 101: Introduction to Agricultural Engineering", theory: 3, practical: 1, total: 4 },
    { code: "COCA", dept: "Deeksharambh, NSS/NCC & Physical Education", theory: 0, practical: 4, total: "4 + 2 NG" },
    { code: "SRDY", dept: "Skill Enhancement / Student READY (SRDY)", theory: 0, practical: 25, total: "25 + 2 NG" },
    { code: "ELEC", dept: "Elective Courses (Sem VIII)", theory: 6, practical: 3, total: 9 },
    { code: "MOOC", dept: "Online Courses / MOOCs (Non-Gradial, Years 3 & 4)", theory: 6, practical: 0, total: "6 (Non-Gradial)" }
  ],

  nepEntryExit: [
    {
      level: "After 1st Year (Sem I & II)",
      award: "UG-Certificate in Agricultural Engineering",
      credits: "41 Credits (+ 2 NG) + 10-Week Internship (SRDY 182: 0+10 Credits)",
      exitQualification: "Exit option after 1st Year with 10-week vocational internship",
      entryRequirement: "+2 Science with Mathematics as one subject or as per criteria decided by ICAR / SAU."
    },
    {
      level: "After 2nd Year (Sem III & IV)",
      award: "UG-Diploma in Agricultural Engineering",
      credits: "Cumulative Credits + 10-Week Internship (SRDY 281: 0+10 Credits)",
      exitQualification: "Exit option after 2nd Year with 10-week industrial internship",
      entryRequirement: "Completion of 2nd Year UG coursework + 10-week internship (or Diploma Lateral Entry)."
    },
    {
      level: "Full 4 Years (8 Semesters)",
      award: "B.Tech. (Agricultural Engineering)",
      credits: "174 (91+83) + 6 Online/MOOC + 4 Non-Gradial = 180 + 4 NG Credits",
      exitQualification: "Full Professional B.Tech. Degree accredited by ICAR NAEAB",
      entryRequirement: "Successful completion of four-year degree requirements including Student READY."
    }
  ],

  semesters: [
    {
      semester: "I Year I Semester",
      totalCredits: "20 (11+9) + 2 NG",
      courses: [
        { code: "COCA 101", title: "Deeksharambh (Induction-cum-Foundation Course of 2 weeks)", credits: "2(0+2) NG", dept: "COCA" },
        { code: "AEAS 171", title: "Crop Production and Protection Technologies", credits: "4(3+1)", dept: "AEAS" },
        { code: "AEAS 172", title: "Environmental Studies and Disaster Management", credits: "3(2+1)", dept: "AEAS" },
        { code: "FRSP 101", title: "Introduction to Agricultural Engineering", credits: "4(3+1)", dept: "FRSP" },
        { code: "AEBE 161", title: "Surveying and Levelling", credits: "3(1+2)", dept: "AEBE" },
        { code: "AEBE 162", title: "Workshop Technology and Practice", credits: "2(0+2)", dept: "AEBE" },
        { code: "AEBE 163", title: "Basic Electrical Gadgets and Instruments", credits: "3(2+1)", dept: "AEBE" },
        { code: "COCA 102", title: "NSS-I / NCC-I", credits: "1(0+1)", dept: "COCA" }
      ]
    },
    {
      semester: "I Year II Semester",
      totalCredits: "21 (5+16)",
      courses: [
        { code: "SRDY 181", title: "Skill Enhancement", credits: "8(0+8)", dept: "SRDY" },
        { code: "AEBE 164", title: "Engineering Drawing", credits: "2(0+2)", dept: "AEBE" },
        { code: "AEBE 165", title: "Computer Programming and Data Structures", credits: "2(0+2)", dept: "AEBE" },
        { code: "AEBE 166", title: "Agricultural Informatics and Artificial Intelligence", credits: "3(2+1)", dept: "AEBE" },
        { code: "AEAS 173", title: "Farming Based Livelihood Systems", credits: "3(2+1)", dept: "AEAS" },
        { code: "AEAS 174", title: "Communication Skills", credits: "2(1+1)", dept: "AEAS" },
        { code: "COCA 103", title: "NSS-II / NCC-II", credits: "1(0+1)", dept: "COCA" },
        { code: "SRDY 182", title: "Internship (10 weeks — only for UG-Certificate exit option)", credits: "10(0+10) Opt.", dept: "SRDY" }
      ]
    },
    {
      semester: "II Year I Semester",
      totalCredits: "25 (15+10)",
      courses: [
        { code: "AEAS 271", title: "Engineering Mathematics-I", credits: "3(2+1)", dept: "AEAS" },
        { code: "AEAS 272", title: "Engineering Physics", credits: "3(2+1)", dept: "AEAS" },
        { code: "AEAS 273", title: "Engineering Chemistry", credits: "3(2+1)", dept: "AEAS" },
        { code: "AEBE 261", title: "Engineering Mechanics", credits: "3(2+1)", dept: "AEBE" },
        { code: "AEBE 262", title: "Soil Mechanics", credits: "2(1+1)", dept: "AEBE" },
        { code: "FMPE 211", title: "Farm Machinery and Equipment-I", credits: "3(2+1)", dept: "FMPE" },
        { code: "PFEN 221", title: "Engineering Properties of Agricultural Produce and Food Science", credits: "3(2+1)", dept: "PFE" },
        { code: "SWCE 241", title: "Fluid Mechanics and Open Channel Hydraulics", credits: "3(2+1)", dept: "SWCE" },
        { code: "COCA 201", title: "Physical Education, First Aid, Yoga Practice and Meditation", credits: "2(0+2)", dept: "COCA" }
      ]
    },
    {
      semester: "II Year II Semester",
      totalCredits: "25 (17+8)",
      courses: [
        { code: "AEAS 274", title: "Engineering Mathematics-II", credits: "3(2+1)", dept: "AEAS" },
        { code: "AEBE 263", title: "Theory of Structures", credits: "2(1+1)", dept: "AEBE" },
        { code: "AEBE 264", title: "Building Construction and Cost Estimation", credits: "2(2+0)", dept: "AEBE" },
        { code: "FMPE 212", title: "Farm Machinery and Equipment-II", credits: "3(2+1)", dept: "FMPE" },
        { code: "PFEN 222", title: "Post-harvest Engineering of Cereals, Pulses and Oilseeds", credits: "3(2+1)", dept: "PFE" },
        { code: "SWCE 242", title: "Watershed Hydrology", credits: "3(2+1)", dept: "SWCE" },
        { code: "SWCE 243", title: "Soil and Water Conservation Engineering", credits: "3(2+1)", dept: "SWCE" },
        { code: "REEN 251", title: "Renewable Energy Sources", credits: "3(2+1)", dept: "REEN" },
        { code: "AEAS 275", title: "Entrepreneurship Development and Business Management", credits: "3(2+1)", dept: "AEAS" },
        { code: "SRDY 281", title: "Internship (10 weeks — only for UG-Diploma exit option)", credits: "10(0+10) Opt.", dept: "SRDY" }
      ]
    },
    {
      semester: "III Year I Semester",
      totalCredits: "20 (13+7) + 2 NG",
      courses: [
        { code: "AEBE 361", title: "Strength of Materials", credits: "2(1+1)", dept: "AEBE" },
        { code: "AEBE 362", title: "Theory of Machines", credits: "2(2+0)", dept: "AEBE" },
        { code: "AEBE 363", title: "Heat and Mass Transfer", credits: "3(2+1)", dept: "AEBE" },
        { code: "FMPE 311", title: "Tractor and Automotive Engines", credits: "3(2+1)", dept: "FMPE" },
        { code: "PFEN 321", title: "Food and Dairy Engineering", credits: "4(3+1)", dept: "PFE" },
        { code: "IDEN 331", title: "Ground water, Wells and Pumps", credits: "3(2+1)", dept: "IDEN" },
        { code: "AEAS 371", title: "Personality Development", credits: "2(1+1)", dept: "AEAS" },
        { code: "SRDY 381", title: "Seminar", credits: "1(0+1)", dept: "SRDY" },
        { code: "SRDY 382", title: "Study Tour", credits: "2(0+2) NG", dept: "SRDY" }
      ]
    },
    {
      semester: "III Year II Semester",
      totalCredits: "22 (14+8)",
      courses: [
        { code: "FMPE 312", title: "Tractor Systems & Controls", credits: "3(2+1)", dept: "FMPE" },
        { code: "PFEN 322", title: "Post-harvest Engineering of Horticultural Crops", credits: "2(1+1)", dept: "PFE" },
        { code: "IDEN 332", title: "Irrigation and Drainage Engineering", credits: "4(3+1)", dept: "IDEN" },
        { code: "REEN 351", title: "Bio-energy Systems: Design and Applications", credits: "3(2+1)", dept: "REEN" },
        { code: "AEBE 364", title: "Sensors, AI and Robotics in Agriculture", credits: "3(2+1)", dept: "AEBE" },
        { code: "AEBE 365", title: "Agricultural Structures and Environment Control", credits: "3(2+1)", dept: "AEBE" },
        { code: "AEBE 366", title: "Thermodynamics, Refrigeration and Air conditioning", credits: "3(2+1)", dept: "AEBE" },
        { code: "SRDY 383", title: "Case Study", credits: "1(0+1)", dept: "SRDY" }
      ]
    },
    {
      semester: "IV Year I Semester",
      totalCredits: "20 (10+10)",
      courses: [
        { code: "PFEN 421", title: "Food Quality and Safety", credits: "3(2+1)", dept: "PFE" },
        { code: "IDEN 431", title: "Sprinkler & Micro Irrigation Systems", credits: "2(1+1)", dept: "IDEN" },
        { code: "SWCE 441", title: "Watershed Planning and Management", credits: "3(2+1)", dept: "SWCE" },
        { code: "AEBE 461", title: "Engineering Graphics and Design", credits: "2(0+2)", dept: "AEBE" },
        { code: "AEBE 462", title: "Machine Design", credits: "2(2+0)", dept: "AEBE" },
        { code: "AEBE 463", title: "Electrical Machines", credits: "3(2+1)", dept: "AEBE" },
        { code: "AEAS 471", title: "Agricultural Statistics and Data Analysis", credits: "2(1+1)", dept: "AEAS" },
        { code: "SRDY 481", title: "Project-I", credits: "3(0+3)", dept: "SRDY" }
      ]
    },
    {
      semester: "IV Year II Semester",
      totalCredits: "21 (6+15) + 6 Online/MOOCs",
      isStudentReady: true,
      courses: [
        { code: "SRDY 482", title: "Project-II", credits: "4(0+4)", dept: "SRDY" },
        { code: "SRDY 483", title: "In-plant training / Research Internship", credits: "8(0+8)", dept: "SRDY" },
        { code: "Elective-I", title: "Elective-I (Chosen from 38 Elective Options)", credits: "3(2+1)", dept: "ELEC" },
        { code: "Elective-II", title: "Elective-II (Chosen from 38 Elective Options)", credits: "3(2+1)", dept: "ELEC" },
        { code: "Elective-III", title: "Elective-III (Chosen from 38 Elective Options)", credits: "3(2+1)", dept: "ELEC" },
        { code: "MOOC", title: "Online Courses / MOOCs (Non-Gradial, min 24 wks / 80 hrs across 3rd & 4th yrs)", credits: "6 (NG)", dept: "MOOC" }
      ]
    }
  ],

  // 23 Indicative Skill Enhancement Modules as mandated in ICAR VI Deans' Committee (p. xi)
  skillModules: [
    { id: 1, title: "Operation and maintenance of farm machinery", dept: "FMPE" },
    { id: 2, title: "Repair and maintenance of tractors and power tillers", dept: "FMPE" },
    { id: 3, title: "Management of agricultural machinery custom hiring and maintenance facilities", dept: "FMPE" },
    { id: 4, title: "Fabrication, operation and maintenance of renewable energy devices", dept: "REEN" },
    { id: 5, title: "Operation and maintenance of drones used for agricultural applications", dept: "AEBE" },
    { id: 6, title: "Machine vision, sensors and sensors architecture", dept: "AEBE" },
    { id: 7, title: "Design of solar PV system using softwares", dept: "REEN" },
    { id: 8, title: "Installation and maintenance of on-grid and off-grid solar systems", dept: "REEN" },
    { id: 9, title: "Design and maintenance of agri-voltaic systems", dept: "REEN" },
    { id: 10, title: "Valorization of agri-biomass and organic waste", dept: "REEN" },
    { id: 11, title: "Energy audit, energy conservation and energy efficiency", dept: "REEN" },
    { id: 12, title: "Repair and maintenance of pumps and irrigation systems", dept: "IDEN" },
    { id: 13, title: "Installation and maintenance of micro-irrigation systems", dept: "IDEN" },
    { id: 14, title: "Application of remote sensing and GIS for agricultural water management", dept: "SWCE" },
    { id: 15, title: "Operation and maintenance of hydro-meteorological instruments", dept: "SWCE" },
    { id: 16, title: "Geophysical survey and investigations for groundwater exploration and installation of tube well / bore well", dept: "IDEN" },
    { id: 17, title: "Installation and maintenance of roof top rain water harvesting systems", dept: "SWCE" },
    { id: 18, title: "Operation and maintenance of soil conservation structures", dept: "SWCE" },
    { id: 19, title: "Construction, management and maintenance of protected cultivation structures", dept: "AEAS" },
    { id: 20, title: "Agro processing methods, equipment operation and maintenance", dept: "PFE" },
    { id: 21, title: "Operation and management of multi-commodity agro-processing centre", dept: "PFE" },
    { id: 22, title: "Primary processing and value addition and cold chain logistics", dept: "PFE" },
    { id: 23, title: "Food grain godown and warehouse management (Post-harvest value chain management including logistics)", dept: "PFE" }
  ],

  // All 38 Official ICAR VI Deans' Elective Courses (Sem VIII)
  electiveCourses: [
    { code: "FMPE 411", title: "Mechanics of Tillage and Traction", dept: "FMPE", credits: "3(2+1)" },
    { code: "FMPE 412", title: "Farm machinery Design and Production", dept: "FMPE", credits: "3(2+1)" },
    { code: "FMPE 413", title: "Tractor Design and Testing", dept: "FMPE", credits: "3(2+1)" },
    { code: "FMPE 414", title: "Hydraulic Drives and Controls", dept: "FMPE", credits: "3(2+1)" },
    { code: "FMPE 415", title: "Human Engineering and Safety", dept: "FMPE", credits: "3(2+1)" },
    { code: "FMPE 416", title: "Precision Agriculture and System Management", dept: "FMPE", credits: "3(2+1)" },
    { code: "REEN 451", title: "Photovoltaic Technology and Systems", dept: "REEN", credits: "3(2+1)" },
    { code: "REEN 452", title: "Wind Power Technology and Systems", dept: "REEN", credits: "3(2+1)" },
    { code: "REEN 453", title: "Waste and by-Product Utilization", dept: "REEN", credits: "3(2+1)" },
    { code: "SWCE 442", title: "Floods and Control Measures", dept: "SWCE", credits: "3(2+1)" },
    { code: "SWCE 443", title: "Remote Sensing and GIS Applications", dept: "SWCE", credits: "3(2+1)" },
    { code: "SWCE 444", title: "Information Technology for Land and Water Management", dept: "SWCE", credits: "3(2+1)" },
    { code: "SWCE 445", title: "Wasteland Development", dept: "SWCE", credits: "3(2+1)" },
    { code: "IDEN 432", title: "Minor Irrigation and Command area Development", dept: "IDEN", credits: "3(2+1)" },
    { code: "IDEN 433", title: "Management of Canal Irrigation System", dept: "IDEN", credits: "3(2+1)" },
    { code: "IDEN 434", title: "Water Quality and Management Measures", dept: "IDEN", credits: "3(2+1)" },
    { code: "IDEN 435", title: "Landscape Irrigation Design and Management", dept: "IDEN", credits: "3(2+1)" },
    { code: "IDEN 436", title: "Application of Plastics in Agriculture", dept: "IDEN", credits: "3(2+1)" },
    { code: "PFEN 422", title: "Precision Farming Technologies for Protected Cultivation", dept: "PFE", credits: "3(2+1)" },
    { code: "SWCE 446", title: "Environmental Engineering", dept: "SWCE", credits: "3(2+1)" },
    { code: "PFEN 423", title: "Development of Processed Food Products", dept: "PFE", credits: "3(2+1)" },
    { code: "PFEN 424", title: "Food Packaging Technology", dept: "PFE", credits: "3(2+1)" },
    { code: "PFEN 425", title: "Food Plant and Equipment Design", dept: "PFE", credits: "3(2+1)" },
    { code: "PFEN 426", title: "Emerging Technologies in Food Processing", dept: "PFE", credits: "3(2+1)" },
    { code: "PFEN 427", title: "Processing of Livestock, Fish and Marine Products", dept: "PFE", credits: "3(2+1)" },
    { code: "PFEN 428", title: "Food Business Management and Entrepreneurship Development", dept: "PFE", credits: "3(3+0)" },
    { code: "AEBE 464", title: "MATLAB Programming", dept: "AEBE", credits: "3(1+2)" },
    { code: "AEBE 465", title: "Python Programming", dept: "AEBE", credits: "3(1+2)" },
    { code: "AEBE 466", title: "Artificial Intelligence", dept: "AEBE", credits: "3(2+1)" },
    { code: "AEBE 467", title: "Advances in Automation and Robotics in Agriculture", dept: "AEBE", credits: "3(2+1)" },
    { code: "AEBE 468", title: "Machine Learning", dept: "AEBE", credits: "3(2+1)" },
    { code: "AEBE 469", title: "Operations Research", dept: "AEBE", credits: "3(3+0)" },
    { code: "AEBE 470", title: "Mechatronics", dept: "AEBE", credits: "3(2+1)" },
    { code: "PFEN 429", title: "Natural Fibres: Extraction and Properties", dept: "PFE", credits: "3(2+1)" },
    { code: "PFEN 430", title: "Natural Fibre Applications in Agriculture", dept: "PFE", credits: "3(2+1)" },
    { code: "PFEN 431", title: "Processing of Natural Fibres", dept: "PFE", credits: "3(2+1)" },
    { code: "AEAS 472", title: "Agricultural Marketing and Trade", dept: "AEAS", credits: "3(2+1)" },
    { code: "PFEN 432", title: "Seed Drying, Processing and Storage", dept: "PFE", credits: "3(2+1)" }
  ]
};

// ============================================================================
// 2. POSTGRADUATE PROGRAMS (M.Tech. Agricultural Engineering)
// ============================================================================
export const pgProgramData = {
  degreeName: "Master of Technology [M.Tech. (Ag. Engg.)]",
  standard: "ICAR Post-Graduate Curriculum & ANGRAU Regulations",
  duration: "2 Years (4 Semesters)",
  totalCredits: "55 Gradial Credits (Major: 20, Minor: 9, Supporting: 5, Seminar: 1, Research: 20) + 6 Compulsory Non-Credit Courses",
  branches: [
    {
      code: "FMPE",
      name: "M.Tech. in Farm Machinery and Power Engineering",
      sanctionedIntake: "3 Seats (UG Curriculum Doc) / 5 Seats (2025–26 M.Tech SSR) + ICAR JRF Quota & International Provision",
      eligibility: "B.Tech. (Agri. Engg.) with qualifying rank in ICAR JRF entrance examination.",
      focus: "Tractor dynamics, advanced ergonomics, simulation of tillage dynamics, precision seed metering, autonomous harvesters, vibration analysis, and patentable field innovations.",
      researchLabs: "Farm Machinery Lab, Farm Power Lab, Ergonomics Lab, Soil Dynamics Lab, Advanced CNC Workshop."
    },
    {
      code: "PFE",
      name: "M.Tech. in Processing and Food Engineering",
      sanctionedIntake: "5 Seats / Year (+ ICAR JRF Quota & International Student Provision)",
      eligibility: "B.Tech. in Agri. Engg. / Food Technology / Chemical Engg. with qualifying ICAR JRF score.",
      focus: "Drying kinetics, super-critical fluid extraction, modified atmosphere packaging, dairy plant engineering, grain silo aeration, cold-chain thermal modeling, and functional food development.",
      researchLabs: "Instrumentation Lab, Process Engineering Lab, Food Analysis Lab, Food Microbiology Lab, Environmental Control Lab, Extrusion Processing Lab."
    },
    {
      code: "SWE",
      name: "M.Tech. in Soil and Water Conservation Engineering",
      sanctionedIntake: "5 + 1* EWS Seats / Year (*On rotation basis) (+ ICAR JRF Quota & International Provision)",
      eligibility: "B.Tech. (Agri. Engg.) / B.Tech. (Civil Engg.) with qualifying ICAR JRF rank.",
      focus: "Watershed hydrology simulation, automated sensor-based micro-irrigation, GIS/remote sensing drought modeling, groundwater recharge dynamics, pressurized pipe networks, and hydroponics.",
      researchLabs: "Field Irrigation Lab, Wells & Pumps Lab, Model Watershed Facility, SWCE Lab, Hydroponics Lab."
    }
  ]
};

// ============================================================================
// 3. DOCTORAL PROGRAMS (Ph.D. Agricultural Engineering)
// ============================================================================
export const phdProgramData = {
  degreeName: "Doctor of Philosophy [Ph.D. (Ag. Engg.)]",
  standard: "ICAR National Doctoral Framework (BSMA) & ANGRAU Regulations",
  duration: "3 Years (6 Semesters - extendable per PG Regs)",
  totalCredits: "75 Credits Minimum (15 Major + 8 Minor + 5 Supporting + 2 Seminar + 45 Research) + 6 Compulsory Non-Credit Courses",
  branches: [
    {
      code: "PHD-FMPE",
      name: "Ph.D. in Farm Machinery and Power Engineering",
      sanctionedIntake: "2 Seats / Year (UG Doc Table 3) + ICAR SRF Quota (+ 1 Shared In-Service ANGRAU Seat Altogether)",
      eligibility: "M.Tech. in Farm Machinery and Power Engineering with minimum OGPA of 6.50/10.00 and ICAR SRF + Interview.",
      keyAreas: "Autonomous and remote-controlled farm machinery, precision planters and sprayers, soil dynamics, ergonomics, and tractor implement optimization."
    },
    {
      code: "PHD-PFE",
      name: "Ph.D. in Processing and Food Engineering",
      sanctionedIntake: "1 Seat / Year + ICAR SRF Quota (+ 1 Shared In-Service ANGRAU Seat Altogether)",
      eligibility: "M.Tech. in Processing and Food Engineering / Agricultural Process Engineering with minimum OGPA of 6.50/10.00 and ICAR SRF + Interview.",
      keyAreas: "Refractive window and freeze drying kinetics, millet extrusion, thermal imaging quality evaluation, and modified atmosphere packaging."
    },
    {
      code: "PHD-SWE",
      name: "Ph.D. in Soil and Water Conservation Engineering",
      sanctionedIntake: "1 Seat / Year + ICAR SRF Quota (+ 1 Shared In-Service ANGRAU Seat Altogether)",
      eligibility: "M.Tech. in Soil and Water Engineering / Conservation with minimum OGPA of 6.50/10.00 and ICAR SRF + Interview.",
      keyAreas: "Coupled surface-subsurface hydrologic modeling (SWAT, MODFLOW, HYDRUS-3D), hydroponics micro-environment optimization, flood inundation modeling, and command area automation."
    }
  ]
};

// ============================================================================
// 4. EXAMINATION REGULATIONS & EVALUATION SYSTEM
// ============================================================================
export const examinationRegulationsData = {
  title: "Examinations – Evaluation System",
  authority: "ANGRAU Academic Regulations & Controller of Examinations",
  attendanceRule: "Minimum 75% attendance in theory and practical classes separately is mandatory to appear for semester final examinations. Condonation up to 10% (i.e. minimum 65%) may be granted by the Associate Dean solely on valid medical grounds in case of indoor hospitalization.",

  // Undergraduate Programme: B.Tech (Ag Engg)
  ugEvaluation: {
    programme: "UNDERGRADUATE PROGRAMME: B.Tech (Ag Engg)",
    generalPrinciples: "The evaluation of the student in a course shall be based on his/ her performance in various kinds of examinations, records, class work and other types of exercises. The detailed course outlines in each course shall be prepared by the concerned teacher(s) in consultation with the University Head of the Department/ Head of the Department, which will be made available to the students during the first week of the semester. A schedule of the mid-semester examinations of the academic programme shall be prepared by the Associate Dean and notified to the students at the beginning of each semester.",
    internalEvaluation: {
      title: "Internal Evaluation",
      midSemester: {
        name: "Mid-Semester Examination",
        timing: "Conducted after 50% of the working days are over in a semester.",
        duration: "One and half (1 ½) hours",
        marks: 50,
        rules: "The answer scripts of mid-semester examinations shall be evaluated by the concerned course teacher and shall be shown to the students. The students shall have the option to request the teacher for clarification of any doubts in scoring, provided that such clarification is requested for when the answer scripts are made available to them. This shall not apply for final examinations."
      },
      finalPractical: {
        name: "Final Practical Examination",
        timing: "Conducted in the last practical class of the semester.",
        totalMarks: 50,
        breakdown: [
          { component: "Continuous evaluation of practical classes including class work and record", marks: 25 },
          { component: "Final practical examination including viva-voce examination", marks: 25 }
        ]
      }
    },
    externalEvaluation: {
      title: "External Evaluation",
      semesterFinalTheory: {
        name: "Semester Final Theory Examinations",
        authority: "Conducted in the theory portion of each course by the University at the end of each semester.",
        duration: "Two and half (2 ½) hours",
        marks: 100,
        confidentialWorkflow: "On the last day of semester final theory examinations, the Associate Dean shall send all the coded answer scripts of each course, year of study wise in sealed cover to the designated evaluation centre (constituent colleges in the University) and shall be evaluated by the course teacher of the evaluation center. After evaluation by the concerned course teacher, the marks award list of students shall be sent to the respective college by the Associate Dean of the evaluation centre."
      }
    }
  },

  // Postgraduate Programmes: M.Tech. & Ph.D.
  pgEvaluation: {
    programme: "POSTGRADUATE PROGRAMMES: M.Tech. & Ph.D.",
    generalPrinciples: "During the semester, teacher in charge of a course shall hold different kinds of tests and assign to the student’s laboratory, library or field work. The students may also participate in seminars and submit term paper. The marks to be allotted between the theory and practical work shall be in the proportion of their respective credit hours. The weightage for theory and practical examinations is as follows:",
    weightageTable: [
      {
        theoryItem: "Assignment / term paper / seminars (internal evaluation)",
        theoryMarks: 20,
        practicalItem: "Record and class work (internal evaluation)",
        practicalMarks: 50
      },
      {
        theoryItem: "One mid-term examination (internal evaluation)",
        theoryMarks: 30,
        practicalItem: "Final examination (internal evaluation)",
        practicalMarks: 50
      },
      {
        theoryItem: "Semester final examination of 2 to 3 hrs duration (external evaluation)",
        theoryMarks: 50,
        practicalItem: "—",
        practicalMarks: "—"
      }
    ],
    theoryTotal: 100,
    practicalTotal: 100,
    evaluationStandard: "Each course may be evaluated @ 50 marks for each credit which may be finally reduced to 100 for awarding grade. In order to pass, a PG student must secure a minimum of 50% marks in both theory and practical final examination."
  },

  // Examination Schedules & Re-examination Rules
  schedulesAndRules: {
    title: "Examination Schedules & Academic Progression",
    points: [
      "Midterm examination after about 50 days from the commencement of the semester.",
      "Semester final theory and practical examination at the end of the semester.",
      "A PG student getting a grade less than 6.00/10.00 in any course will be deemed to have failed in that course. However, student may not be required to study that course by repetition, but he/she may appear all examinations including semester final examination in that course when conducted next according to the regular schedule.",
      "In case of students who have successfully completed all courses except failed course, the Associate Dean may permit re-examination during final semester (4th semester for M.Tech./M.Sc. / 5th semester for Ph.D.) or any subsequent semesters."
    ]
  },

  // Minimum Credit Requirements for Master's and Doctoral Programmes
  minimumCreditRequirement: {
    title: "Minimum Credit Requirement",
    table: [
      { subject: "Major", masters: "20", doctoral: "15" },
      { subject: "Minor", masters: "09", doctoral: "08" },
      { subject: "Supporting", masters: "05", doctoral: "05" },
      { subject: "Seminar", masters: "01", doctoral: "02" },
      { subject: "Research", masters: "20", doctoral: "45" },
      { subject: "Total credits", masters: "55", doctoral: "75", isTotal: true },
      { subject: "Compulsory Non-credit courses", masters: "06", doctoral: "06", isNonCredit: true }
    ]
  },

  // Qualifying / Comprehensive Examination & Thesis Defense
  qualifyingAndThesis: {
    title: "Qualifying / Comprehensive Examination & Thesis Evaluation",
    eligibility: "After completion of all core courses (for M.Sc./M.Tech students) and 75% of approved credit load, a qualifying / comprehensive examination comprising of both written and oral components may be conducted. In order to be eligible, the student should have secured an OGPA of 6.50.",
    writtenExam: "The written test will precede the oral. 50% at Master’s degree level and 70% at Ph.D. level shall be the minimum marks for passing the written qualifying examination.",
    oralExam: "The oral examination shall be conducted by the student's Advisory Committee and an External Examiner either from another campus of this university or outside as nominated by the Dean PG Studies.",
    thesisSubmission: "A student shall submit thesis for Master’s degree and Ph.D. degree after completion of coursework requirement, the required number of research credits, and after passing the qualifying examination successfully.",
    externalEvaluation: "The thesis submitted by the student shall be sent to an External Examiner for evaluation. For the Ph.D. degree, the thesis shall be sent for evaluation to two (2) External Examiners from outside the University.",
    degreeAward: "A student of Master’s degree and Ph.D. degree programme shall be eligible for the award of degree after completion of final oral (thesis) examination satisfactorily."
  },

  // Grading System (OGPA)
  gradingSystem: {
    scale: "10.00 Point Scale (OGPA - Overall Grade Point Average)",
    passingGradePoint: "5.00 out of 10.00 for UG; 6.00 out of 10.00 for individual PG courses and minimum 6.50 OGPA required to pass / qualify in PG.",
    classifications: [
      { ogpa: "≥ 8.00 (UG)", classification: "First Class with Distinction (UG)", honors: "Undergraduate Merit Distinction per UG Reg 10.2" },
      { ogpa: "7.00 – 7.99 (UG)", classification: "First Class (UG)", honors: "Undergraduate First Division per UG Reg 10.2" },
      { ogpa: "6.00 – 6.99 (UG)", classification: "Second Class (UG)", honors: "Undergraduate Second Division per UG Reg 10.2" },
      { ogpa: "5.00 – 5.99 (UG)", classification: "Pass Division (UG)", honors: "Minimum UG Passing Standard (UG Reg 10.2)" },
      { ogpa: "≥ 6.50 (PG) / 6.00 – 6.49 (PG Probation)", classification: "PG Pass / Scholastic Probation", honors: "PG Reg 13: < 6.50 in I Sem or < 6.00 in later semesters results in cancellation" }
    ]
  },

  academicProbation: "For Post-Graduate (M.Tech. & Ph.D.) students under PG Reg 13.2, securing a GPA/OGPA between 6.00 and 6.49 places the candidate on Scholastic Probation during the subsequent semester (failing 6.50 at end of I Semester or falling below 6.00 later leads to cancellation). Undergraduate students have no probation tier and must maintain a minimum 5.00 passing grade."
};

// ============================================================================
// 5. UNDERGRADUATE (UG) RULES & REGULATIONS (The ANGRAU Regulations, 2016)
// Academic Regulations Governing Undergraduate Programmes (as amended upto 25-11-2017)
// ============================================================================
export const ugRegulationsData = {
  title: "Academic Regulations Governing Undergraduate Programmes",
  shortTitle: "The ANGRAU Regulations, 2016 (As amended upto 25-11-2017)",
  programmesGoverned: "B.Tech. (Agricultural Engineering), B.Tech. (Food Technology), B.Sc. (Hons) Agriculture, and B.Sc. (Hons) Community Science",
  authority: "Acharya N.G. Ranga Agricultural University (ANGRAU), Lam, Guntur, Andhra Pradesh",
  forewordBy: "Dr. V. Damodara Naidu, Vice-Chancellor",
  statutoryReference: "Enacted in exercise of powers conferred under Clause (d) of Subsection-2 of Section 22 of ANGRAU Act 1963 (Act No. 24 of 1963) read with Statute No. 21 of the First Statutes.",

  definitions: [
    { term: "Academic Year", desc: "June to April ordinarily (except in the year of admission) consisting of two semesters." },
    { term: "Semester Duration", desc: "Minimum duration of 110 working days, consisting of 95 instructional days and 15 examination days (except admission year). Short semesters require proportionate class increases." },
    { term: "Credit Hour", desc: "One hour lecture or 2 to 3 hours of laboratory or field practical each week in a semester (known as semester credit or credit)." },
    { term: "Course & Grade Point", desc: "Course is a unit of instruction. Grade point is the marks secured divided by 10 (10-point scale upto 1 decimal place). Credit point is credit hours × grade point." },
    { term: "GPA & OGPA Precision", desc: "GPA is quotient of total credit points by total credit hours taken in that semester (corrected to 1 decimal place). OGPA is cumulative credit points divided by all completed credits (corrected to 2 decimal places)." },
    { term: "Semester Final Examinations", desc: "Conducted by the University at the end of each semester in the theory portion of the course." }
  ],

  advisorySystem: {
    title: "Advisor System & Student Mentorship (Regulation 5.0)",
    batchAssignment: "Students on admission are divided into convenient batches by the Associate Dean and assigned to a dedicated teacher designated as 'Advisor'.",
    responsibilities: [
      "Assists each student immediately after enrolment in planning their academic study programme and filling registration cards.",
      "Establishes and fosters close personal relationship through periodical meetings (both batch and individual) to review study programmes and resolve difficulties.",
      "Recommends remedial actions in consultation with course teachers and the Associate Dean.",
      "Maintains permanent record in 'Registration & Award Book' (Format-1) containing past history, courses registered, exams appeared, grades obtained, advisory meetings log, and conduct/disciplinary records."
    ]
  },

  registrationAndStudyLoad: {
    title: "Registration & Semester Study Load (Regulation 6.0)",
    firstSemester: "Orientation and registration programme conducted by Associate Dean; attendance reckoned from the date of registration.",
    subsequentSemesters: [
      "In-person registration producing identity card at registration centre on the scheduled day.",
      "Students with backlogs can register total backlog courses plus allowable fresh courses offered for that batch.",
      "Payment of college, department, hostel, and library dues/arrears must precede registration."
    ],
    lateRegistration: "Late fee of ₹10/- for first 3 working days from the next day of scheduled registration, and thereafter ₹100/- per day for a further period of 7 days (total 10 working days late registration window).",
    maxStudyLoad: "The total study load for a student shall NOT exceed 23 credit hours per semester (includes fresh courses and backlog courses registered for want of attendance)."
  },

  attendanceRules: {
    title: "Attendance Requirements & Condonation Rules (Regulation 7.0)",
    minAttendance: "75% minimum attendance separately in theory and practicals. Shortage below 75% in either treats course registration as cancelled.",
    medicalRelaxation: "Condonation up to 10% (i.e. minimum 65% for theory and practical separately) is permitted ONLY on medical grounds in case of indoor hospitalization.",
    firstYearCancellation: "If a 1st year UG student fails to register or fails to put in at least 75% attendance in all courses, admission stands cancelled. However, if student secured at least 60% attendance, they may apply within 7 calendar days from last day of instruction with proof to Associate Dean. A high-level committee (Associate Dean, Senior Professor, Academic Advisor, Student Advisor, Medical Officer) evaluates exceptional merit.",
    temporaryDiscontinuation: "Permitted after completing 1st semester with prior permission of Associate Dean within 1 month. Maximum break cannot exceed 4 semesters. Re-admission application at least 1 month prior to semester commencement. Leaving with T.C. cancels readmission eligibility permanently."
  },

  evaluationAndExaminations: {
    title: "Evaluation System, Examinations & Spot Valuation (Regulation 8.0)",
    outlinesAndSchedule: "Detailed course outlines prepared in consultation with HOD and distributed in Week 1. Associate Dean notifies mid-semester schedule at commencement.",
    midSemesterExam: {
      timing: "Conducted by course teacher after 50% working days are completed in a semester.",
      duration: "One and half (1 ½) hours duration.",
      marks: "50 marks. Answer scripts evaluated and shown directly to students with clarification of scoring doubts.",
      specialReExam: "No condonation for absence; however, special re-examination is arranged within 2 weeks for students prevented by serious illness or accident.",
      mandatoryClause: "Unless a student appears for the mid-semester examination, he/she shall NOT be permitted to appear for the semester final theory and practical examinations!"
    },
    finalTheoryExam: {
      duration: "Two and half (2 ½) hours duration (100 marks), conducted by the University.",
      preparationHolidays: "Two (2) preparation holidays (inclusive of public holiday) given before commencement of final theory examinations.",
      spotValuation: "In B.Tech (Agricultural Engineering), spot valuation procedure is strictly followed. Coded scripts jumbled and sent in sealed cover to nominated evaluation centre; valuation completed within 6 working days.",
      scribeProvision: "Students with 60% physical disability allowed a scribe on request."
    },
    marksRatio: {
      creditEvaluation: "Each credit is evaluated for 50 marks. Theory and practical marks apportioned to credit ratio.",
      theoryProportion: "60 : 40 ratio between Semester Final Common Theory Examination and Mid-Semester Examination.",
      practicalProportion: "1 : 1 ratio (50 : 50) between continuous internal practical evaluation (records/class work) and final practical examination with viva-voce.",
      studentReady: "Evaluated according to guidelines in Student READY / RAWEP / Industrial Attachment / ELP manuals."
    },
    unfairMeansPenalty: [
      "Mid-Semester Exam: Student found copying deemed to have failed in that course.",
      "Semester Final Exam: Deemed to have failed in ALL courses registered/appeared in that semester and barred from remaining exams.",
      "Serious Malpractice (abusing/threatening/assaulting invigilator): Failed in all semester courses + debarred for succeeding semester or permanently by Vice-Chancellor."
    ],
    scrutinyOfGrades: "Application to Registrar within 1 week of grade announcement for retotaling of marks or calculation of grade points with prescribed fee."
  },

  academicProgression: {
    title: "Academic Status, Passing Standards & Promotion Rules (Regulation 9.0)",
    passingStandard: [
      "Minimum 50% marks in both final theory and final practical examinations separately for a pass.",
      "Passing Grade Point: 5.00 out of 10.00. Grade below 5.0 is awarded 'F' (Fail).",
      "Physically Challenged (Handicapped) Students: Reduction of pass marks by 10% in each subject is allowed.",
      "Option to re-write mid-semester examination in the same semester when next taking the final examination."
    ],
    finalYearSpecialReExam: "For final year B.Tech (Agricultural Engineering) students, special re-examination is conducted within ONE MONTH of college reopening after vacation in not more than three (3) failed courses, provided passing them completes graduation requirements.",
    reExamFee: "₹100/- per course (maximum ₹500/-) payable within 40 days from date of commencement of subsequent semester.",
    yearToYearPromotion: [
      {
        stage: "Promotion to Second Year",
        rule: "Automatic promotion irrespective of the number of backlog / failed courses in the first year."
      },
      {
        stage: "Promotion to Third Year",
        rule: "Must have passed ALL courses of First Year, and must NOT have more than 6 backlog courses of Second Year."
      },
      {
        stage: "Promotion to Fourth Year",
        rule: "Must have passed ALL courses of Second Year, and must NOT have more than 6 backlog courses of Third Year."
      }
    ]
  },

  graduationRequirements: {
    title: "Graduation Requirements & Degree Classification (Regulation 10.0)",
    residentialLimits: [
      {
        category: "Regular B.Tech (Ag Engg) Students (4-Year Programme)",
        minResidential: "8 Semesters (4 Years)",
        maxDuration: "14 Semesters (7 Academic Years)"
      },
      {
        category: "Lateral Entry Diploma Students (Direct 2nd Year via ECET)",
        minResidential: "6 Semesters (3 Years)",
        maxDuration: "12 Semesters (6 Academic Years)"
      }
    ],
    completionCriteria: "Satisfactory completion of all prescribed courses, Student READY programmes (In-Plant Industrial Training / ELP / Projects), and securing minimum cumulative OGPA of 5.00 / 10.00.",
    degreeClassifications: [
      { classification: "First Class with Distinction", ogpa: "8.00 and above / 10.00", badge: "badge-gold" },
      { classification: "First Class", ogpa: "7.00 to 7.99 / 10.00", badge: "badge-navy" },
      { classification: "Second Class", ogpa: "6.00 to 6.99 / 10.00", badge: "badge-slate" },
      { classification: "Pass Division", ogpa: "5.00 to 5.99 / 10.00", badge: "badge-slate" },
      { classification: "Fail / Incomplete", ogpa: "Below 5.00 / 10.00", badge: "badge-red" }
    ],
    transcriptNote: "Class / division shall not be printed on the degree certificate parchment, but is officially stated as a footnote in the Consolidated Transcript of Marks."
  },

  transferPolicy: {
    title: "Inter-College Transfer Policy (Regulation 12.0)",
    rules: [
      "No transfer allowed during the first year of study.",
      "Transfer requests entertained only at the beginning of the academic year.",
      "Applicant applies to Associate Dean who forwards with specific remarks to Registrar for Vice-Chancellor approval.",
      "Transfer of students from other universities to ANGRAU is strictly prohibited."
    ]
  },

  registrationAndAwardBook: {
    title: "Format-1: Registration & Award Book (Regulation 5.0)",
    desc: "Permanent official academic ledger maintained by the Faculty Advisor tracking student identification, semester registration, re-examinations, GPA/OGPA, advisory meetings log, and conduct/discipline records across all semesters."
  }
};

export const ugGuidelinesData = ugRegulationsData;

// ============================================================================
// 6. POSTGRADUATE (PG) RULES & REGULATIONS (ANGRAU 1980 / Amended upto 2016)
// Compiled by: Dr. R. Veeraraghavaiah, Dr. T. Srinivas, Dr. T. Venkata Sridhar
// ============================================================================
export const pgRegulationsData = {
  title: "Rules and Regulations: Post-Graduate Degree Programme",
  subtitle: "Official Statutory Regulations Governing Master's (M.Tech) & Doctoral (Ph.D) Degree Programmes",
  authority: "Acharya N.G. Ranga Agricultural University (ANGRAU), Lam, Guntur - 522 034",
  compiledBy: "Dr. R. Veeraraghavaiah, Dr. T. Srinivas, Dr. T. Venkata Sridhar",
  amendmentStatus: "Post Graduate Studies Regulations, 1980 (As amended upto July, 2016)",
  statuteReference: "Enacted in exercise of powers conferred under Section 40, read with Clause (d) of Sub-Section (2) of Section 22 of Andhra Pradesh Agricultural University Act, 1963.",

  definitions: [
    { term: "Academic Year", desc: "June to April ordinarily, consisting of two semesters. A uniform national academic calendar is strictly enforced with all PG courses commencing simultaneously on 1st August of every year (Academic Council Resoln. No. 2461)." },
    { term: "Credit Hour / Semester Credit", desc: "Each credit hour represents 1 hour lecture or 2 to 3 hours of laboratory or field practicals each week in a semester. Classes are proportionately increased for shortened terms in admission year." },
    { term: "Semester Duration", desc: "An academic term consisting of not less than 21 weeks, equivalent to 85 to 100 instructional days (except in the year of admission)." },
    { term: "GPA & OGPA Precision", desc: "Grade Point Average (GPA) is computed on a 10.00-point scale and corrected to one decimal place. Overall Grade Point Average (OGPA) reflects cumulative academic performance across all completed semesters and is corrected to two decimal places." },
    { term: "Admissions & Late Registration", desc: "No candidate shall be admitted after expiry of 15 working days from semester commencement. During 2nd and subsequent semesters, late registration with prescribed fee is permitted up to 10 working days, with attendance reckoned from day one." }
  ],

  advisorySystem: {
    title: "Advisor System & Advisory Committee Constitution (Regulation 6)",
    proposalsTimeline: "Submitted in triplicate to Dean of Post Graduate Studies within 6 weeks from commencement of 1st semester (PG Form 1).",
    programmeOfStudies: "Submitted by the end of the 1st semester (PG Form 2).",
    committeeComposition: [
      {
        level: "Master's Degree (M.Tech)",
        membersCount: "3 Members",
        composition: "Two (2) faculty members or accredited teachers from the Major Field (including Major Advisor as Chairperson) + One (1) member representing the Minor Field."
      },
      {
        level: "Doctoral Degree (Ph.D)",
        membersCount: "Minimum 4 Members",
        composition: "Two (2) from Major Field (including Major Advisor as Chairperson) + One (1) from Minor Field + One (1) from Supporting Departments (Academic Council Resoln. Nos. 2444 & 2461)."
      }
    ],
    accreditationRules: [
      "Professors, Deans, Directors, Principal Scientists, and Associate Professors with Ph.D who have guided at least 2 M.Sc/M.Tech students or completed 3 years of service after Ph.D are accredited to teach and guide M.Tech & Ph.D scholars.",
      "Assistant Professors with Ph.D degree or 5 years of teaching/research/extension experience after Master's degree are accredited to teach & guide Master's degree students.",
      "Advisement Cap: Normally, not more than 4 PG students (total of Master's and Ph.D combined) shall be guided by any teacher at any one time (students who completed research credits are excluded from this count)."
    ],
    changeInCommittee: "If Major Advisor is transferred within ANGRAU, he/she may continue to guide if feasible. If the Chairperson resigns or retires, guidance may continue for up to 3 months (extension beyond 3 months requires approval of the Vice-Chancellor). If an Advisory Committee member is away > 3 months or transferred, a substitute member is appointed immediately by Dean PGS."
  },

  creditRequirements: {
    title: "Minimum Statutory Credit Requirements (Regulation 8.2)",
    table: [
      { subject: "Major Subject", masters: "20 Credits", doctoral: "15 Credits", note: "Core parent engineering department in which student is admitted" },
      { subject: "Minor Subject", masters: "09 Credits", doctoral: "08 Credits", note: "Closely related engineering/allied discipline (1 or more for Master's; 1 for Ph.D)" },
      { subject: "Supporting Subject", masters: "05 Credits", doctoral: "05 Credits", note: "Relevant supporting sciences/mathematics essential for thesis research" },
      { subject: "Credit Seminar", masters: "01 Credit", doctoral: "02 Credits", note: "Master's: 1 in Major Field; Ph.D: 1 in Major Field + 1 in Minor Field" },
      { subject: "Research Work (Thesis)", masters: "20 Credits", doctoral: "45 Credits", note: "Original investigation and dissertation defense" },
      { subject: "Total Academic Credits", masters: "55 Credits", doctoral: "75 Credits", note: "Minimum prescribed graduation requirement" },
      { subject: "Compulsory Non-Credit Courses", masters: "06 Courses (PGS 501–506)", doctoral: "06 Courses (Exempt if completed in Master's)", note: "Evaluated on min 75% attendance + term paper as Satisfactory/Unsatisfactory" }
    ],
    semesterLoad: {
      max: "Maximum: 18 credits per semester (excluding non-credit compulsory courses; 15+1 for marginal adjustments).",
      min: "Minimum: 10 credits per semester (During first 2 semesters, students must register minimum 10 course credits excluding research).",
      finalSemester: "Students permitted to register < 10 credits during last semester if permissible credit load is satisfied."
    }
  },

  timeLimitsAndResidency: {
    title: "Minimum Residential Requirements & Maximum Time Limits (Regulation 8.6)",
    limits: [
      { programme: "Master's Degree (M.Tech)", minResidency: "4 Semesters", maxTime: "4 Years (from date of admission)" },
      { programme: "Doctoral Degree (Ph.D)", minResidency: "6 Semesters", maxTime: "6 Years (from date of admission)" }
    ],
    rules: [
      "Failure to complete graduation requirements within maximum time limit (4 years for M.Tech; 6 years for Ph.D) results in automatic cancellation of admission.",
      "Extension for Ph.D: Permitted up to 1 year (1 to 2 semesters) on full-time basis only if employer sanctions study leave; application must be submitted 3 months in advance in PG Form 14.",
      "Ph.D 3-Year Thesis Expiry: If Ph.D thesis is not submitted within 3 years after passing the Qualifying Examination, the candidate must appear for a fresh comprehensive examination."
    ]
  },

  discontinuationAndResumption: {
    title: "Temporary Discontinuation, Resumption & Employment (Regulations 8.7 & 8.8)",
    points: [
      "Discontinuation is permitted ONLY ONCE in the entire PG programme, and strictly after completing at least two (2) semesters of study. Discontinuation before completing 2 semesters results in cancellation of admission.",
      "Written application must be submitted to Associate Dean within 30 calendar days of discontinuation (late fee of ₹100/month up to 5 months on genuine medical grounds).",
      "Resumption of studies must occur within 4 semesters for Master's or within 6 semesters for Ph.D from semester of discontinuation (PG Form 12-A).",
      "For Ph.D scholars, if duration of break exceeds 4 semesters, the Advisory Committee must conduct a fresh comprehensive examination to decide deficiencies.",
      "Employment During Study (Clause 8.8): Permitted to discontinue and rejoin if employment opportunity arises; student must execute a bond with adequate sureties to refund all stipend/financial assistance received if failing to submit thesis within prescribed limit."
    ]
  },

  scholasticProbationAndPassing: {
    title: "Academic Status, Scholastic Probation & Dismissal (Regulation 13)",
    standards: [
      { metric: "Minimum Passing Standard", value: "GPA of 6.50 / 10.00 at end of 1st semester; OGPA of 6.50 / 10.00 during subsequent semesters." },
      { metric: "Scholastic Probation", value: "GPA/OGPA between 6.00 and 6.49 places the student on Scholastic Probation during the subsequent semester." },
      { metric: "Repeat Probation or Withdrawal", value: "If a student on Scholastic Probation again fails to secure OGPA 6.50, Dean PGS decides whether to allow probation for a 2nd time or withdraw student from University." },
      { metric: "Cancellation of Admission", value: "Failure to secure GPA of 6.50 at end of 1st semester or OGPA 6.00 in subsequent semesters results in automatic cancellation of admission." },
      { metric: "Improvement Re-examination", value: "PG students with GPA/OGPA < 6.50 may re-appear in courses with grade < 6.50 to elevate OGPA to 6.50 or above." }
    ]
  },

  qualifyingExamination: {
    title: "Qualifying (Comprehensive) Examination (Regulation 16)",
    eligibility: "Completion of all core courses (Master's) and 75% of approved coursework with minimum cumulative OGPA of 6.50.",
    format: [
      {
        level: "Master's Degree (M.Tech)",
        writtenDetails: "One (1) written paper of 3 hours duration covering core courses. Passing standard: 50% minimum marks.",
        oralDetails: "Oral qualifying exam covering core and elective courses conducted by Advisory Committee + External Examiner nominated by Dean PGS."
      },
      {
        level: "Doctoral Degree (Ph.D)",
        writtenDetails: "Two (2) written papers each of 3 hours duration (Paper I: Major Field; Paper II: Minor Fields). Passing standard: 70% minimum marks.",
        oralDetails: "Oral examination conducted by Advisory Committee + External Examiner nominated by Dean PGS."
      }
    ],
    attemptsRule: "Maximum of 3 attempts permitted. Re-examination cannot take place earlier than 3 months after previous test. A candidate failing for the third time shall not continue as a student in the University."
  },

  thesisRegulations: {
    title: "Thesis Submission, Adjudication & Mandatory Publications (Regulations 17 & 18)",
    synopsisTimeline: "Research synopsis (PG Form 3) submitted by end of 2nd semester (Master's) or 3rd semester (Ph.D). Mandatory time gap between synopsis and thesis submission is 1 semester for Master's and 2 semesters for Ph.D.",
    mandatoryPublications: [
      "Master's Degree: Must submit at least one (1) research paper for publication with proof from journal editor along with thesis submission.",
      "Doctoral Degree (Ph.D): Must submit at least two (2) research papers for publication with proof of submission from journal editor along with thesis submission."
    ],
    externalAdjudication: [
      {
        level: "Master's Thesis Evaluation",
        desc: "Evaluated by one (1) External Examiner outside the college (report required within 3 weeks). Final oral thesis viva-voce conducted by Advisory Committee + Head of Department."
      },
      {
        level: "Ph.D Dissertation Evaluation",
        desc: "Evaluated by two (2) External Examiners outside the University (selected from panel of 8 eminent scientists submitted in PG Form 13 two months prior). If both recommend acceptance, final oral defense is held with 1 External Examiner. If 1 examiner rejects, referred to a 3rd External Examiner."
      }
    ],
    revisionAndResubmission: "If major revision is recommended: Master's thesis resubmitted after 3 months (within 6 months); Ph.D thesis resubmitted after 6 months (within 6–12 months). Maximum 2 thesis submissions permitted; failure at second attempt permanently debars candidate from degree.",
    finalCopies: "Candidate must submit 3 hardbound copies (1 for Department, 2 + 2 CDs for University Library) along with Bound Copy Certificate (PG Form 9)."
  },

  degreeClassification: {
    title: "Eligibility for Degree Award & Class Divisions (Regulation 19)",
    divisions: [
      { division: "First Class with Distinction", ogpa: "8.50 and above / 10.00", desc: "Highest academic honor; Gold Medal & Merit Certificate eligibility" },
      { division: "First Class", ogpa: "8.00 to 8.49 / 10.00", desc: "Awarded degree with First Class division" },
      { division: "Second Class", ogpa: "6.50 to 7.99 / 10.00", desc: "Standard degree completion division" },
      { division: "Ineligible for Degree", ogpa: "Below 6.50 / 10.00", desc: "Cannot qualify for Master's or Doctoral degree award" }
    ]
  },

  publicationEthics: {
    title: "Guidelines to Prevent Unethical Practices in Research Publications (Regulation 24)",
    rules: [
      "Strict Authorship Hierarchy: For all research papers prepared on the basis of student research, authorship must strictly be in order of: 1. Student, 2. Major Advisor (Chairperson), 3. Co-Chairperson, 4. Members of Advisory Committee.",
      "Mandatory Attribution Footnote: Whenever thesis material is published, a footnote must state: 'Part of the thesis submitted for the Post Graduate degree of Acharya N.G. Ranga Agricultural University'.",
      "Departmental Routing: All research papers must be routed through Head of Department / Research Station with certification that due weightage is given to all contributors."
    ]
  },

  statutoryFormsSchedule: [
    {
      form: "PG Form 1",
      name: "Proposal for Constitution of the Advisory Committee",
      timeline: "Within 6 weeks from Commencement of the 1st Semester",
      copies: "Triplicate (to Dean of P.G. Studies)",
      workflow: "Academic Advisor (PG) → Head of Department → Associate Dean → Dean of P.G. Studies",
      purpose: "Statutory constitution of the student's advisory committee. M.Sc.: 2 from major field + 1 from minor field; Ph.D.: 2 from major + 1 minor + 1 supporting field. Maximum 4 students guided concurrently by any Chairperson."
    },
    {
      form: "PG Form 1-A",
      name: "Proposal for Change of the Advisory Committee",
      timeline: "Whenever change of Chairman/Member occurs",
      copies: "Triplicate (to Dean of P.G. Studies)",
      workflow: "Existing Chairperson/Member → Proposed Member → Head of Department → Associate Dean → Dean of P.G. Studies",
      purpose: "Proposal for change of Chairman or Member due to transfer, superannuation, or resignation within ANGRAU. Requires status of synopsis approval, willingness of proposed guide, and research progress record."
    },
    {
      form: "PG Form 2",
      name: "Proposed Programme of Studies for Post Graduate Students",
      timeline: "To be submitted to Dean PGS by end of the First Semester",
      copies: "5 Copies (Associate Dean, HoD, Chairperson, Student, Dean PGS)",
      workflow: "Student → Advisory Committee → Head of Department → Academic Advisor (PG) → Associate Dean → Dean PGS",
      purpose: "Formulation of comprehensive course work (Core, Non-core, Minor, Supporting, Compulsory Non-Credit, and Research credits). Maximum time limit for completion: M.Sc. 4 years, Ph.D. 6 years."
    },
    {
      form: "PG Form 2-A",
      name: "Proposal for Change in Programme of Course Work",
      timeline: "Temporary: within 2 weeks / withdrawal: 6 weeks; Permanent: addition by end of 2nd sem / deletion within 15 days of 3rd sem",
      copies: "Triplicate (got approved before registering courses)",
      workflow: "Student → Advisory Committee → Head of Department → Associate Dean / Dean PGS",
      purpose: "Statutory course changes. Temporary changes permitted by Associate Dean (within 2-6 weeks); permanent course additions/deletions require formal sanction of Dean of P.G. Studies."
    },
    {
      form: "PG Form 3",
      name: "Original / Revised Synopsis of Thesis / Dissertation Problem",
      timeline: "By end of 2nd Semester (M.Tech) / 3rd Semester (Ph.D)",
      copies: "Triplicate (to Dean of P.G. Studies)",
      workflow: "Student → Advisory Committee → University Head of Department → Head of Department → Associate Dean → Dean PGS",
      purpose: "Submission of research problem, objectives, brief resume of work, literature cited, and technical programme of work. Mandatory time gap between synopsis and thesis submission is 1 semester for M.Tech and 2 semesters for Ph.D. Includes plagiarism anti-duplication certificate."
    },
    {
      form: "PG Form 3-A",
      name: "Proposal for Change in Approved Synopsis / Title",
      timeline: "Prior to making changes in research execution",
      copies: "Triplicate (to Dean of P.G. Studies)",
      workflow: "Student → Advisory Committee → Head of Department → Associate Dean → Dean PGS",
      purpose: "Change in approved thesis title or technical programme. Accounts for research credits completed, weightage claimed, and research credits to be cancelled and re-registered."
    },
    {
      form: "PG Form 4",
      name: "Proposal for M.Sc. / Ph.D. Qualifying (Comprehensive Examination)",
      timeline: "To be completed before written examination in triplicate",
      copies: "Triplicate (in sealed cover to Dean PGS)",
      workflow: "Chairperson of Advisory Committee → Head of Department → Dean PGS",
      purpose: "Verification of candidate eligibility: completion of minimum 80% prescribed course work, passing all prescribed core courses, and securing required OGPA before conducting qualifying examinations."
    },
    {
      form: "PG Form 5",
      name: "Result of the Qualifying Examination (Written & Oral)",
      timeline: "Immediately after oral examination along with PG Form 4",
      copies: "Sealed Cover to Dean of P.G. Studies",
      workflow: "External Examiner + Advisory Committee + HoD (Co-opted) → Dean PGS",
      purpose: "Official statutory declaration of candidate performance (PASSED / NOT PASSED and SATISFACTORY / NOT SATISFACTORY in block letters) by examining committee and external examiner."
    },
    {
      form: "PG Form 6",
      name: "Proposal for Submission of Thesis",
      timeline: "Along with thesis submission in Department",
      copies: "Original with 2 passport photographs",
      workflow: "Student → Head of Department → Chairperson → Associate Dean → Dean PGS",
      purpose: "Comprehensive clearance: verification of course completion, OGPA, clearance of 'F' grades, convocation form, fee payment for transcript/provisional certificate, leave sanction copy, and anti-duplication certificate."
    },
    {
      form: "PG Form 7",
      name: "Report on P.G. Thesis and Final Viva-Voce Examination (CONFIDENTIAL)",
      timeline: "Immediately upon completion of final oral defense",
      copies: "Confidential official submission to Dean PGS",
      workflow: "External Examiner (Ph.D) + Advisory Committee + HoD → Chairperson → Dean PGS",
      purpose: "Final certification that thesis has been adjudicated, corrections pointed out by External Examiner incorporated, oral defense conducted, and candidate adjudged SUCCESSFUL."
    },
    {
      form: "PG Form 9",
      name: "Certificate Regarding Submission of Bound Copies of Thesis & CDs to Library",
      timeline: "After viva-voce corrections are completed",
      copies: "3 Bound Copies (1 HoD, 2 Library) + 2 CDs + 6 Copies of Abstracts",
      workflow: "Student → College Librarian → Chairperson → Head of Department → Dean PGS",
      purpose: "Mandatory library clearance prerequisite before official university results, transcripts, or provisional degree certificates are processed and released."
    },
    {
      form: "PG Form 10",
      name: "Form of Information in Respect of Ph.D. Students Before Submission of Thesis",
      timeline: "To be submitted to Dean PGS two months before thesis submission",
      copies: "Original with passport photo & semester-wise academic records",
      workflow: "Student → Chairperson → Head of Department → Associate Dean → Dean PGS",
      purpose: "Complete doctoral dossier verification including course credits, research credits, semester-wise OGPA, date of passing qualifying examination, and approved thesis title."
    },
    {
      form: "PG Form 11",
      name: "Proposal for Evaluation of Research Credits (Semester Progress Report)",
      timeline: "Before the last working day of each semester",
      copies: "Dual copies (1 retained in Department, 1 to Associate Dean for GPA report)",
      workflow: "Student → Advisory Committee → Head of Department → Associate Dean",
      purpose: "Evaluation of research credits registered during the semester (literature review, field trials, observations, laboratory analysis). Uncompleted credits are mandated to be re-registered."
    },
    {
      form: "PG Form 12",
      name: "Statutory University Memo for Temporary Discontinuation of Studies",
      timeline: "Upon application and approval",
      copies: "Official Office Memo issued by Associate Dean",
      workflow: "Associate Dean → Student (Cc: Chairperson, HoD, Dean PGS)",
      purpose: "Grants formal permission for temporary break in studies. Max break allowed: 4 semesters for M.Sc., 6 semesters for Ph.D. Over 4 semesters break in Ph.D. requires fresh comprehensive examination."
    },
    {
      form: "PG Form 12-A",
      name: "Request for Permission to Resume Studies (Re-admission)",
      timeline: "Well in advance of 4th sem (M.Sc.) / 6th sem (Ph.D.) of discontinuation",
      copies: "Triplicate (to Associate Dean)",
      workflow: "Student → Chairperson → Head of Department → Associate Dean → Dean PGS",
      purpose: "Re-admission application detailing credits completed, balance credits to register, expiration date of maximum allowed duration, and reasons for discontinuation."
    },
    {
      form: "PG Form 12-B",
      name: "Official Order Permitting Resumption of Studies",
      timeline: "Upon formal evaluation by Associate Dean",
      copies: "Official Endorsement Memo",
      workflow: "Associate Dean → Student (Cc: Chairperson, HoD, Dean PGS)",
      purpose: "Statutory order according re-admission with conditions: no stipend entitlement, leave evidence for in-service candidates, and mandatory completion within outer time limit."
    },
    {
      form: "PG Form 13",
      name: "Proforma for Sending Panel of 8 External Examiners for Ph.D. Thesis",
      timeline: "2 months before submission of Ph.D. thesis",
      copies: "Confidential submission to Dean of P.G. Studies",
      workflow: "Chairperson → Head of Department → Dean PGS",
      purpose: "Panel of 8 eminent scientists/professors representing reputed national/international institutions with contact addresses, phone numbers, and emails for doctoral thesis adjudication."
    },
    {
      form: "PG Form 14",
      name: "Proposal for Extension of Time for Submission of Ph.D. Thesis",
      timeline: "3 months before expiry of maximum time limit (6 years)",
      copies: "Triplicate along with late fee receipt",
      workflow: "Student → Major Advisor → Head of Department → Associate Dean → Dean PGS",
      purpose: "For scholars who completed coursework and research credits but require additional time (maximum 2 semesters extension) to finalize thesis on valid documented grounds."
    },
    {
      form: "PG Form 16",
      name: "Proposal for Re-Examination in Failed Course",
      timeline: "Within 25 days from commencement of semester",
      copies: "Original with re-examination fee receipt (Rs. 100/- per course)",
      workflow: "Student → Course In-charge → Head of Department → Associate Dean",
      purpose: "Registration for supplementary re-examination in failed courses. Mandatory attendance for internal quizzes and practical evaluations even if course is not currently offered."
    },
    {
      form: "PG Form 17",
      name: "Academic Progress Register of P.G. Students",
      timeline: "Permanent departmental register updated every semester",
      copies: "Departmental Master Ledger",
      workflow: "Maintained by Head of Department & PG Academic Advisor",
      purpose: "Comprehensive departmental ledger recording semester-wise course/research credits, OGPA, and dates of submission of all statutory PG Forms (1, 2, 3, 4, 5, 6, 7/8, 9)."
    },
    {
      form: "PG Form 18",
      name: "Registration-cum-Grade Card for P.G. Courses (Semester I / II)",
      timeline: "At the beginning of each semester on designated registration day",
      copies: "Official Card (Student, Advisor, HoD, Exam Cell)",
      workflow: "Student → Course In-charge → Chairperson → Head of Department → Academic Advisor",
      purpose: "Semester registration of courses and research credits (maximum credit load: 15+1 per semester, or 9 research credits for in-service candidates on duty). Computation of GPA and OGPA."
    },
    {
      form: "PG Form 18-A",
      name: "Registration Card / G.P.A. Report of P.G. Courses",
      timeline: "At semester registration alongside Form 18",
      copies: "Official Progress Record",
      workflow: "Student → Chairperson → Head of Department → Associate Dean",
      purpose: "Cumulative academic checkpoint verifying submission status of PG Forms 1, 2, 3, 4 & 5, research progress status (Satisfactory/Unsatisfactory), and scholastic probation warnings."
    },
    {
      form: "PG Form 19",
      name: "Annexure: Proforma for Introduction of New P.G. Programme",
      timeline: "Submitted when proposing new M.Sc./M.Tech/Ph.D. specialization",
      copies: "University Statutory Proposal",
      workflow: "Head of Department / Officer Proposing → Associate Dean → Academic Council → ANGRAU Board",
      purpose: "Institutional audit for new academic programmes: teaching faculty strength, laboratory facilities, budget estimates for 5 years, workload analysis, and syllabus framework."
    }
  ]
};

export const pgGuidelinesData = pgRegulationsData;

// ============================================================================
// 7. THESIS PRESENTATION GUIDELINES (ANGRAU 2019 Booklet)
// ============================================================================
export const thesisGuidelinesData = {
  title: "ANGRAU Guidelines for Thesis Presentation",
  documentSource: "Post Graduate Degree Programme Guidelines for Thesis Presentation (ANGRAU 2019)",
  issuedBy: "Dean of Post Graduate Studies, ANGRAU, Lam, Guntur",
  
  physicalSpecs: {
    paper: "Executive bond white paper of A4 size (210 x 297 mm).",
    margins: "Left side margin: 4 cm wide; Top, bottom, and right side margins: 2 cm wide.",
    font: "Times New Roman font. Body characters: ≥ 12 pt (subscripts, superscripts & essential tables ≥ 8 pt); Title Page Title: 20 pt bold; Chapter Heading ('Chapter I'): 14 pt bold; Chapter Titles (ABSTRACT, INTRODUCTION, etc.): 18 pt caps bold; Second-level headings: 18 pt caps bold; Side headings: 14 pt bold; Run-on headings: 12 pt bold.",
    spacing: "1.5 line spacing throughout typescript (except Abstract and footnotes/quotations in single line spacing).",
    pagination: "Preliminary pages numbered with lower-case Roman numerals (i, ii, iii...) at bottom centre. Text and appendices numbered consecutively with Indo-Arabic numerals at the bottom right corner (approx. 2 cm from right edge).",
    bindingColor: "Maroon Rexin Hard-Bound Binding with golden embossed letters for Agricultural Engineering & Technology (Green for Agriculture; Blue for Home/Community Science).",
    copiesRequired: "Hard-bound thesis submitted in triplicate (three copies — one each for Central Library, Campus Library, and Department Library) along with CDs in PDF format."
  },

  arrangementOfParts: [
    { seq: "1", part: "Title Page", desc: "Includes university emblem (2.5 cm diameter), title in 20 pt bold CAPS, 'By' author name (16 pt bold), degree (18 pt bold), chairperson (14 pt bold), department, college & year (Appendices C & D)." },
    { seq: "2", part: "Declaration", desc: "Author declaration specifying original research and prior published parts if any (Appendix-I for Master's, Appendix-J for Ph.D.)." },
    { seq: "3", part: "Certificates", desc: "Certificates of approval by Chairperson of Advisory Committee (Appendix-E) and Advisory Committee Members (Appendix-F / Appendix-G)." },
    { seq: "4", part: "Acknowledgements", desc: "Brief note for technical and financial (institutional only) assistance, not exceeding two pages; no nicknames, dedication statements, or paid services." },
    { seq: "5", part: "List of Contents", desc: "Chapter titles, literature cited, and appendices with starting page numbers in sequence (Appendix-H)." },
    { seq: "6", part: "List of Tables & Illustrations", desc: "Separate lists of tables and illustrations (photographs, maps, graphs, diagrams) giving exact captions and page numbers." },
    { seq: "7", part: "Abbreviations & Abstract", desc: "Key to abbreviations/acronyms followed by a condensed ~500-word Abstract in single line spacing." },
    { seq: "8", part: "Chapter I: Introduction", desc: "States lacunae, background, purpose, and investigation objectives clearly (without classifying them as general and specific objectives)." },
    { seq: "9", part: "Chapter II: Review of Literature", desc: "Critical appraisal of published / thesis literature cited using the Author-Year system (Section 5.5, Model in Appendix-L)." },
    { seq: "10", part: "Chapter III: Material and Methods", desc: "Techniques, statistical tools, agroeconomic/study-area descriptions, methodological modifications, and uniform crop names." },
    { seq: "11", part: "Chapter IV: Results and Discussion", desc: "Statistically analysed experimental data interpreted clearly establishing cause-effect relationships without duplicating table and figure data." },
    { seq: "12", part: "Chapter V: Summary and Conclusions", desc: "Brief summary of work carried out, logical conclusions from Results & Discussion, and lucid scope for future work (no dedication permitted)." },
    { seq: "13", part: "Literature Cited", desc: "Alphabetical list of all works referred in text/appendices; first line flush left with continuation lines indented at 5th letter space (Appendix-M). Index omitted." },
    { seq: "14", part: "Appendices", desc: "Supporting material (Appendix A, B, etc.) following Literature Cited; Ph.D. theses enclose one published research article from research work as an appendix." }
  ],

  citationExamples: {
    journalArticle: "Satyanarayana, T.V and Boonstra, J. 2007. Sub-Surface Drainage Pilot Areas Experiences in Three Irrigated Project Commands of Andhra Pradesh in India. Irrigation and Drainage. 56: 245-252.",
    book: "Agrawal, R.L. 1980. Seed Technology. Oxford & IBH Publishing Co. Pvt. Ltd., New Delhi. 165-176.",
    bulletinOrGovt: "Planning Commission, GOI, New Delhi. 2007. Report of the Working Group on Horticulture, Plantation Crops and Organic Farming for the XI Five-year Plan. 210-223."
  }
};

// ============================================================================
// 8. ANTI-PLAGIARISM REGULATIONS (ANGRAU Academic Council Res. No. 2920)
// ============================================================================
export const antiPlagiarismPolicyData = {
  title: "ANGRAU Anti-Plagiarism Regulations & Academic Integrity Policy",
  resolutionNo: "Resolution No. 2920 of the 101st Meeting of the Academic Council",
  regulatoryCompliance: "University Grants Commission (Promotion of Academic Integrity and Prevention of Plagiarism in Higher Educational Institutions) Regulations, 2018",
  effectiveDate: "Applies to synopsis proposals from I Semester of AY 2019–20 and final theses/dissertations/project reports submitted after 30th June, 2019.",
  
  similarityLimit: "Maximum Permissible Similarity Index: ≤ 10%",
  softwareUsed: "University-prescribed plagiarism detection software (verified at both synopsis and final submission stages; PDF report signed by Student, Major Advisor, and Head of Department).",

  permissibleExclusions: [
    "All quoted works with all necessary permission and/or attributions.",
    "All references, bibliography, table of contents, preface, definitions, and acknowledgments.",
    "All generic terms, laws, standard symbols, and standard equations.",
    "Common knowledge or coincidental matches up to 14 consecutive words (research work judged on original abstract, summary, hypothesis, observations, results, conclusion, and recommendations)."
  ],

  penaltyLevels: [
    {
      level: "Level 0",
      range: "Similarities up to 10%",
      label: "Permissible (No Penalty)",
      studentPenalty: "Permissible — no penalty. Eligible for submission with signed similarity report.",
      facultyPenalty: "Permissible — no penalty."
    },
    {
      level: "Level 1",
      range: "Similarities above 10% to 40%",
      label: "Level 1 Plagiarism",
      studentPenalty: "Student shall be asked to submit a revised script within a stipulated time period not exceeding 6 months.",
      facultyPenalty: "Shall be asked to withdraw manuscript."
    },
    {
      level: "Level 2",
      range: "Similarities above 40% to 60%",
      label: "Level 2 Plagiarism",
      studentPenalty: "Student shall be debarred from submitting a revised script within a stipulated time period of one year.",
      facultyPenalty: "Shall be asked to withdraw manuscript, denied a right to one annual increment, and shall not be allowed to supervise any new Master's, M.Phil., or Ph.D. student/scholar for a period of three years."
    },
    {
      level: "Level 3",
      range: "Similarities above 60%",
      label: "Level 3 Plagiarism",
      studentPenalty: "Student registration for that programme shall be cancelled.",
      facultyPenalty: "Shall be asked to withdraw manuscript, denied two successive annual increments, barred from supervision for 3 years; repeat Level 3 offense leads to disciplinary action including suspension/termination per service rules."
    }
  ],

  integrityCommittees: [
    {
      panel: "DAIP (Departmental Academic Integrity Panel)",
      composition: "Departmental academic integrity screening authority under ANGRAU Res. No. 2920.",
      mandate: "Receives plagiarism complaints with appropriate proof, investigates the matter at departmental level, and submits recommendations to the IAIP."
    },
    {
      panel: "IAIP (Institutional Academic Integrity Panel)",
      composition: "Institutional academic integrity authority constituted by the University under UGC 2018 / Res. No. 2920.",
      mandate: "Investigates plagiarism cases including suo motu and examiner findings, recommends statutory penalties, and handles complaints or abeyance recommendations for Head/University approval."
    }
  ]
};

