(function(){
var box=document.getElementById("completar-datos");if(!box)return;
var root=box.dataset.root;
function msg(t,bad){var m=document.getElementById("msg");if(m){m.className="fb "+(bad?"no":"ok");m.textContent=t;}}
function render(){
  box.innerHTML='<h1>Completá tus datos</h1><p class="lead">Antes de continuar, necesitamos tu nombre de usuario y DNI.</p><form class="card" id="cf" novalidate><label for="cu">Nombre de usuario</label><input id="cu" required maxlength="50" autocomplete="username"><label for="cd">DNI</label><input id="cd" type="text" inputmode="numeric" pattern="[0-9]{7,8}" minlength="7" maxlength="8" required autocomplete="off" aria-describedby="dni-help"><p class="meta" id="dni-help">Escribí los 7 u 8 números, sin puntos.</p><div id="msg" aria-live="polite"></div><button class="btn" type="submit">Guardar y continuar</button></form>';
  document.getElementById("cf").onsubmit=function(e){
    e.preventDefault();
    var b=e.target.querySelector("button[type=submit]"),username=document.getElementById("cu").value.trim(),dni=document.getElementById("cd").value;
    if(!username){msg("Ingresá un nombre de usuario.",true);return;}
    if(!/^[0-9]{7,8}$/.test(dni)){msg("El DNI debe tener 7 u 8 números, sin puntos.",true);return;}
    b.disabled=true;
    TEM.getUser().then(function(u){
      if(!u)throw new Error("No hay una sesión activa.");
      return TEM.completeProfile(u,username,dni);
    }).then(function(){
      location.replace(root+"perfil.html");
    }).catch(function(err){b.disabled=false;msg(TEM.errText(err),true);});
  };
}
TEM.getUser().then(function(u){
  if(!u){location.replace(root+"ingresar.html");return;}
  TEM.profile(u).then(function(p){
    if(TEM.hasCompleteProfile(p)){location.replace(root+"perfil.html");return;}
    render();
  }).catch(function(err){
    box.innerHTML='<h1>Completá tus datos</h1><div class="fb no" role="alert">'+TEM.esc(TEM.errText(err))+'</div>';
  });
}).catch(function(err){
  box.innerHTML='<h1>Completá tus datos</h1><div class="fb no" role="alert">'+TEM.esc(TEM.errText(err))+'</div>';
});
})();
