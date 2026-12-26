// Workout Plan, 7-Day Diet Plan (from tracker.jpeg, no Lunch) & Alarm Data

const PROFILE_DATA = {
  weight: "70 kg",
  height: "171 cm",
  goal: "Stay Fit",
  gymTiming: "19:00 – 20:30",
  duration: "1 hour+",
  equipment: "Gym Machines",
  status: "In Progress"
};

const DAILY_TIMING = [
  { time: "07:00", time24: "07:00", title: "Wake up", icon: "☀️", tag: "Start Day" },
  { time: "08:10", time24: "08:10", title: "Breakfast", icon: "🍳", tag: "Morning Fuel" },
  { time: "11:00", time24: "11:00", title: "Snacks", icon: "🥜", tag: "Mid-Morning" },
  { time: "18:30", time24: "18:30", title: "Pre-Workout Black Coffee", icon: "☕", tag: "Pre-Workout" },
  { time: "19:00", time24: "19:00", title: "Gym starts (Warm-up 19:00–19:10)", icon: "🏋️", tag: "10 min" },
  { time: "19:10–20:10", time24: "19:10", title: "Weight training", icon: "💪", tag: "60 min" },
  { time: "20:10–20:30", time24: "20:10", title: "Cardio and cool-down", icon: "🚴", tag: "20 min" },
  { time: "20:50", time24: "20:50", title: "Dinner", icon: "🍽️", tag: "Recovery" },
  { time: "23:00", time24: "23:00", title: "Sleep", icon: "🌙", tag: "8 hrs Rest" }
];

