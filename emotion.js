// 독립적인 규칙 기반 한국어/영어 분위기 분류기. 외부 API 없음.
(function (root) {
  const themes = {
    calm: { label: "평온", rgb: "122,199,182", words: ["평온","편안","산책","따뜻","잔잔","휴식","calm","peaceful","relax"] },
    romance: { label: "설렘", rgb: "247,127,177", words: ["좋아해","사랑해","설레","두근","고백","입맞춤","수줍","사랑","love","blush","kiss","heart flutter","crush"] },
    sadness: { label: "슬픔", rgb: "100,164,255", words: ["눈물","울먹","울었","울고","슬프","슬픔","이별","떠나","그리워","미안","tears","crying","sad","goodbye","miss you"] },
    anger: { label: "분노", rgb: "255,94,73", words: ["화가","분노","화났","혐오","배신","소리쳤","용서 못","짜증","angry","furious","betray","rage"] },
    tension: { label: "긴장", rgb: "163,132,255", words: ["긴장","공포","두려","무서","위험","비명","숨죽","발소리","불길","fear","danger","scream","terrified","footsteps","suspense"] }
  };
  function classify(text) {
    const input = String(text || "").normalize("NFKC").toLowerCase();
    const scores = Object.entries(themes).map(([id, theme]) => {
      let score = 0;
      for (const word of theme.words) {
        const matches = [...input.matchAll(new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gu"))];
        for (const match of matches.slice(0, 2)) {
          const before = input.slice(Math.max(0, match.index - 14), match.index);
          const after = input.slice(match.index + word.length, match.index + word.length + 8);
          if (/(?:not|never|안|못)\s*$/.test(before) || /^(?:하지 않|지 않|하지 않았|지 않았)/.test(after)) continue;
          score += word.length >= 3 ? 2 : 1;
        }
      }
      return {id, score};
    }).sort((a,b)=>b.score-a.score);
    return scores[0].score && scores[0].score > scores[1].score ? scores[0].id : "calm";
  }
  const api = {themes, classify};
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.CinemaEmotion = api;
})(typeof globalThis === "undefined" ? this : globalThis);
