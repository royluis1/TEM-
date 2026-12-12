(function(){
var box=document.getElementById("perfil");if(!box)return;var root=box.dataset.root;
function msg(id,t,bad){var m=document.getElementById(id);if(m){m.className="fb "+(bad?"no":"ok");m.textContent=t;}}
function cell(x){x=String(x);if("=+-@".indexOf(x.charAt(0))>=0)x="'"+x;return '"'+x.replace(/"/g,'""')+'"';}
function download(rows){
  var lines=[["Fecha","Nivel","Puntaje","Total","Detalle por pregunta"]].concat(rows.map(function(r){
    return [new Date(r.created_at).toLocaleString("es-AR"),TEM.LEVELS[r.nivel]||r.nivel,r.puntaje,r.total,(r.detalle||[]).map(function(d){return d.id+": "+(d.ok?"acierto":"error");}).join(" | ")];}));
  var csv="\ufeff"+lines.map(function(l){return l.map(cell).join(",");}).join("\r\n");
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));a.download="mis-resultados-tem.csv";
  document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href);},1000);
}
function xmlEsc(value){
  return String(value==null?"":value).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c];});
}
function downloadCertificate(u,p,rows,level){
  var intentos=rows.filter(function(r){return r.nivel===level;});
  if(!intentos.length)return;
  var mejor=intentos.reduce(function(a,b){
    var ra=a.total?a.puntaje/a.total:0,rb=b.total?b.puntaje/b.total:0;
    return rb>ra?b:a;
  });
  var name=p.full_name||u.name||"Estudiante";
  var dni=p.dni||"";
  var levelName=TEM.LEVELS[level]||level;
  var date=new Date(mejor.created_at).toLocaleDateString("es-AR",{day:"2-digit",month:"long",year:"numeric"});
  var score=mejor.puntaje+"/"+mejor.total;
  var svg='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="850" viewBox="0 0 1200 850">'+
    '<rect width="1200" height="850" fill="#f4faf9"/><rect x="32" y="32" width="1136" height="786" rx="24" fill="#ffffff" stroke="#055860" stroke-width="12"/>'+
    '<rect x="52" y="52" width="1096" height="746" rx="16" fill="none" stroke="#fc9320" stroke-width="4"/>'+
    '<circle cx="600" cy="150" r="72" fill="#055860"/><path d="M600 96l42 16v38c0 35-18 58-42 70-24-12-42-35-42-70v-38z" fill="#acdbd7"/><path d="M582 150l12 12 25-29" fill="none" stroke="#055860" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>'+
    '<text x="600" y="280" text-anchor="middle" font-family="Montserrat,Arial,sans-serif" font-size="58" font-weight="700" fill="#055860">CERTIFICADO</text>'+
    '<text x="600" y="330" text-anchor="middle" font-family="Montserrat,Arial,sans-serif" font-size="26" fill="#456260">Plan de Formación en Tecnología Móvil · TEM</text>'+
    '<text x="600" y="430" text-anchor="middle" font-family="Montserrat,Arial,sans-serif" font-size="30" fill="#456260">Se certifica que</text>'+
    '<text x="600" y="500" text-anchor="middle" font-family="Montserrat,Arial,sans-serif" font-size="48" font-weight="700" fill="#12302f">'+xmlEsc(name)+'</text>'+
    (dni?'<text x="600" y="542" text-anchor="middle" font-family="Montserrat,Arial,sans-serif" font-size="22" fill="#456260">DNI '+xmlEsc(dni)+'</text>':'')+
    '<text x="600" y="610" text-anchor="middle" font-family="Montserrat,Arial,sans-serif" font-size="28" fill="#456260">completó y aprobó</text>'+
    '<text x="600" y="665" text-anchor="middle" font-family="Montserrat,Arial,sans-serif" font-size="38" font-weight="700" fill="#06766f">'+xmlEsc(levelName)+' · '+xmlEsc(score)+'</text>'+
    '<text x="600" y="730" text-anchor="middle" font-family="Montserrat,Arial,sans-serif" font-size="20" fill="#456260">Emitido el '+xmlEsc(date)+' · Ciudad de Justo Daract</text>'+
    '</svg>';
  var blob=new Blob([svg],{type:"image/svg+xml;charset=utf-8"});
  var url=URL.createObjectURL(blob);
  var image=new Image();
  image.onload=function(){
    var canvas=document.createElement("canvas");canvas.width=1200;canvas.height=850;
    var ctx=canvas.getContext("2d");ctx.drawImage(image,0,0);
    URL.revokeObjectURL(url);
    if(typeof canvas.toBlob!=="function"){downloadSvgFallback(svg,level);return;}
    canvas.toBlob(function(png){
      if(!png){downloadSvgFallback(svg,level);return;}
      var pngUrl=URL.createObjectURL(png);var a=document.createElement("a");
      a.href=pngUrl;a.download="certificado-tem-"+slug(level)+".png";
      document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(pngUrl);},1000);
    },"image/png");
  };
  image.onerror=function(){URL.revokeObjectURL(url);downloadSvgFallback(svg,level);};
  image.src=url;
}
function slug(value){return String(value||"tem").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"tem";}
function downloadSvgFallback(svg,level){
  var url=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml;charset=utf-8"}));var a=document.createElement("a");
  a.href=url;a.download="certificado-tem-"+slug(level)+".svg";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url);},1000);
}
TEM.getUser().then(function(u){
  if(!u){box.innerHTML='<h1>Mi perfil</h1><div class="card"><p>Ingresá para ver tu perfil.</p><a class="btn" href="'+root+'ingresar.html">Ingresar</a></div>';return;}
  Promise.all([TEM.profile(u),TEM.groups(),TEM.mine()]).then(function(r){render(u,r[0]||{},r[1],r[2]);}).catch(function(e){box.innerHTML='<h1>Mi perfil</h1><div class="fb no">'+TEM.esc(TEM.errText(e))+'</div>';});
});
function render(u,p,gs,rows){
  var gopts='<option value="">Sin grupo</option>'+gs.map(function(g){return '<option value="'+g.id+'"'+(String(p.grupo_id)===String(g.id)?" selected":"")+'>'+TEM.esc(g.nombre)+'</option>';}).join("");
  box.innerHTML='<h1>👤 Mi perfil</h1><p class="lead">Estos datos solo los ves vos.</p>'+
  '<form class="card" id="pf"><h3>Mis datos</h3><label for="pn">Nombre y apellido</label><input id="pn" required maxlength="40" autocomplete="name" value="'+TEM.esc(p.full_name||u.name)+'"><label for="pu">Nombre de usuario</label><input id="pu" readonly value="'+TEM.esc(p.username||"")+'"><label for="pd">DNI</label><input id="pd" readonly value="'+TEM.esc(p.dni||"")+'"><label for="pe">Correo</label><input id="pe" readonly value="'+TEM.esc(u.email)+'"><label for="pg">Grupo</label><select id="pg">'+gopts+'</select><div id="m1" aria-live="polite"></div><button class="btn" type="submit">Guardar cambios</button></form>'+
  '<form class="card" id="pw"><h3>Cambiar contraseña</h3><label for="np">Nueva contraseña</label><input id="np" type="password" required minlength="8" autocomplete="new-password"><p class="meta">Mínimo 8 caracteres.</p><div id="m2" aria-live="polite"></div><button class="btn" type="submit">Cambiar contraseña</button></form>'+

'<div class="card"><h3>Mi progreso</h3>'+TEM.mineHtml(rows)+(rows.length?'<p><button class="btn alt" type="button" id="dl">Descargar mis resultados (CSV)</button></p>':'')+'</div>'+

  '<div class="card"><h3>Borrar mi cuenta</h3><p>Se elimina tu cuenta y todos tus resultados. No se puede deshacer.</p><button class="btn danger" type="button" id="del">Borrar mi cuenta</button></div>'+
  '<div class="actions"><button class="btn alt" type="button" id="out">Cerrar sesión</button></div><p class="meta"><a href="'+root+'privacidad.html">Política de privacidad</a></p>'+
  '<dialog id="dlg" aria-labelledby="dt"><h3 id="dt">¿Borrar tu cuenta?</h3><p>Se van a eliminar tu cuenta y todos tus resultados. No se puede deshacer.</p><div id="m3" aria-live="polite"></div><div class="actions" style="margin-bottom:0"><button class="btn alt" type="button" id="no" autofocus>Cancelar</button><button class="btn danger" type="button" id="yes">Sí, borrar mi cuenta</button></div></dialog>';
  var $=function(i){return document.getElementById(i);};
  $("pf").onsubmit=function(e){e.preventDefault();var b=e.target.querySelector("button");b.disabled=true;
    TEM.updateProfile(u,$("pn").value.trim(),$("pg").value).then(function(){msg("m1","Cambios guardados.");TEM.nav();}).catch(function(err){msg("m1",TEM.errText(err),true);}).then(function(){b.disabled=false;});};
  $("pw").onsubmit=function(e){e.preventDefault();var b=e.target.querySelector("button");b.disabled=true;
    TEM.updatePassword($("np").value).then(function(){$("np").value="";msg("m2","Contraseña cambiada.");}).catch(function(err){msg("m2",TEM.errText(err),true);}).then(function(){b.disabled=false;});};
  if($("dl"))$("dl").onclick=function(){download(rows);};
  var certificateButtons=document.querySelectorAll("[data-certificate]");
  for(var ci=0;ci<certificateButtons.length;ci++){
    certificateButtons[ci].onclick=function(){downloadCertificate(u,p,rows,this.getAttribute("data-certificate"));};
  }
  $("out").onclick=function(){TEM.signOut().then(function(){location.href=root+"index.html";});};
  function doDelete(){var y=$("yes");y.disabled=true;TEM.deleteAccount().then(function(){location.href=root+"index.html";}).catch(function(err){y.disabled=false;msg("m3",TEM.errText(err),true);});}
  $("del").onclick=function(){var d=$("dlg");if(typeof d.showModal!=="function"){if(confirm("¿Borrar tu cuenta y todos tus resultados? No se puede deshacer."))doDelete();return;}d.showModal();};
  $("no").onclick=function(){$("dlg").close();};
  $("yes").onclick=doDelete;
}
})();
