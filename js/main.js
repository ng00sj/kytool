const inputEle = document.getElementById("inputWord");
const outputEle = document.getElementById("resultBox");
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

function convert(){
    outputEle.replaceChildren();
    const words = inputEle.value.trim();
    for (const word of words){
        const wordDiv = document.createElement('div');
        const wordText = document.createElement('text');
        wordText.innerText=word;
        const list = csvMapDict.get(converter(word))||[];
        console.log(list);
        let wordP;
        if (list.length==0){
            wordP = document.createElement('p');
            wordP.innerText="";
        }else if (list.length==1){
            wordP = document.createElement('p');
            wordP.innerText=csvKy[(Number(list[0])+1)].音韻地位;
        }else{
            wordP = document.createElement('select');
            wordP.classList.add("custom-select");
            wordP.name=word;
            list.forEach((e)=>{
                const wordO = new Option(csvKy[Number(e)+1].音韻地位, e.trim());
                wordP.add(wordO);
            });
        }
        wordDiv.appendChild(wordP);
        wordDiv.appendChild(wordText);
        outputEle.appendChild(wordDiv);
    }
}

inputEle.addEventListener("keydown",function(e){if (e.key==="Enter" && !e.isComposing){convert();}});
document.getElementById('convertBtn').addEventListener("click",convert);
