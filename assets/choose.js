// Open a linked case on arrival. Radio controls also work offline without script.
function selectLinkedCase(){
  if(!/^#pick[0-3]$/.test(location.hash))return;
  const choice=document.getElementById(location.hash.slice(1));
  if(choice && choice.type==='radio')choice.checked=true;
}
selectLinkedCase();
window.addEventListener('hashchange',selectLinkedCase);
