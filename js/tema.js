/* Aplica o tema salvo antes de a página aparecer (evita piscar). O padrão é o escuro. */
try{var t=localStorage.getItem('tv-theme');document.documentElement.dataset.theme=t==='light'?'light':'dark';if(localStorage.getItem('tv-3d')==='off')document.documentElement.classList.add('lite')}catch(e){}
