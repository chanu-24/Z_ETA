const assert=require("node:assert/strict");
const {classify}=require("../emotion.js");
const cases=[
["사실 너를 좋아해. 너무 설레.","romance"],["눈물이 흘러. 슬프다.","sadness"],
["화가 나서 소리쳤다.","anger"],["숨죽이고 발소리를 들었다.","tension"],
["따뜻한 햇살 아래 평온한 산책.","calm"],["오늘 몇 시야?","calm"],
["I love you and blush.","romance"],["There was danger and fear.","tension"],
["사랑하지 않았어.","calm"],["","calm"],["사랑 배신","calm"]
];
for(const [line,expected] of cases)assert.equal(classify(line),expected,line);
console.log(cases.length+" classification tests passed");
