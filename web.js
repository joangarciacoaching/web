/* Web de Joan García · Fuerte Sin Estrés
   - Formularios de suscripción al correo diario.
   - Cada alta se guarda en la misma base de datos que los recursos (tabla recursos_resultados,
     recurso = 'newsletter'), así no se pierde ninguna aunque el CRM falle.
   - El CRM (GoHighLevel) recoge el formulario solo con su «script de seguimiento externo»
     (paso 4 de la guía de la web): por eso los campos se llaman first_name y email. */
var WEB = (function(){
  var CONFIG = {
    SUPA_URL: 'https://yrklbjiitlrbapdyvyzc.supabase.co',
    SUPA_KEY: 'sb_publishable_7jJtQUKGTmTiT2xnNefgJA_LVx8WJ8n', // clave pública (solo permite AÑADIR datos)
    GRACIAS: '/gracias/',
    ESPERA_MS: 900 // tiempo para que el CRM y la base de datos reciban el alta antes de cambiar de página
  };
  var EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function guardarAlta(d){
    try{
      return fetch(CONFIG.SUPA_URL + '/rest/v1/recursos_resultados', {
        method: 'POST', keepalive: true,
        headers: {'apikey': CONFIG.SUPA_KEY, 'Content-Type': 'application/json', 'Prefer': 'return=minimal'},
        body: JSON.stringify({
          recurso: d.prueba ? 'prueba' : 'newsletter',
          nombre: d.nombre.slice(0, 100),
          resultado: 'Alta en el correo diario',
          datos: {email: d.email.slice(0, 200), origen: d.origen, pagina: location.pathname, consentimiento: true}
        })
      }).catch(function(){});
    }catch(e){ return Promise.resolve(); }
  }

  function marcar(el, mal){ if(el) el.classList.toggle('error-campo', !!mal); }

  function enviar(ev){
    var f = ev.target;
    ev.preventDefault(); // no paramos la propagación: el script del CRM también recibe el envío
    var nombre = f.elements.first_name, email = f.elements.email, acepto = f.elements.consentimiento;
    var msg = f.querySelector('.mensaje-form'), boton = f.querySelector('button[type=submit]');
    var n = (nombre.value || '').trim(), e = (email.value || '').trim().toLowerCase();
    marcar(nombre, !n); marcar(email, !EMAIL_OK.test(e)); marcar(acepto.closest('.acepto'), !acepto.checked);
    if(!n){ msg.textContent = 'Dime tu nombre para saber cómo llamarte.'; nombre.focus(); return; }
    if(!EMAIL_OK.test(e)){ msg.textContent = 'Revisa el email: parece que le falta algo.'; email.focus(); return; }
    if(!acepto.checked){ msg.textContent = 'Marca la casilla para poder mandarte el correo.'; return; }
    msg.textContent = '';
    boton.disabled = true; boton.innerHTML = 'Apuntándote…';
    try{ sessionStorage.setItem('jg_nombre', n.split(' ')[0]); }catch(x){}
    var prueba = /[?&]prueba\b/.test(location.search);
    guardarAlta({nombre: n, email: e, origen: f.getAttribute('data-origen') || 'web', prueba: prueba});
    setTimeout(function(){ location.href = CONFIG.GRACIAS + (prueba ? '?prueba' : ''); }, CONFIG.ESPERA_MS);
  }

  function iniciar(){
    Array.prototype.forEach.call(document.querySelectorAll('form.suscribir'), function(f){
      f.addEventListener('submit', enviar);
      Array.prototype.forEach.call(f.querySelectorAll('input'), function(i){
        i.addEventListener('input', function(){ marcar(i.type === 'checkbox' ? i.closest('.acepto') : i, false); });
      });
    });
    // Cabecera con borde al bajar
    var cab = document.querySelector('.cabecera');
    if(cab){ var r = function(){ cab.classList.toggle('con-borde', window.scrollY > 8); }; window.addEventListener('scroll', r, {passive:true}); r(); }
    // Aparición suave de las secciones
    var els = document.querySelectorAll('.aparece');
    if('IntersectionObserver' in window){
      var io = new IntersectionObserver(function(es){ es.forEach(function(x){ if(x.isIntersecting){ x.target.classList.add('visible'); io.unobserve(x.target); } }); }, {rootMargin:'0px 0px -8% 0px'});
      Array.prototype.forEach.call(els, function(el){ io.observe(el); });
    } else { Array.prototype.forEach.call(els, function(el){ el.classList.add('visible'); }); }
    // Año del pie
    Array.prototype.forEach.call(document.querySelectorAll('[data-anio]'), function(el){ el.textContent = new Date().getFullYear(); });
    // Nombre en la página de gracias
    var hola = document.querySelector('[data-nombre]');
    if(hola){ try{ var nm = sessionStorage.getItem('jg_nombre'); if(nm) hola.textContent = ', ' + nm.replace(/[<>&"]/g, ''); }catch(x){} }
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
  return {CONFIG: CONFIG};
})();