const WORKOUT_DAYS = [
  {
    id: "monday",
    day: "MONDAY",
    focus: "CHEST + TRICEPS",
    accent: "#1d4ed8",
    accentBg: "#eff6ff",
    exercises: [
      { id: "mon-1", name: "Chest Press Machine", setsReps: "3 × 15", equipment: "Chest Press Machine", image: "assets/exercises/chest-press-machine.jpg", tip: "Keep shoulder blades retracted against the pad and press smoothly without locking elbows." },
      { id: "mon-2", name: "Incline Dumbbell Press", setsReps: "3 × 15", equipment: "Incline Bench + DB", image: "assets/exercises/incline-dumbbell-press.jpg", tip: "Set bench to 30–45°, lower dumbbells to upper chest with elbows at ~45°." },
      { id: "mon-3", name: "Pec Deck Fly", setsReps: "3 × 15", equipment: "Pec Deck Machine", image: "assets/exercises/pec-deck-fly.jpg", tip: "Maintain a slight bend in elbows and squeeze chest at the center." },
      { id: "mon-4", name: "Triceps Pushdown", setsReps: "3 × 15", equipment: "Cable Pulley Machine", image: "assets/exercises/triceps-pushdown.jpg", tip: "Keep elbows pinned to your sides and extend fully at the bottom." },
      { id: "mon-5", name: "Overhead Dumbbell Extension", setsReps: "3 × 15", equipment: "Dumbbell", image: "assets/exercises/overhead-dumbbell-extension.jpg", tip: "Keep upper arms close to your ears and lower dumbbell slowly behind head." }
    ]
  },
  {
    id: "tuesday",
    day: "TUESDAY",
    focus: "BACK + BICEPS",
    accent: "#168a24",
    accentBg: "#f0fdf4",
    exercises: [
      { id: "tue-1", name: "Lat Pulldown", setsReps: "3 × 15", equipment: "Lat Pulldown Machine", image: "assets/exercises/lat-pulldown.jpg", tip: "Pull the bar to upper chest while driving elbows down and squeezing lats." },
      { id: "tue-2", name: "Seated Cable Row", setsReps: "3 × 15", equipment: "Seated Row Machine", image: "assets/exercises/seated-cable-row.jpg", tip: "Keep torso upright, pull handle to waist, and squeeze shoulder blades together." },
      { id: "tue-3", name: "Chest Supported Row", setsReps: "3 × 15", equipment: "Chest Row Machine", image: "assets/exercises/chest-supported-row.jpg", tip: "Press chest firmly into pad to isolate mid-back without swinging." },
      { id: "tue-4", name: "Dumbbell Biceps Curl", setsReps: "3 × 15", equipment: "Dumbbells", image: "assets/exercises/dumbbell-biceps-curl.jpg", tip: "Avoid swinging torso; curl with control and supinate wrists." },
      { id: "tue-5", name: "Hammer Curl", setsReps: "3 × 15", equipment: "Dumbbells", image: "assets/exercises/hammer-curl.jpg", tip: "Use a neutral palms-facing-in grip to target brachialis and forearms." }
    ]
  },
  {
    id: "wednesday",
    day: "WEDNESDAY",
    focus: "LEGS",
    accent: "#ea580c",
    accentBg: "#fff7ed",
    exercises: [
      { id: "wed-1", name: "Leg Press", setsReps: "3 × 15", equipment: "45° Leg Press Machine", image: "assets/exercises/leg-press.jpg", tip: "Keep feet shoulder-width apart, lower knees to 90°, never lock knees at top." },
      { id: "wed-2", name: "Seated Leg Curl", setsReps: "3 × 15", equipment: "Leg Curl Machine", image: "assets/exercises/seated-leg-curl.jpg", tip: "Control the return phase to maximize hamstring engagement." },
      { id: "wed-3", name: "Leg Extension", setsReps: "3 × 15", equipment: "Leg Extension Machine", image: "assets/exercises/leg-extension.jpg", tip: "Pause briefly at full extension and lower smoothly." },
      { id: "wed-4", name: "Calf Raise Machine", setsReps: "3 × 15", equipment: "Calf Raise Machine", image: "assets/exercises/calf-raise-machine.jpg", tip: "Full stretch at the bottom, full squeeze at the top for every rep." },
      { id: "wed-5", name: "Assisted Pull-Up Machine", setsReps: "3 × 15", equipment: "Assisted Pull-Up Machine", image: "assets/exercises/assisted-pull-up.jpg", tip: "Kneel on the pad with controlled counterbalance, pull chest toward the handles, and lower slowly." }
    ]
  },
  {
    id: "thursday",
    day: "THURSDAY",
    focus: "SHOULDERS + ABS",
    accent: "#7e22ce",
    accentBg: "#faf5ff",
    exercises: [
      { id: "thu-1", name: "Shoulder Press Machine", setsReps: "3 × 15", equipment: "Shoulder Press Machine", image: "assets/exercises/shoulder-press-machine.jpg", tip: "Keep lower back supported and press straight overhead smoothly." },
      { id: "thu-2", name: "Dumbbell Lateral Raise", setsReps: "3 × 15", equipment: "Dumbbells", image: "assets/exercises/dumbbell-lateral-raise.jpg", tip: "Raise dumbbells to shoulder height with a slight bend in elbows." },
      { id: "thu-3", name: "Reverse Pec Deck", setsReps: "3 × 15", equipment: "Reverse Pec Deck Machine", image: "assets/exercises/reverse-pec-deck.jpg", tip: "Lead with elbows to target rear delts; avoid shrugging traps." },
      { id: "thu-4", name: "Ab Crunch Machine", setsReps: "3 × 15", equipment: "Ab Crunch Machine", image: "assets/exercises/ab-crunch-machine.jpg", tip: "Exhale as you crunch forward using your abs, not momentum." },
      { id: "thu-5", name: "Plank", setsReps: "2 × 30 seconds", equipment: "Exercise Mat", image: "assets/exercises/plank.jpg", tip: "Keep body in a straight line from head to heels, brace core tight." }
    ]
  },
  {
    id: "friday",
    day: "FRIDAY",
    focus: "UPPER BODY",
    accent: "#0d9488",
    accentBg: "#f0fdfa",
    exercises: [
      { id: "fri-1", name: "Incline Chest Press", setsReps: "3 × 15", equipment: "Incline Chest Machine", image: "assets/exercises/incline-chest-press.jpg", tip: "Focus on upper chest contraction with controlled eccentric lowering." },
      { id: "fri-2", name: "Lat Pulldown", setsReps: "3 × 15", equipment: "Lat Pulldown Machine", image: "assets/exercises/lat-pulldown.jpg", tip: "Wide grip, chest proud, pull bar smoothly to upper chest." },
      { id: "fri-3", name: "Seated Row", setsReps: "3 × 15", equipment: "Seated Row Machine", image: "assets/exercises/seated-cable-row.jpg", tip: "Squeeze shoulder blades back and keep core braced." },
      { id: "fri-4", name: "Dumbbell Biceps Curl", setsReps: "3 × 15", equipment: "Dumbbells", image: "assets/exercises/dumbbell-biceps-curl.jpg", tip: "Controlled tempo up and down, no swinging." },
      { id: "fri-5", name: "Triceps Pushdown", setsReps: "3 × 15", equipment: "Cable Pulley Machine", image: "assets/exercises/triceps-pushdown.jpg", tip: "Lock elbows at your sides and squeeze triceps at full extension." }
    ]
  },
  {
    id: "saturday",
    day: "SATURDAY",
    focus: "LIGHT FULL BODY + CARDIO",
    accent: "#be185d",
    accentBg: "#fdf2f8",
    exercises: [
      { id: "sat-1", name: "Goblet Squat", setsReps: "3 × 15", equipment: "Dumbbell", image: "assets/exercises/goblet-squat.jpg", tip: "Hold dumbbell vertically at chest, keep chest up and knees tracking over toes." },
      { id: "sat-2", name: "Dumbbell Romanian Deadlift", setsReps: "3 × 15", equipment: "Dumbbell", image: "assets/exercises/dumbbell-rdl.jpg", tip: "Hinge at hips with flat back and slight knee bend; feel hamstring stretch." },
      { id: "sat-3", name: "Dumbbell Lunges", setsReps: "3 × 15 each leg", equipment: "Dumbbell", image: "assets/exercises/dumbbell-lunges.jpg", tip: "Step forward with torso upright, lower back knee toward the floor, and push back through front heel." },
      { id: "sat-4", name: "Cycling", setsReps: "10 minutes", equipment: "Cardio Bike", image: "assets/exercises/cycling.jpg", tip: "Maintain steady moderate pace (RPM 70–85) for cardiovascular endurance." },
      { id: "sat-5", name: "Treadmill Walking", setsReps: "10 minutes", equipment: "Treadmill", image: "assets/exercises/treadmill-walking.jpg", tip: "Brisk incline walk to cool down and boost daily calorie burn." }
    ]
  },
  {
    id: "sunday",
    day: "SUNDAY",
    focus: "REST DAY",
    accent: "#475569",
    accentBg: "#f8fafc",
    isRestDay: true,
    exercises: [
      { id: "sun-1", name: "Light walking", setsReps: "20–30 min", equipment: "Active Recovery", image: "assets/exercises/treadmill-walking.jpg", tip: "Gentle outdoor or indoor walk to promote blood flow and recovery." },
      { id: "sun-2", name: "Stretching", setsReps: "15 min", equipment: "Mobility", image: "assets/exercises/rest-recovery.jpg", tip: "Focus on chest, hamstrings, hips, and shoulders to improve flexibility." },
      { id: "sun-3", name: "Recovery", setsReps: "Full Day", equipment: "Rest", image: "assets/exercises/recovery.jpg", tip: "Prioritize 7–8 hours of quality sleep, hydration, and balanced nutrition." }
    ]
  }
];

