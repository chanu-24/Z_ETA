const samples={"평온":"따뜻한 햇살 아래 평온한 산책을 이어갔다.","설렘":"사실 너를 좋아해. 생각할수록 두근거려.","슬픔":"눈물이 흘렀다. 너와의 이별이 너무 슬프다.","분노":"배신이라니! 화가 나서 소리쳤다.","긴장":"숨죽인 채 다가오는 발소리를 들었다. 불길한 느낌이었다."};
const target=document.getElementById("message-demo");
for(const [name,line] of Object.entries(samples)){
  const b=document.createElement("button");b.textContent=name;b.onclick=()=>target.textContent=line;document.getElementById("samples").append(b);
}
document.getElementById("send").onclick=()=>{const text=document.getElementById("input").value.trim();if(text)target.textContent=text};
