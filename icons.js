(() => {
const palette={k:'#663e69',d:'#4e5b91',w:'#fff',p:'#ff91b8',r:'#ed4d89',l:'#ffd7e6',u:'#b29aec',v:'#826ccc',a:'#b8e4ff',b:'#76b7ef',y:'#ffdf6c',s:'#fff6bc',o:'#f59840',t:'#62daca',m:'#8b507d'};
const tiles={
house:[
'       kk   kk','      kppk  kpk','     kpllpkkppk','    kplwwlprrpk','   kplpppplprrk','  kplprrrrplprk',' kplrkyssykplprk','kprkysswwssykrpk',' kkyswwwwwwsykk','  kyswwddwwsyk','  kyswdabdwwyk','  kyswdabdwwyk','  kyssdabbssyk','  kyyodbbdoyyk','  kkkkkkkkkkkk'],
page:[
'   dddddddddd','  dawwwwwwwwbd','  dabbbbbbbaad','  dawwwwwwwwad','  dawwpwwpwwad','  dawrprrprwad','  dawrpppprwad','  dawwrpprwwad','  dawwwrrwwwad','  dawwwwwwwwad','  dawddddddwad','  dawwwwwwwwad','  dawddddwwaad','  dbbbbbbbbbbd','   dddddddddd'],
folder:[
'  kkkkk',' ksssssk',' ksyyyyokkkkkkk',' kyyyyyyyyyyyook',' kykkkkkkkkkkkkk',' kosswwwwwwwwssk',' kosyyyyyyyyyysk',' kosyyyyyyyyyysk',' kosyyyrpyryyysk',' kosyyyrrpryyysk',' kosyyyyryyyyysk',' koyyyyyyyyyyyok',' koooooooooooook','  kkkkkkkkkkkkk'],
book:[
'    kkkkkkkkk','   kplllllllrk','  krkkkkkkkkkrk','  kwllllllllkrk','  kkkkkkkkkkkrk','  kplpppppprkrk',' kkkppwpwpppkrk','  kppwwwwwppkrk',' kkkppwwwpppkrk','  kppppwppppkrk',' kkkppppppppkrk','  kpppwrrrwpkpk','  krrrrrrrrrkk','   kkkkkkkkkk'],
mail:[
'','', ' kkkkkkkkkkkkkk','kllllllllllllllk','kpwwwwwwwwwwwwpk','kwppwwwwwwwwppwk','kwwlpkppppkplwwk','kwwwkrrpprrkwwwk','kwwllkrrrrkllwwk','kwllwwkrrkwwllwk','kllwwwwkkwwwwllk','kpwwwwwwwwwwwwpk',' kkkkkkkkkkkkkk'],
heart:[
'','  kkkk    kkkk',' kplllk  kllppk','kplwwlpkklplpprk','klwpplppplpppprk','klwpppppppppprrk','kpppppppppppprrk',' krppppppppprrk','  krppppppprrk','   krppppprrk','    krppprrk','     krprrk','      krrk','       kk'],
star:[
'       kk','      kyyk','      ksyk','     kssyyk','     kssyyk','kkkkkyssyyykkkkk','kswwsssyyyyyyyok',' ksswsyyyyyyyok','  kssyyyyyyyok','   kyyyyyyyok','   kyyooyyyok','  kyyokkoyyyok','  kyok  koyyok','  kok    kook','  kk      kk'],
note:[
'         kkkkk','     kkkkllppk','    kllllppprk','    klppprrrpk','    kprrkkkkpk','    kpk    kpk','    kpk    kpk','    kpk    kpk','    kpk  kkkpk','  kkkpk kllppk',' klwppk kwpprk',' kwpprk kprrk',' kpprrk  kkk','  kkkk'],
calendar:[
'','   dd      dd',' ddwwddddddwwdd','dpdppdppppdppdpd','dpllllllllllllpd','drrrrrrrrrrrrrrd','dwwwwwwwwwwwwwwd','dwddwddwddwrrwwd','dwddwddwddwrrwwd','dwwwwwwwwwwwwwwd','dwddwddwddwrrwwd','dwddwddwddwrrwwd','dwwwwwwwwwwwwwwd','daaaaaaaaaaaaaad',' dddddddddddddd'],
gamepad:[
'','      dd','        d','   dddddddddd','  dawwwwwwwwad',' daaaaaaaaaaaad',' daadaaaaaaraad','daadddaaauaaaad','daaadaaaaaapwaad','daaaabbbbbbaaaad','dbabd      dbabd','dbbd        dbbd',' dd          dd'],
bow:[
'  kkk      kkk',' kllpk    kpllk','klwwlpk  kplwwlk','kpplplkkkkplpplk','kprppklwwlkpprpk','kplrpklpplkprlpk','kpppklpppplkpppk',' krppkrrrrkpprk','  kkkpkkkkpkkk','  kplpk  kplpk','  klprk  krplk',' kplpk    kplpk',' kpppk    kpppk',' krrk      krrk','  kk        kk']
};
function icon(key){
 const rows=tiles[key]||tiles.heart;
 const paths={};
 rows.forEach((row,y)=>[...row].forEach((c,x)=>{if(palette[c])paths[c]=(paths[c]||'')+'M'+x+' '+y+'h1v1h-1Z'}));
 return '<svg width="16" height="16" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">'+Object.entries(paths).map(([key,d])=>'<path fill="'+palette[key]+'" d="'+d+'"/>').join('')+'</svg>';
}
window.pixelIcon=icon;
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
})();
