const inputEle = document.getElementById("inputWord");
const outputEle = document.getElementById("resultBox");
const eleModeSelect = document.getElementById('modeSelect');
const eleSlider = document.getElementById('wideSlider');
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

function convert(){
    outputEle.replaceChildren();
    const words = inputEle.value.trim();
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

modeList=["音韻地位","拼音"];
modeList.forEach((e)=>{
    const wordO = new Option(e.trim(), e.trim());
    eleModeSelect.add(wordO);
});

inputEle.addEventListener("keydown",function(e){if (e.key==="Enter" && !e.isComposing){convert();}});
document.getElementById('convertBtn').addEventListener("click",convert);

eleSlider.addEventListener("input",function(e){
    const newW = e.target.value;
    outputEle.style.setProperty('--min-col-width',`${newW}px`);
});