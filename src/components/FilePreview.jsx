import { useEffect, useState } from "react";
import * as XLSX from "xlsx";

export default function FilePreview(){

const [rows,setRows]=useState([]);
const [fileName,setFileName]=useState("");

useEffect(()=>{

const fileData = sessionStorage.getItem("currentExcelData");
const savedName=localStorage.getItem("currentExcelFile");
console.log(sessionStorage.getItem("currentExcelData"))

if(savedName){
setFileName(savedName);
}

if(fileData){

fetch(fileData)
.then(res=>res.arrayBuffer())
.then(buffer=>{

const workbook = XLSX.read(buffer,{type:"array"});

const sheetName=workbook.SheetNames[0];

const worksheet=workbook.Sheets[sheetName];

const data=XLSX.utils.sheet_to_json(
worksheet,
{header:1}
);

setRows(data);

});

}

},[]);


return(
<div style={styles.page}>

<h1 style={styles.title}>
Excel File Preview
</h1>

<div style={styles.card} className="card" className="glass-card">

<h3 style={{marginBottom:"25px"}}>
{fileName}
</h3>

<div style={styles.tableWrap}>

<table style={styles.table}>
<tbody>

{rows.map((row,i)=>(
<tr key={i}>
{row.map((cell,j)=>(
<td key={j} style={styles.cell}>
{cell}
</td>
))}
</tr>
))}

</tbody>
</table>

</div>

<button
style={styles.button}
onClick={()=>window.history.back()}
>
Back to History
</button>

</div>

</div>
)

}


const styles={

page:{
maxWidth:"1200px",
margin:"auto",
paddingTop:"40px"
},

title:{
fontSize:"52px",
textAlign:"center",
marginBottom:"40px"
},

card:{
background:"white",
padding:"35px",
borderRadius:"22px",
boxShadow:"0 6px 20px rgba(0,0,0,.06)"
},

tableWrap:{
maxHeight:"650px",
overflow:"auto",
border:"1px solid #ddd",
borderRadius:"12px"
},

table:{
borderCollapse:"collapse",
width:"100%"
},

cell:{
border:"1px solid #d9d9d9",
padding:"12px",
minWidth:"140px",
fontSize:"14px",
textAlign:"left"
},

button:{
marginTop:"25px",
background:"#0B5D3B",
color:"white",
border:"none",
padding:"14px 28px",
borderRadius:"10px",
cursor:"pointer"
}

};