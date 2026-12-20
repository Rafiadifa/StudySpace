const passages=[
['Reading','Designing for shade','In March, researchers counted visitors to two campus courtyards at midday. The eastern courtyard had 40 seats and the western one 60. In May, movable screens were installed in the east. June counts there were 30 percent higher than in March, while western counts were unchanged. The researchers cautioned that a new café had also opened beside the eastern entrance. No individual visitor was tracked.',
['The courtyard with fewer seats received the screens.','True','The east had 40 seats compared with 60 in the west.'],
['The western courtyard saw a fall in visitor numbers.','False','Its counts were unchanged.'],
['Most June visitors came specifically for the café.','Not given','The café offers another explanation, but no motives are reported.']],
['Reading','Language exchanges','A university paired incoming students with local volunteers. Each pair agreed to meet weekly for ten weeks, alternating languages halfway through each meeting. Eighty pairs registered. Of the 52 pairs that returned a joint questionnaire, 44 said they had met at least eight times. The organisers decided to keep the meeting format but shorten the questionnaire for the next intake.',
['Every registered pair submitted feedback.','False','Only 52 of the 80 pairs responded.'],
['Most respondents met at least eight times.','True','44 out of 52 responding pairs did so.'],
['The questionnaire was shortened because students complained.','Not given','A change is described without any reason.']],
['Listening','A changed booking','Hi, this is Mina from the workshop. We were going to meet in studio twelve, but the projector is broken. We have room fifteen instead. Come at a quarter past nine to set up. The presentation starts at half past nine. Bring your model. We already have the drawings.',
['Which room will be used? Enter a number.','15','Twelve was the original booking.'],
['When should you arrive? Use H:MM.','9:15','A quarter past nine is fifteen minutes before the presentation.'],
['What should you bring? One word.','model','The drawings are already there.']],
['Listening','Orientation','The morning campus walk is free. The museum visit usually costs twelve thousand won, but exchange students pay just eight thousand. Please meet at the library, rather than the gate shown on the poster. If it rains, the walk will be replaced by a film. The museum visit will go ahead either way.',
['Museum fee for an exchange student in won, digits only.','8000','Listen for the discounted price.'],
['Meeting point, one word.','library','The poster is out of date.'],
['What replaces the walk in wet weather? One word.','film','The museum visit is unchanged.']]
]
let passage=0
function maintenance(){
 let [type,title,text,...qs]=passages[passage]
 return `<section><span class="label">Maintenance · short practice</span><select aria-label="Practice set" onchange="passage=+this.value;render()">${choices(passages.map(p=>p[0]+' · '+p[1]),passage)}</select><br><br><h2>${title}</h2>
 ${type==='Reading'?'<p>'+text+'</p><small>Choose Not given when the passage neither confirms nor contradicts the statement.</small>':sound(text)+fold('Transcript',text)}</section>
 ${qs.map(([q,a,why],i)=>`<section><h3>${i+1}. ${q}</h3>
 ${type==='Reading'?'<select aria-label="Response" id="q'+i+'"><option value="">Choose…</option><option>True</option><option>False</option><option>Not given</option></select>':'<input aria-label="Response" id="q'+i+'">'}
 ${btn('Check','markPassage('+i+')','primary')}<output id="out${i}"></output>${fold('Explain answer',a+' · '+why)}</section>`).join('')}`
}
function markPassage(i){
 let answer=$('q'+i).value.trim().toLowerCase().replace(/^0(?=9:)/,'')
 $('out'+i).textContent=answer===passages[passage][i+3][1].toLowerCase()?'Correct.':'Try again or check the explanation.'
}
