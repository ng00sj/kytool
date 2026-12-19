const inputEle = document.getElementById("inputWord");
const outputEle = document.getElementById("resultBox");
const eleModeSelect = document.getElementById('modeSelect');
const eleSlider = document.getElementById('wideSlider');
const eleExampleCheckbox = document.getElementById('exampleCheckbox');
const converter = OpenCC.Converter({ from: 'tw', to: 't' }); //cn,hk

let csvMapDict=new Map();
const csvMapUrl = "data/廣韻_opencc_map.csv"//'https://raw.githubusercontent.com/ng00sj/kygame/main/data/音韻地位_一對多.csv';
fetch(csvMapUrl)
.then(response => response.text())
.then(csvText => {
    const rows = csvText.trim().split('\n');
    rows.forEach((row)=>{
        const split = row.split(',');
        csvMapDict.set(split[0], split[1].split('|'));
    });
});

let csvSjengDict=new Map();
const csvSjengUrl = "data/聲母拼音.csv"
fetch(csvSjengUrl)
.then(response => response.text())
.then(csvText => {
    const rows = csvText.trim().split('\n');
    rows.forEach((row)=>{
        const split = row.split(',');
        csvSjengDict.set(split[0].trim(), split[1].trim());
    });
});

let csvYunDict=new Map();
const csvYunUrl = "data/韻母拼音.csv"
fetch(csvYunUrl)
.then(response => response.text())
.then(csvText => {
    const rows = csvText.trim().split('\n');
    rows.forEach((row)=>{
        const split = row.split(',');
        csvYunDict.set(split[0].trim(), split[1].split('|'));
    });
});

let csvKy=[];
const csvKyUrl = "data/廣韻_opencc.csv"
fetch(csvKyUrl)
.then(response => response.text())
.then(csvText => {
    const rows = csvText.trim().split('\n');
    const headers = rows[0].split(",");
    const results = rows.slice(1).forEach(row=>{
        const split = row.split(',');
        const obj = {};
        headers.forEach((header,i)=>{
            obj[header.trim()] = split[i]?.trim();
        });
        csvKy.push(obj);
    });
});

let csvSieuDict=new Map();
const csvSieuUrl = "data/小韻表_split.csv"
fetch(csvSieuUrl)
.then(response => response.text())
.then(csvText => {
    const rows = csvText.trim().split('\n');
    const headers = rows[0].split(",");
    const results = rows.slice(1).forEach(row=>{
        const split = row.split(',');
        const obj = {};
        headers.forEach((header,i)=>{
            obj[header.trim()] = split[i]?.trim();
        });
        csvSieuDict.set(split[0],obj);
    });
});

let csvDieuDict=new Map();
csvDieuDict.set("平","");
csvDieuDict.set("上","x");
csvDieuDict.set("去","s");
csvDieuDict.set("入","");

function getWord(number){
    const ky = csvKy[number-1];
    console.log(ky);
    const sound = csvSieuDict.get(ky.小韻號);
    console.log(sound);
    switch(eleModeSelect.value){
        case "音韻地位":
            return ky.音韻地位;
        case "拼音":
            return csvSjengDict.get(sound.聲母.trim()).trim()
            +csvYunDict.get(sound.開合.trim()+sound.等.trim()+sound.重紐.trim()+sound.韻.trim())[sound.聲調.trim()=="入"?1:0].trim()
            +csvDieuDict.get(sound.聲調.trim()).trim();
    }
}

function convert(words){
    outputEle.replaceChildren();
    for (const word of words){
        const wordDiv = document.createElement('div');
        const wordText = document.createElement('text');
        wordText.innerText=word;
        const list = csvMapDict.get(converter(word))||[];
        let wordP;
        if (list.length==0){
            wordP = document.createElement('p');
            wordP.innerText="";
        }else if (list.length==1){
            wordP = document.createElement('p');
            wordP.innerText=getWord(Number(list[0]));;
        }else{
            wordP = document.createElement('select');
            wordP.classList.add("custom-select");
            wordP.name=word;
            list.forEach((e)=>{
                const wordO = new Option(getWord(Number(e)), e.trim());
                wordP.add(wordO);
            });
        }
        wordDiv.appendChild(wordP);
        wordDiv.appendChild(wordText);
        outputEle.appendChild(wordDiv);
    }
}

const exampleWords = "春夏秋冬梅蘭竹菊東南西北上下左右零一二三四五六七八九十百千萬億兆京垓秭穰溝澗正載極分釐毛糸忽微纖沙塵埃渺漠甲乙丙丁戊己庚辛壬癸子丑寅卯辰已午未申酉戌亥鼠牛虎兔龍蛇馬羊猴雞狗豬仁義禮智信溫良恭儉讓忠孝廉恥勇金木水火土陰陽乾兌離震巽坎艮坤天地雷風水火山澤心肝脾肺腎大腸小腸胃膀胱三焦膽眼耳鼻舌身意宮商角徵羽平上去入";

function convert_input(){
    convert(eleExampleCheckbox.checked?exampleWords:inputEle.value.trim());
    document.getElementById('adjustBox').style.visibility = 'visible';
}

modeList=["音韻地位","拼音"];
modeList.forEach((e)=>{
    const wordO = new Option(e.trim(), e.trim());
    eleModeSelect.add(wordO);
});

inputEle.addEventListener("keydown",function(e){if (e.key==="Enter" && !e.isComposing){convert_input();}});
document.getElementById('convertBtn').addEventListener("click",convert_input);


eleSlider.addEventListener("input",function(e){
    const newW = e.target.value;
    outputEle.style.setProperty('--min-col-width',`${newW}px`);
});
document.getElementById('adjustBox').style.visibility = 'hidden';