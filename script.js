//////////////////////////
// GENERADOR VARIABLES
//////////////////////////

function generarVariables(){

let texto=document.getElementById("variablesEntrada").value;
let lineas=texto.split("\n");

let variables=[];
let actual=null;
let tipoActual="categorical [1..]"; // por defecto RU

for(let linea of lineas){

linea=linea.trim();

//////////////////////////////
// DETECTAR TIPO VARIABLE
//////////////////////////////
if(linea.startsWith("TIPO VAR")){

if(linea.includes("(RM)")){
tipoActual="categorical [1..]";
}else{
tipoActual="categorical [1..1]";
}

continue;
}

//////////////////////////////
// DETECTAR VARIABLE
//////////////////////////////
if(linea.startsWith("VARIABLE")){

if(actual) variables.push(actual);

let nombre=linea.split(/\s+/)[1];

actual={
nombre:nombre,
valores:[],
tipo:tipoActual
};

continue;
}

if(!actual) continue;

if(linea.startsWith("CODIGO")) continue;

let partes=linea.split(/\t+/);

if(partes.length>=2){

let codigo=partes[0].trim();
let etiqueta=partes.slice(1).join(" ").trim();

if(!isNaN(codigo)){
actual.valores.push({codigo,etiqueta});
}

}

}

if(actual) variables.push(actual);

//////////////////////////////
// GENERAR SALIDA
//////////////////////////////

let resultado="";

variables.forEach(v=>{

resultado+=`${v.nombre} "${v.nombre}"\n`;
resultado+=`    ${v.tipo}\n`;
resultado+=`    {\n`;

v.valores.forEach((val,i)=>{

resultado+=`        _${val.codigo} "${val.etiqueta}" [value = ${val.codigo}]`;

if(i<v.valores.length-1) resultado+=`,`; 

resultado+=`\n`;

});

resultado+=`    };\n\n`;

});

document.getElementById("variablesSalida").value=resultado;

}



//////////////////////////
// GENERADOR BANNER
//////////////////////////

function generarBanner(){

let banner=document.getElementById("bannerName").value.trim();
let texto=document.getElementById("bannerEntrada").value;

if(!banner){

alert("Ingrese el nombre del banner");
return;

}

let bloques=texto.split(";");

let variables=[];

bloques.forEach(bloque=>{

let nombreMatch=bloque.match(/^\s*([A-Za-z0-9_]+)\s*"/);

if(!nombreMatch) return;

let nombre=nombreMatch[1];

let valores=[...bloque.matchAll(/_(\d+)\s*"([^"]+)"/g)];

let etiquetas=valores.map(v=>({
codigo:v[1],
texto:v[2]
}));

if(etiquetas.length>0){

variables.push({
nombre:nombre,
etiquetas:etiquetas
});

}

});

let estructura="";

estructura+=`${banner} "${banner}"\n`;
estructura+=`    categorical [1..]\n`;
estructura+=`    {\n`;
estructura+=`        _1  "TOTAL_BANNER" [value = 1],\n`;

let contador=2;

variables.forEach(v=>{

v.etiquetas.forEach(e=>{

estructura+=`        _${contador} "${e.texto}" [value = ${contador}],\n`;
contador++;

});

});

estructura=estructura.replace(/,\n$/, "\n");

estructura+=`    };`;


let logica="";

logica+=`${banner}=NULL\n\n`;
logica+=`\t${banner}=UNION(${banner},{_1})\n`;

contador=2;

variables.forEach(v=>{

v.etiquetas.forEach(e=>{

logica+=`\tIF ${v.nombre}.ContainsAny({_${e.codigo}}) THEN ${banner}=UNION(${banner},{_${contador}})\n`;

contador++;

});

logica+=`\n`;

});

document.getElementById("bannerEstructura").value=estructura;
document.getElementById("bannerLogica").value=logica;

}