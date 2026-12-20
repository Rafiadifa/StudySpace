const starts=[24,52,70,90,108,126,144,166,186,206]
const courseMap=[
['한글 배우기','Group vowels by position, then compare plain, aspirated and tense initials. Finish with compound vowels and final consonants. A final consonant sits below the rest of the block, even when the vowel is vertical.',
'Read three signs on the last page of the chapter. Circle each final consonant.','ㄱ + ㅏ + ㅇ','강','가','카','The last ㅇ closes the syllable. It adds an ng sound.',
'야=ya|여=yeo|요=yo|유=yu|애=ae|에=e|와=wa|워=wo|외=oe|ㅟ=wi|왜=wae|의=ui'],
['안녕하세요?','For formal introductions, use 입니다 for a statement and 입니까? for a question. Negate with 이/가 아닙니다. Compare 학생입니다 with 학생이 아닙니다. Try the same identity as a statement and a question, listening for the change in pitch.',
'At arrivals, check a visitor’s nationality and occupation before introducing yourself formally.','저는 의사___ 아닙니다.','가','이','를','의사 ends in a vowel. The negative copula takes 이 or 가.',
'독일=Germany|미국=United States|영국=United Kingdom|일본=Japan|중국=China|프랑스=France|호주=Australia|가수=singer|군인=soldier|기자=reporter|요리사=cook|의사=doctor|회사원=office worker'],
['이거는 뭐예요?','Ask about availability with 이/가 있어요? Use 없어요 for absence. Connect items with 하고 or 과/와. Say 책과 노트 or 노트와 책. End an order with 주세요.',
'Pack a pencil case. Ask a shopkeeper for two items and explain which item is missing.','연필___ 지우개 주세요. Use the formal pair 과/와.','과','와','가','연필 ends in ㄹ. Use 과 after a consonant.',
'공책=exercise book|지우개=eraser|볼펜=ballpoint pen|사전=dictionary|의자=chair|냉장고=refrigerator|책상=desk|시계=clock or watch|모자=hat|신문=newspaper|자=ruler|휴대폰=mobile phone'],
['한국어를 공부해요','Choose 아요 after ㅏ or ㅗ, otherwise 어요, with 하다 → 해요. Negate a simple verb by placing 안 before it. Compare 안 가요 with 공부 안 해요. In 책을, link the final ㄱ into the next vowel and say [채글].',
'Text a classmate about two activities today. Say where each happens and one thing you will skip.','오늘은 운동을 ___ 해요. I am not exercising today.','안','에','을','The negative adverb precedes 해요.',
'숙제를 하다=do homework|운동하다=exercise|일하다=work|자다=sleep|옷을 사다=buy clothes|태권도를 배우다=learn taekwondo|극장=theatre|백화점=department store|시장=market|집=home|회사=company|밥을 먹다=have a meal'],
['어디에 있어요?','Identify a place with 여기가 은행이에요. Describe a destination with 에 가요 or 에 와요. Compare 은행에 가요 (movement) with 은행에 있어요 (presence). In 학교, the second ㄱ sounds tense.',
'Draw a small map with a bank, pharmacy and post office. Give a location and then a destination.','공항___ 가요. I am going to the airport.','에','에서','을','The airport is the destination.',
'가게=shop|공항=airport|대사관=embassy|미용실=hair salon|병원=hospital|약국=pharmacy|우체국=post office|은행=bank|밑=underneath|아래=below|위=above|밖=outside'],
['주말에 친구를 만났어요','Read calendar dates with Sino-Korean numbers. June and October shorten to 유월 and 시월. Attach 에 to a weekday. Join actions with 고 and put the past ending on the final verb, as in 밥을 먹고 공부했어요.',
'Check a friend’s availability for an exam review. Then write a weekend diary using two linked actions.','친구를 만나___ 점심을 먹었어요. Join the actions with “and”.','고','에','를','Attach 고 to the stem 만나 before the next action.',
'월요일=Monday|화요일=Tuesday|수요일=Wednesday|목요일=Thursday|금요일=Friday|일=one or day|이 (2)=two (Sino)|사=four (Sino)|육=six (Sino)|칠=seven (Sino)|팔=eight (Sino)|구=nine (Sino)|십=ten (Sino)|시험=exam'],
['얼마예요?','Use -(으)세요 to make a polite request. Try 앉으세요 or 보세요. Count bowls with 그릇. Mark a price with 이에요/예요 and add 도 for “also”. Compare 김밥도 주세요 with 김밥은 얼마예요?',
'Make a three-item menu with prices. Ask for two bowls of a dish and one extra item.','비빔밥 두 ___ 주세요. Ask for two bowls.','그릇','잔','원','그릇 counts bowls. 잔 counts drinks.',
'김밥=gimbap|김치찌개=kimchi stew|냉면=cold noodles|라면=instant noodles|불고기=marinated beef|비빔밥=mixed rice dish|귤=mandarin|딸기=strawberry|사과=apple|수박=watermelon|그릇=bowl counter|백=hundred|만=ten thousand|하나=one (native)|둘=two (native)|셋=three (native)|넷=four (native)|다섯=five (native)'],
['날씨가 어떻습니까?','Give a formal report with -ㅂ니다 after a vowel and -습니다 after most consonants. Ask with -ㅂ니까/습니까. Combine descriptions with -지만 for contrast or -고 for addition. Compare 춥습니다 with 추워요.',
'Give a short weather report for your hometown and say what a visitor should pack for Seoul.','서울은 춥___ 제 고향은 따뜻해요. Mark a contrast.','지만','고','에','The two places have contrasting weather.',
'눈이 오다=to snow|흐리다=cloudy|계절=season|가볍다=light in weight|무겁다=heavy|쉽다=easy|어렵다=difficult|맵다=spicy|고향=hometown|여행=trip'],
['영화 볼까요?','Use -(으)ㄹ까요 for suggestions. In 걷다 (walk), ㄷ changes to ㄹ before a vowel, giving 걸을까요? Put 이, 그 or 저 before a noun to point out a particular item, as in 이 영화. Express a fresh impression with -네요, as in 좋네요!',
'Write a short notice looking for a cycling partner. Ask what sport they prefer and suggest a meeting.','같이 ___? Suggest walking together.','걸을까요','걷을까요','걸까요','The irregular stem becomes 걸 before 을까요.',
'게임을 하다=play a game|기타를 치다=play guitar|농구를 하다=play basketball|스키를 타다=ski|자전거를 타다=ride a bicycle|축구를 하다=play football|테니스를 치다=play tennis|피아노를 치다=play piano|낮잠을 자다=take a nap|등산을 하다=go hiking|산책을 하다=take a walk|여행을 하다=travel']
]
courseMap.forEach((row,i)=>{ units[i][2]+='|'+row[8] })