// Exact 7-Day Diet Plan from tracker.jpeg (No Lunch)
const WEEKLY_DIET_PLAN = [
  {
    id: "monday",
    day: "Monday",
    breakfast: "Pohe + Sprouts",
    snacks: "Chana (1 bowl)",
    preWorkout: "Black Coffee",
    dinner: "Chapati + Veg + Dal",
    proteinSource: "Dal (Protein)"
  },
  {
    id: "tuesday",
    day: "Tuesday",
    breakfast: "Uttappa + Sambar",
    snacks: "Matki (1 bowl)",
    preWorkout: "Black Coffee",
    dinner: "Chapati + Veg + Matki",
    proteinSource: "Matki (Protein)"
  },
  {
    id: "wednesday",
    day: "Wednesday",
    breakfast: "Pasta / Noodles + Upma",
    snacks: "Boiled Egg (1–2)",
    preWorkout: "Black Coffee",
    dinner: "2 Eggs Curry + Chapati",
    proteinSource: "Egg (High Protein)"
  },
  {
    id: "thursday",
    day: "Thursday",
    breakfast: "Sabudana Khichdi + Rice",
    snacks: "Chana (1 bowl)",
    preWorkout: "Black Coffee",
    dinner: "Chapati + Veg + Dal",
    proteinSource: "Dal (Protein)"
  },
  {
    id: "friday",
    day: "Friday",
    breakfast: "Dosa + Sambar",
    snacks: "Matki (1 bowl)",
    preWorkout: "Black Coffee",
    dinner: "Chapati + Veg + Chana",
    proteinSource: "Chana (Protein)"
  },
  {
    id: "saturday",
    day: "Saturday",
    breakfast: "Methi Paratha",
    snacks: "Boiled Egg (1–2)",
    preWorkout: "Black Coffee",
    dinner: "Chapati + Veg + Dal",
    proteinSource: "Dal (Protein)"
  },
  {
    id: "sunday",
    day: "Sunday",
    breakfast: "Idli + Chutney",
    snacks: "Chana (1 bowl)",
    preWorkout: "Black Coffee",
    dinner: "2 Eggs Curry + Chapati",
    proteinSource: "Egg (High Protein)"
  }
];

