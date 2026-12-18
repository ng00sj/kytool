            const inputEle = document.getElementById("inputWord");
            const outputEle = document.getElementById("resultBox");
            const converter = OpenCC.Converter({ from: 'tw', to: 't' }); //cn,hk
            
            let csvData_place_dict=new Map();
            const csvUrl = 'https://raw.githubusercontent.com/ng00sj/kygame/main/data/音韻地位_一對多.csv';
            fetch(csvUrl)//"data/音韻地位_一對多.csv"
            .then(response => response.text())
            .then(csvText => {
                const rows = csvText.trim().split('\n');
                rows.forEach((row)=>{
                    const split = row.split(',');
                    csvData_place_dict.set(split[0], split.slice(1));
                });
            });
            
            function convert(){
                outputEle.replaceChildren();
                const words = inputEle.value.trim();
                for (const word of words){
                    const wordDiv = document.createElement('div');
                    const wordText = document.createElement('text');
                    wordText.innerText=word;
                    const list = csvData_place_dict.get(converter(word))||[];
                    console.log(list);
                    let wordP;
                    if (list.length==0){
                        wordP = document.createElement('p');
                        wordP.innerText="";
                    }else if (list.length==1){
                        wordP = document.createElement('p');
                        wordP.innerText=list[0];
                    }else{
                        wordP = document.createElement('select');
                        wordP.classList.add("custom-select");
                        wordP.name=word;
                        list.forEach((e)=>{
                            const wordO = new Option(e.trim(), e.trim());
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
