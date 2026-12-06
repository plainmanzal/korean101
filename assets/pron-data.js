/* KOR101 Pronunciation Lab — practice sets.
   ko: what to say · en: meaning · say: how it actually sounds (only when it differs from spelling)
   focus: short labels shown as tags · note: the one thing to pay attention to (English first) */
window.PRON_SETS = [
  {
    id: "l11", tab: "Lesson 1-1", title: "Lesson 1-1 phrases", ko: "1과 표현",
    intro: "Greetings and self-introductions from Lesson 1-1. Many of these are not pronounced the way they are spelled — check the “Sounds like” line before you record.",
    items: [
      { ko: "안녕하세요", en: "Hello", focus: ["받침 ㄴ", "받침 ㅇ"], note: "안 ends in “n” (as in “sun”); 녕 ends in “ng” (as in “sing”). Give every syllable the same length: 안-녕-하-세-요." },
      { ko: "안녕하십니까", en: "Hello (formal)", say: "안녕하심니까", focus: ["ㅂ → ㅁ"], note: "When ㅂ meets ㄴ, it turns into ㅁ: 십니까 sounds like [심니까]. Your lips close for “m”, not “p”." },
      { ko: "처음 뵙겠습니다", en: "Nice to meet you (first meeting)", say: "처음 뵙껟씀니다", focus: ["ㅓ", "습니다 → 씀니다"], note: "습니다 always sounds like [씀니다]. 처 uses ㅓ: open your mouth like the “u” in “cup” — not “cho”." },
      { ko: "반갑습니다", en: "Glad to meet you", say: "반갑씀니다", focus: ["습니다 → 씀니다"], note: "After the ㅂ in 갑, the ㅅ becomes tense (ㅆ), and ㅂ+ㄴ becomes ㅁ: [반갑씀니다]." },
      { ko: "저는 학생이에요", en: "I am a student", say: "저는 학쌩이에요", focus: ["받침 ㄱ", "ㅅ → ㅆ"], note: "학 ends in an unreleased “k”, and the next ㅅ gets tense: [학쌩]. Don't pop the “k” — just stop the air." },
      { ko: "저는 학생입니다", en: "I am a student (formal)", say: "저는 학쌩임니다", focus: ["입니다 → 임니다"], note: "입니다 is always said [임니다]: close your lips and hum “m”." },
      { ko: "선생님", en: "teacher", focus: ["받침 ㄴ", "받침 ㅇ", "받침 ㅁ"], note: "Three different nasal endings: 선 “n” (tongue tip up), 생 “ng” (back of tongue up), 님 “m” (lips closed)." },
      { ko: "일 학년이에요", en: "I'm a first-year", say: "일 항녀니에요", focus: ["ㄱ → ㅇ", "linking"], note: "학년 sounds like [항년]: ㄱ before ㄴ turns into “ng”. Then 년 + 이 links: [녀니]." },
      { ko: "이름이 뭐예요?", en: "What's your name?", say: "이르미 뭐예요", focus: ["linking"], note: "The ㅁ slides over to the next syllable: 이름이 → [이르미], like “an apple” sounding like “a napple”." },
      { ko: "감사합니다", en: "Thank you", say: "감사함니다", focus: ["ㅂ → ㅁ"], note: "합니다 → [함니다]. Many learners say “kam-sa-hap-ni-da”; Koreans say “kam-sa-ham-ni-da”." },
      { ko: "웰슬리 대학교", en: "Wellesley College", say: "웰슬리 대학꾜", focus: ["ㄹㄹ", "ㄱ → ㄲ"], note: "슬리: the ㄹ 받침 plus the next ㄹ make one long, clear “l” (like “tall lady”). 학교 sounds like [학꾜]." }
    ]
  },
  {
    id: "batchim", tab: "받침", title: "Final consonants (받침)", ko: "받침",
    intro: "Korean has only 7 final sounds. The big rule for English speakers: hold the final consonant but don't release it, and never add an “uh” after it.",
    items: [
      { ko: "한국", en: "Korea", focus: ["받침 ㄴ", "받침 ㄱ"], note: "End 국 like the “k” in “book” — stop the air at the back of your throat, but don't let it pop." },
      { ko: "가방", en: "bag", focus: ["받침 ㅇ"], note: "방 ends in “ng” as in “song”. No hard “g” at the end." },
      { ko: "사람", en: "person", focus: ["받침 ㅁ"], note: "람 ends with closed lips, like “m” in “drum”." },
      { ko: "김밥", en: "gimbap", focus: ["받침 ㅁ", "받침 ㅂ"], note: "밥 ends with lips closed, like the “p” in “top” — but no puff of air afterwards. Not “ba-puh”." },
      { ko: "다섯", en: "five", say: "다섣", focus: ["받침 ㅅ = t"], note: "A final ㅅ sounds like an unreleased “t” (like the “t” in “hot dog”), not an “s”." },
      { ko: "서울", en: "Seoul", focus: ["받침 ㄹ", "ㅓ"], note: "End 울 with an “l” as in “pool”, tongue tip touching behind your top teeth. 서 is “suh”, not “so”." },
      { ko: "연필", en: "pencil", focus: ["받침 ㄴ", "받침 ㄹ"], note: "연 “n”, 필 “l” (as in “feel”). ㅍ needs a strong puff of air." },
      { ko: "음식", en: "food", focus: ["받침 ㅁ", "받침 ㄱ"], note: "음 “m” with lips closed, 식 ends in an unreleased “k”." },
      { ko: "책상", en: "desk", say: "책쌍", focus: ["받침 ㄱ", "받침 ㅇ"], note: "책 ends in an unreleased “k”, so the next ㅅ gets tense: [책쌍]. 상 ends in “ng”." }
    ]
  },
  {
    id: "cons", tab: "Consonants", title: "Plain, aspirated and tense consonants", ko: "예사소리 · 거센소리 · 된소리",
    intro: "Korean has three kinds of consonants that English speakers often mix up. Hold your hand in front of your mouth: aspirated sounds (ㅋㅌㅍㅊ) give a big puff of air, tense sounds (ㄲㄸㅃㅉㅆ) give almost none. Short words are harder for the recognizer — say them clearly and try again if it mishears.",
    items: [
      { ko: "불", en: "fire", focus: ["ㅂ plain"], group: "ㅂ · ㅍ · ㅃ", note: "ㅂ: a relaxed “p”, like the “p” in “spin” — only a light breath." },
      { ko: "풀", en: "grass / glue", focus: ["ㅍ aspirated"], group: "ㅂ · ㅍ · ㅃ", note: "ㅍ: “p” in “pie” with a strong puff of air." },
      { ko: "뿔", en: "horn", focus: ["ㅃ tense"], group: "ㅂ · ㅍ · ㅃ", note: "ㅃ: press your lips together firmly, tighten your throat, no puff — a sharp “pp”." },
      { ko: "달", en: "moon", focus: ["ㄷ plain"], group: "ㄷ · ㅌ · ㄸ", note: "ㄷ: like the “t” in “stop” — relaxed, light breath." },
      { ko: "탈", en: "mask", focus: ["ㅌ aspirated"], group: "ㄷ · ㅌ · ㄸ", note: "ㅌ: “t” in “top” with a big puff of air." },
      { ko: "딸", en: "daughter", focus: ["ㄸ tense"], group: "ㄷ · ㅌ · ㄸ", note: "ㄸ: tense and sharp, no air — and say it on a slightly higher pitch." },
      { ko: "자다", en: "to sleep", focus: ["ㅈ plain"], group: "ㅈ · ㅊ · ㅉ", note: "ㅈ: a soft “j” as in “jam”, relaxed." },
      { ko: "차다", en: "to kick / to be cold", focus: ["ㅊ aspirated"], group: "ㅈ · ㅊ · ㅉ", note: "ㅊ: “ch” in “church” with a strong puff." },
      { ko: "짜다", en: "to be salty", focus: ["ㅉ tense"], group: "ㅈ · ㅊ · ㅉ", note: "ㅉ: tight, like the “tz” in “pizza”, no puff." },
      { ko: "사다", en: "to buy", focus: ["ㅅ plain"], group: "ㅅ · ㅆ", note: "ㅅ: a soft, breathy “s”, like a sigh." },
      { ko: "싸다", en: "to be cheap", focus: ["ㅆ tense"], group: "ㅅ · ㅆ", note: "ㅆ: a sharp, tight “s” with your tongue tense — like hissing “sss!”." }
    ]
  },
  {
    id: "vowels", tab: "Vowels", title: "Tricky vowels", ko: "모음",
    intro: "The hardest vowels for English speakers are ㅓ vs ㅗ and ㅡ vs ㅜ. Use a mirror: watch whether your lips are round or spread.",
    items: [
      { ko: "거기", en: "there", focus: ["ㅓ"], group: "ㅓ vs ㅗ", note: "ㅓ: open mouth, lips relaxed — like the “u” in “cup”." },
      { ko: "고기", en: "meat", focus: ["ㅗ"], group: "ㅓ vs ㅗ", note: "ㅗ: small round lips, like “oh” but without sliding into “w” at the end." },
      { ko: "어머니", en: "mother", focus: ["ㅓ"], note: "Both ㅓ's are “uh” with relaxed lips: uh-muh-ni." },
      { ko: "그림", en: "picture", focus: ["ㅡ"], group: "ㅡ vs ㅜ", note: "ㅡ: say “oo” as in “good” while smiling — lips spread flat, tongue pulled back." },
      { ko: "구름", en: "cloud", focus: ["ㅜ", "ㅡ"], group: "ㅡ vs ㅜ", note: "구 has round lips (“oo” as in “food”), 름 has flat lips (ㅡ)." },
      { ko: "우유", en: "milk", focus: ["ㅜ", "ㅠ"], note: "ㅜ “oo”, ㅠ “you”." },
      { ko: "여자", en: "woman", focus: ["ㅕ"], note: "ㅕ is “y” + ㅓ: like the “yu” in “young”, not “yo”." },
      { ko: "의사", en: "doctor", focus: ["ㅢ"], note: "ㅢ: slide quickly from ㅡ to ㅣ, “uh-ee”, with lips spread the whole time." },
      { ko: "회사원", en: "office worker", focus: ["ㅚ", "ㅝ"], note: "회 sounds like “hweh” (as in “wet”); 원 sounds like “won”." }
    ]
  },
  {
    id: "rules", tab: "Sound changes", title: "Sound changes", ko: "발음 규칙",
    intro: "Korean spelling shows the word; pronunciation follows rules. These come up in every lesson. Say the “Sounds like” version.",
    items: [
      { ko: "입니다", en: "is / am (formal)", say: "임니다", focus: ["nasalization"], note: "ㅂ before ㄴ or ㅁ → ㅁ. Lips close and you hum." },
      { ko: "합니다", en: "do (formal)", say: "함니다", focus: ["nasalization"], note: "Same rule: 합 → [함] before ㄴ." },
      { ko: "학년", en: "school year", say: "항년", focus: ["nasalization"], note: "ㄱ before ㄴ or ㅁ → ㅇ (“ng”)." },
      { ko: "음악", en: "music", say: "으막", focus: ["linking"], note: "A final consonant slides into a following ㅇ: 음악 → [으막]." },
      { ko: "한국어", en: "Korean (language)", say: "한구거", focus: ["linking"], note: "국 + 어 links: [한구거]." },
      { ko: "좋아요", en: "it's good", say: "조아요", focus: ["silent ㅎ"], note: "ㅎ disappears before a vowel: [조아요]." },
      { ko: "학교", en: "school", say: "학꾜", focus: ["tensing"], note: "After ㄱ, ㄷ, ㅂ 받침, the next plain consonant becomes tense: 교 → [꾜]." },
      { ko: "식당", en: "restaurant", say: "식땅", focus: ["tensing"], note: "Same rule: 당 → [땅]." }
    ]
  }
];