const FITNESS_TIPS = [
  { title: "Warm Up", desc: "Spend 5–10 minutes (19:00–19:10) on light cardio and dynamic mobility before lifting.", icon: "🔥" },
  { title: "Correct Form", desc: "Use controlled reps and full range of motion. Quality form prevents injury and builds strength.", icon: "🎯" },
  { title: "60–90 Seconds Rest", desc: "Rest 60–90 seconds between sets to recover energy for consistent strength output.", icon: "⏱️" },
  { title: "Proper Hydration", desc: "Drink water consistently throughout the day and sip during your 1 hour+ workout.", icon: "💧" },
  { title: "Recovery", desc: "Eat your post-workout dinner (20:50), sleep 7–8 hours, and honor Sunday Rest Day.", icon: "🛌" }
];

const DEFAULT_ALARMS = [
  { id: "alm-0", time: "07:00", label: "Wake up (07:00)", category: "Recovery", enabled: true },
  { id: "alm-1", time: "08:10", label: "Breakfast (08:10)", category: "Diet", enabled: true },
  { id: "alm-2", time: "11:00", label: "Morning Snacks (11:00)", category: "Diet", enabled: true },
  { id: "alm-3", time: "18:30", label: "Pre-Workout Black Coffee (18:30)", category: "Diet", enabled: true },
  { id: "alm-4", time: "19:00", label: "Gym starts – Warm-up (19:00–19:10)", category: "Gym", enabled: true },
  { id: "alm-5", time: "19:10", label: "Weight training starts (19:10–20:10)", category: "Gym", enabled: true },
  { id: "alm-6", time: "20:10", label: "Cardio and cool-down (20:10–20:30)", category: "Gym", enabled: true },
  { id: "alm-7", time: "20:50", label: "Post-workout Dinner (20:50)", category: "Diet", enabled: true },
  { id: "alm-8", time: "23:00", label: "Sleep (23:00)", category: "Recovery", enabled: true }
];