function textbook(i){
 const [title,grammar,task,q,answer,b,c,why]=courseMap[i]
 const link=(n,name)=>location.protocol==='file:'||['localhost','127.0.0.1'].includes(location.hostname)
 ?`<a target="_blank" rel="noopener" href="../../../materials/korean/SNU-Korean-1A.pdf#page=${n+1}">${name} ↗</a>`
 :name+' · p. '+n
 return `<div class="tint"><span class="label">Student’s Book 1A · ${i?i+'과':'Hangul'}</span>
 <h3 lang="ko">${title}</h3>${link(starts[i],'Book pp. '+starts[i]+'–'+(starts[i+1]-1))} · PDF page ${starts[i]+1}<p><a href="reader.html?page=${starts[i]}">Study this chapter in the workbook →</a></p>
 <details><summary>Book resources</summary><p>Use the English edition on your device. PDF numbers include the cover.</p>
 ${[[206,'Activities'],[223,'Grammar'],[244,'Culture'],[249,'Listening scripts'],[252,'Answer key'],[253,'Glossary']].map(([n,t])=>link(n,t)).join(' · ')}</details></div>
 <div id="official"></div><p>${units[i][1]}</p><p>${grammar}</p>
 <details><summary>Try a textbook skill</summary><p>${q}</p><div class="row">${shuffle([answer,b,c]).map(s=>btn(s,'markSkill(this)')).join('')}</div><output id="skill"></output>${fold('Explanation',why)}</details>
 <details><summary>Campus assignment</summary><p>${task}</p>${note('assignment'+i)}</details>`
}
function markSkill(b){
 const row=courseMap[state.unit]
 $('skill').textContent=b.textContent===row[4]?'Correct. '+row[7]:'Try another choice or open the explanation.'
}

